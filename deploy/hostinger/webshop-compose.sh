#!/usr/bin/env bash
set -euo pipefail
root=/srv/webshop
project=webshop-prod

[[ "$(hostname -s)" == srv2138321 ]] || { echo "Wrong VPS." >&2; exit 1; }
[[ "$(realpath "$root")" == "$root" && -f "$root/compose.hostinger.yml" ]] || {
    echo "Expected $root/compose.hostinger.yml." >&2
    exit 1
}

d() {
    env -i PATH="$PATH" HOME="$HOME" docker --host unix:///var/run/docker.sock "$@"
}

c() {
    d compose --project-name "$project" --project-directory "$root" \
        --env-file "$root/compose.env" -f "$root/compose.hostinger.yml" "$@"
}

containers="$(d ps -aq --filter "label=com.docker.compose.project=$project")"
while IFS= read -r container; do
    [[ -z "$container" ]] && continue
    workdir="$(d inspect --format '{{ index .Config.Labels "com.docker.compose.project.working_dir" }}' "$container")"
    [[ "$workdir" == "$root" ]] || { echo "Compose project already used in $workdir" >&2; exit 1; }
done <<< "$containers"

capacity() {
    local ram disk docker_dir
    ram="$(awk '/MemAvailable:/ {print $2}' /proc/meminfo)"
    docker_dir="$(d info --format '{{.DockerRootDir}}')"
    disk="$(df -Pk "$docker_dir" | awk 'NR==2 {print $4}')"
    (( ram >= $1 && disk >= 20*1024*1024 )) ||
        { echo "Insufficient shared VPS headroom (MemAvailable or Docker disk)." >&2; exit 1; }
}

[[ $# == 1 ]] || { echo "Supply exactly one action." >&2; exit 2; }
case "$1" in
    check) c config --quiet ;;
    capacity-app) capacity 3000000 ;;
    prepare)
        capacity 4500000
        c pull sql redis nginx jsreport
        ;;
    data)
        capacity 4300000
        c up -d --wait --wait-timeout 210 --pull never sql redis
        ;;
    migrate)
        capacity 1500000
        c run --rm --no-deps --pull never migrate
        ;;
    app)
        capacity 3000000
        c up -d --pull never api frontend jsreport nginx
        c exec -T nginx sh -ec '
            for i in $(seq 1 40); do
                wget -q -T 15 -O /dev/null --header="Host: $WEBSHOP_HOSTNAME" http://127.0.0.1/health/ready 2>/dev/null &&
                wget -q -T 15 -O /dev/null --header="Host: $WEBSHOP_HOSTNAME" http://127.0.0.1/ 2>/dev/null &&
                exit 0
                sleep 2
            done
            echo "Webshop readiness failed. Check the scoped API and nginx logs." >&2
            exit 1'
        ;;
    publish)
        capacity 1700000
        [[ -s "$root/tunnel.token" && "$(stat -c '%u:%g %a' "$root/tunnel.token")" == "65532:65532 400" ]] || {
            echo "Set a dedicated webshop tunnel token with owner 65532:65532 and mode 0400." >&2
            exit 1
        }
        c --profile publish pull cloudflared
        c --profile publish up -d --no-deps --pull never cloudflared
        ;;
    unpublish) c --profile publish stop cloudflared ;;
    stop) c --profile publish stop ;;
    status) c --profile publish ps -a ;;
    logs) c --profile publish logs --tail=60 ;;
    *) echo "Actions: check capacity-app prepare data migrate app publish unpublish stop status logs" >&2; exit 2 ;;
esac
