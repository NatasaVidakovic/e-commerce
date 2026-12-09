FROM docker:28-cli AS docker-cli
FROM ubuntu:24.04
RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates git python3 \
    && rm -rf /var/lib/apt/lists/*
COPY --from=docker-cli /usr/local/bin/docker /usr/local/bin/docker
COPY --from=docker-cli /usr/local/libexec/docker/cli-plugins/docker-buildx /usr/local/libexec/docker/cli-plugins/docker-buildx
COPY build.py publish-webshop.py /opt/ghcr-image-builder/
WORKDIR /project
ENTRYPOINT ["python3", "/opt/ghcr-image-builder/build.py"]
