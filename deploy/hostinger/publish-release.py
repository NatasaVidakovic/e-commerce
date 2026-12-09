#!/usr/bin/env python3
import argparse
import json
import subprocess
from pathlib import Path

from release import BRANCH, ancestor, at, failure, fetch, git, validate


def current_release():
    remote = git("ls-remote", "--exit-code", "origin", BRANCH, check=False)
    if remote.returncode == 2:
        return None
    remote.check_returncode()
    return fetch(BRANCH)


def publish(release, repository):
    for _ in range(5):
        main = fetch("refs/heads/main")
        commit = release["commit"]
        if not ancestor(commit, main):
            raise ValueError("Release commit is outside origin/main")
        previous = current_release()
        if previous:
            old = validate(at(previous), repository)["commit"]
            if old == commit or ancestor(commit, old):
                print(f"Release {commit} is already published or superseded")
                return
            if not ancestor(old, commit):
                raise ValueError("Release does not descend from the published commit")

        blob = git("hash-object", "-w", "--stdin", data=json.dumps(release) + "\n").stdout.strip()
        tree = git("mktree", data=f"100644 blob {blob}\trelease.json\n").stdout.strip()
        parents = ["-p", previous] if previous else []
        candidate = git("commit-tree", tree, *parents, "-m", f"Deploy {commit}").stdout.strip()
        pushed = git("push", "origin", f"{candidate}:{BRANCH}", check=False)
        if pushed.returncode == 0:
            print(f"Published {commit}")
            return
        if current_release() == previous:
            raise RuntimeError("Manifest push rejected. Check Git permissions and branch rules.")
    raise RuntimeError("Manifest changed repeatedly during publication")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("repository")
    parser.add_argument("commit")
    parser.add_argument("images", type=Path)
    args = parser.parse_args()
    try:
        release = validate({"version": 1, "commit": args.commit,
                            "images": json.loads(args.images.read_text())}, args.repository)
        publish(release, args.repository)
    except (ValueError, OSError, RuntimeError, subprocess.SubprocessError) as error:
        parser.exit(1, failure(error) + "\n")


if __name__ == "__main__":
    main()
