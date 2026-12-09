#!/usr/bin/env python3
import argparse
import fcntl
import json
import os
import re
import socket
import subprocess
import tempfile
import time
from pathlib import Path
from urllib.parse import urlsplit

from release import BRANCH, SERVICES, ancestor, at, failure, fetch, git, validate

ROOT = Path("/srv/webshop")
STATE = ROOT / "release-state"
REPOSITORY = ROOT / "release-repository"
PACKAGE = "natasavidakovic/e-commerce"
PROJECT = "webshop-prod"
DOCKER = ["docker", "--host", "unix:///var/run/docker.sock"]
GUARDED_PATHS = (
    "Infrastructure/Migrations", "deploy/hostinger/compose.hostinger.yml",
    "deploy/hostinger/compose.env.example", "deploy/hostinger/api.env.example",
    "deploy/hostinger/webshop-compose.sh", "deploy/hostinger/deploy-release.py",
    "deploy/hostinger/release.py", "deploy/hostinger/webshop-deploy.service",
    "deploy/hostinger/webshop-deploy.timer", "nginx/hostinger.conf.template",
)


def run(command, env=None, timeout=180):
    return subprocess.run(command, capture_output=True, text=True, timeout=timeout,
                          check=True, env=env).stdout.strip()


def compose(*args, images=None):
    environment = {"PATH": os.environ["PATH"], "HOME": os.environ["HOME"]}
    if images:
        environment.update({f"WEBSHOP_{name.upper()}_IMAGE": image for name, image in images.items()})
    return run([*DOCKER, "compose", "-p", PROJECT, "--project-directory", str(ROOT),
                "--env-file", str(ROOT / "compose.env"), "-f", str(ROOT / "compose.hostinger.yml"),
                *args], env=environment)


def container_images():
    images = {}
    for name in SERVICES:
        container = compose("ps", "-q", name)
        if not re.fullmatch(r"[0-9a-f]{12,64}", container):
            raise ValueError(f"Expected one running {name} container")
        fields = run([*DOCKER, "inspect", "--format",
                      '{{ index .Config.Labels "com.docker.compose.project.working_dir" }} {{.Config.Image}} {{.Image}}',
                      container]).split()
        if len(fields) != 3 or fields[0] != str(ROOT):
            raise ValueError(f"Unexpected Compose directory for {name}")
        images[name] = {"reference": fields[1], "id": fields[2]}
    return images


def capacity():
    run(["bash", str(ROOT / "webshop-compose.sh"), "capacity-app"])


def apply_images(images):
    compose("config", "--quiet", images=images)
    compose("up", "-d", "--no-deps", "--no-build", "--pull", "never", *SERVICES, images=images)


def check_health(images, expected_ids=None):
    last_error = None
    for _ in range(15):
        try:
            running = container_images()
            for name in SERVICES:
                local_id = run([*DOCKER, "image", "inspect", "--format", "{{.Id}}", images[name]])
                if running[name]["id"] != local_id or (expected_ids and local_id != expected_ids[name]):
                    raise ValueError(f"Unexpected running image for {name}")
            domain = compose("exec", "-T", "nginx", "printenv", "WEBSHOP_HOSTNAME")
            if not re.fullmatch(r"[A-Za-z0-9.-]+", domain) or urlsplit(f"https://{domain}").hostname != domain.lower():
                raise ValueError("Invalid webshop hostname")
            for path in ("/health/ready", "/"):
                compose("exec", "-T", "nginx", "wget", "-q", "-T", "5", "-O", "/dev/null",
                        "--header", f"Host: {domain}", f"http://127.0.0.1{path}")
            run(["curl", "--fail", "--silent", "--show-error", "--max-time", "10", "--output",
                 "/dev/null", "--header", "Cache-Control: no-cache",
                 f"https://{domain}/?deploy-check={time.time_ns()}"])
            return
        except (ValueError, subprocess.SubprocessError) as error:
            last_error = error
            time.sleep(2)
    raise RuntimeError(f"Webshop verification failed: {failure(last_error)}")


def save(state):
    with tempfile.NamedTemporaryFile(mode="w", dir=STATE, delete=False, encoding="utf-8") as file:
        temp = Path(file.name)
        try:
            json.dump(state, file)
            file.flush()
            os.fsync(file.fileno())
            os.replace(temp, STATE / "state.json")
        finally:
            temp.unlink(missing_ok=True)
    directory = os.open(STATE, os.O_DIRECTORY)
    try:
        os.fsync(directory)
    finally:
        os.close(directory)


def rollback(state):
    print("Restoring the previous webshop image pair", flush=True)
    active = state["active"]
    try:
        # Verify both old references before touching any container.
        for name in SERVICES:
            image_id = run([*DOCKER, "image", "inspect", "--format", "{{.Id}}", active["images"][name]])
            if image_id != active["ids"][name]:
                raise ValueError(f"Previous {name} image is no longer available at its recorded reference")
        apply_images(active["images"])
        check_health(active["images"], active["ids"])
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError):
        state["paused"] = True
        save(state)
        raise
    state["rejected"] = state.pop("pending")
    state.pop("paused", None)
    save(state)


def main_locked(args):
    os.chdir(REPOSITORY)
    os.environ["GIT_TERMINAL_PROMPT"] = "0"
    state_path = STATE / "state.json"
    state = json.loads(state_path.read_text()) if state_path.is_file() else None

    if args.action == "seed":
        if state:
            raise ValueError("Release state was already initialized")
        main = fetch("refs/heads/main")
        if not ancestor(args.commit, main):
            raise ValueError("Active commit must be in origin/main")
        running = container_images()
        active = {"commit": args.commit, "images": {name: item["reference"] for name, item in running.items()},
                  "ids": {name: item["id"] for name, item in running.items()}}
        check_health(active["images"], active["ids"])
        save({"active": active})
        print(f"Recorded {args.commit} as the current release")
        return
    if not state:
        raise ValueError("Seed the current verified release first")

    if args.action == "recover":
        if not state.get("pending"):
            raise ValueError("There is no interrupted deployment to recover")
        rollback(state)
        return
    if state.get("paused"):
        raise ValueError("Automation paused after a rollback failure. Repair and run recover.")
    if state.get("pending"):
        if args.action != "apply":
            raise ValueError("Interrupted deployment requires recovery")
        rollback(state)
        return

    main = fetch("refs/heads/main")
    manifest = validate(at(fetch(BRANCH)), PACKAGE)
    commit = manifest["commit"]
    active = state["active"]
    if not ancestor(commit, main):
        raise ValueError("Manifest commit is outside origin/main")
    if args.action == "approve":
        if commit != args.commit or not ancestor(active["commit"], commit):
            raise ValueError("Approval must identify the current manifest commit")
        state["approved"] = commit
        save(state)
        print(f"Recorded infrastructure review for {commit}")
        return
    if commit == active["commit"] or ancestor(commit, active["commit"]):
        print("No newer release")
        return
    if not ancestor(active["commit"], commit):
        raise ValueError("Manifest commit does not descend from the active release")
    if state.get("rejected") == manifest:
        print(f"Previously rejected release {commit}")
        return
    baseline = state.get("approved", active["commit"])
    if not ancestor(baseline, commit):
        baseline = active["commit"]
    paths = git("diff", "--name-only", "--no-renames", baseline, commit, "--", *GUARDED_PATHS).stdout.strip()
    if paths:
        print(f"Release {commit} requires manual infrastructure review:\n{paths}")
        return
    if args.action == "check":
        print(f"Would deploy {commit}")
        return

    capacity()
    running = container_images()
    if any(running[name]["id"] != active["ids"][name] for name in SERVICES):
        raise RuntimeError("Running containers differ from recorded state")
    images = manifest["images"]
    for image in images.values():
        run([*DOCKER, "pull", "--platform", "linux/amd64", image], timeout=480)
    capacity()
    state["pending"] = manifest
    save(state)
    try:
        apply_images(images)
        check_health(images)
        running = container_images()
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError):
        rollback(state)
        raise
    state = {"active": {"commit": commit, "images": images,
                        "ids": {name: item["id"] for name, item in running.items()}}}
    save(state)
    print(f"Deployed {commit}")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["seed", "approve", "check", "apply", "recover"])
    parser.add_argument("--commit")
    args = parser.parse_args()
    if args.action in {"seed", "approve"} and not re.fullmatch(r"[0-9a-f]{40}", args.commit or ""):
        parser.error("--commit requires a full Git SHA")
    if socket.gethostname().split(".")[0] != "srv2138321" or ROOT.resolve() != ROOT:
        parser.exit(1, "Wrong webshop host or directory\n")
    try:
        STATE.mkdir(mode=0o700, exist_ok=True)
        with (STATE / "lock").open("a") as lock:
            try:
                fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            except BlockingIOError:
                parser.exit(1, "A webshop release operation is already running\n")
            main_locked(args)
    except (OSError, ValueError, RuntimeError, subprocess.SubprocessError) as error:
        parser.exit(1, failure(error) + "\n")


if __name__ == "__main__":
    main()
