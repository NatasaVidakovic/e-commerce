#!/usr/bin/env python3
import json
import re
import subprocess

BRANCH = "refs/heads/hostinger-production"
SERVICES = ("api", "frontend")


def git(*args, data=None, check=True):
    return subprocess.run(["git", *args], input=data, capture_output=True, text=True,
                          timeout=90, check=check)


def fetch(branch):
    git("fetch", "--no-tags", "origin", branch)
    return git("rev-parse", "FETCH_HEAD").stdout.strip()


def ancestor(old, new):
    result = git("merge-base", "--is-ancestor", old, new, check=False)
    if result.returncode > 1:
        result.check_returncode()
    return result.returncode == 0


def at(commit):
    return json.loads(git("show", f"{commit}:release.json").stdout)


def validate(release, repository):
    if not isinstance(release, dict) or set(release) != {"version", "commit", "images"}:
        raise ValueError("Unexpected release fields")
    commit = release["commit"]
    if release["version"] != 1 or not isinstance(commit, str) or not re.fullmatch(r"[0-9a-f]{40}", commit):
        raise ValueError("Invalid release version or commit")
    images = release["images"]
    if not isinstance(images, dict) or set(images) != set(SERVICES):
        raise ValueError("Expected API and frontend images")
    for name, image in images.items():
        prefix = re.escape(f"ghcr.io/{repository}/{name}@sha256:")
        if not isinstance(image, str) or not re.fullmatch(prefix + r"[0-9a-f]{64}", image):
            raise ValueError(f"Unexpected digest or package for {name}")
    return release


def failure(error):
    if isinstance(error, subprocess.CalledProcessError):
        return f"{error.cmd[0]} exited with status {error.returncode}"
    if isinstance(error, subprocess.TimeoutExpired):
        return f"{error.cmd[0]} timed out"
    return str(error)
