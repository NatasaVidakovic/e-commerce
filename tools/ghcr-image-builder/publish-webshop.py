#!/usr/bin/env python3
import argparse
import base64
import os
import re
import subprocess
import tempfile
from pathlib import Path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("repository", help="GitHub owner/repository")
    parser.add_argument("--revision", help="Full commit SHA. Defaults to the fetched main head.")
    args = parser.parse_args()
    if not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+", args.repository):
        parser.error("Expected GitHub owner/repository")
    if args.revision and not re.fullmatch(r"[0-9a-f]{40}", args.revision):
        parser.error("Expected a full Git SHA")
    try:
        git_token = os.environ.pop("GITHUB_RELEASE_TOKEN")
        registry_token = os.environ.pop("GHCR_TOKEN")
        registry_user = os.environ.pop("GHCR_USER")
    except KeyError as error:
        parser.error(f"Missing environment variable {error.args[0]}")

    with tempfile.TemporaryDirectory() as directory:
        workspace = Path(directory)
        checkout = workspace / "checkout"
        images = workspace / "images.json"
        docker_config = workspace / "docker"
        docker_config.mkdir(mode=0o700)
        auth = base64.b64encode(f"x-access-token:{git_token}".encode()).decode()
        git_env = dict(os.environ, GIT_CONFIG_COUNT="1",
                       GIT_CONFIG_KEY_0="http.https://github.com/.extraheader",
                       GIT_CONFIG_VALUE_0=f"Authorization: Basic {auth}", GIT_TERMINAL_PROMPT="0")
        docker_env = dict(os.environ, DOCKER_CONFIG=str(docker_config))
        subprocess.run(["git", "clone", "--branch", "main", "--single-branch",
                        f"https://github.com/{args.repository}.git", str(checkout)],
                       env=git_env, check=True)
        if args.revision:
            subprocess.run(["git", "merge-base", "--is-ancestor", args.revision, "origin/main"],
                           cwd=checkout, check=True)
            subprocess.run(["git", "checkout", "--detach", args.revision], cwd=checkout, check=True)
        revision = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=checkout, text=True).strip()
        subprocess.run(["docker", "login", "ghcr.io", "--username", registry_user, "--password-stdin"],
                       input=registry_token, text=True, env=docker_env, check=True)
        subprocess.run([
            "python3", "tools/ghcr-image-builder/build.py", "deploy/hostinger/images.json",
            "--revision", revision, "--repository", args.repository.lower(), "--output", str(images)
        ], cwd=checkout, env=docker_env, check=True)
        git_env.update(GIT_AUTHOR_NAME="GHCR image builder", GIT_AUTHOR_EMAIL="ghcr-builder@users.noreply.github.com",
                       GIT_COMMITTER_NAME="GHCR image builder", GIT_COMMITTER_EMAIL="ghcr-builder@users.noreply.github.com")
        subprocess.run(["python3", "deploy/hostinger/publish-release.py", args.repository.lower(),
                        revision, str(images)], cwd=checkout, env=git_env, check=True)


if __name__ == "__main__":
    main()
