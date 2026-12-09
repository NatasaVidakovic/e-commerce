#!/usr/bin/env python3
import argparse
import json
import re
import subprocess
import tempfile
from pathlib import Path
from uuid import uuid4


def build(config, root, revision, repository=None, registry_cache=False):
    images = {}
    for name, image in config.items():
        package = image["package"].replace("{repository}", repository or "")
        if not re.fullmatch(r"ghcr\.io/[a-z0-9][a-z0-9._-]*(/[a-z0-9][a-z0-9._-]*)+", package):
            raise ValueError(f"Invalid GHCR package for {name}")
        context = (root / image["context"]).resolve()
        dockerfile = (root / image["dockerfile"]).resolve()
        if not context.is_relative_to(root) or not dockerfile.is_relative_to(root):
            raise ValueError("Build paths must be inside the project")
        command = ["docker", "buildx", "build", "--platform", image["platform"], "-f", str(dockerfile)]
        if "test_target" in image:
            subprocess.run([*command, "--target", image["test_target"], str(context)], check=True)
        with tempfile.TemporaryDirectory() as directory:
            metadata = Path(directory) / "metadata.json"
            cache = []
            if registry_cache:
                cache = ["--cache-from", f"type=registry,ref={package}:build-cache",
                         "--cache-to", f"type=registry,mode=max,ref={package}:build-cache"]
            labels = ["--label", f"org.opencontainers.image.source=https://github.com/{repository}"] if repository else []
            subprocess.run([
                *command, *cache, *labels, "--push", "--metadata-file", str(metadata),
                "--label", f"org.opencontainers.image.revision={revision}",
                "-t", f"{package}:{revision}-{uuid4().hex[:12]}", str(context)
            ], check=True)
            digest = json.loads(metadata.read_text())["containerimage.digest"]
            if not re.fullmatch(r"sha256:[0-9a-f]{64}", digest):
                raise ValueError(f"Invalid digest for {name}")
            images[name] = f"{package}@{digest}"
    return images


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("config", type=Path)
    parser.add_argument("--root", type=Path, default=Path.cwd())
    parser.add_argument("--revision", required=True)
    parser.add_argument("--repository")
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--registry-cache", action="store_true")
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", args.revision):
        parser.error("--revision must be a full Git SHA")
    images = build(json.loads(args.config.read_text()), args.root.resolve(),
                   args.revision, args.repository, args.registry_cache)
    args.output.write_text(json.dumps(images) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
