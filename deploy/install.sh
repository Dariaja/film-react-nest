#!/usr/bin/env bash
# First deployment to a dedicated Ubuntu 24.04 host. Run as root.
set -Eeuo pipefail
trap 'echo "FILM_FAILED line=$LINENO" >&2' ERR
sha=${1:?Expected a Git commit SHA}
origin=${2:?Expected a site origin}
[[ $EUID == 0 && $sha =~ ^[0-9a-f]{40}$ ]]
[[ $origin =~ ^https?://[a-zA-Z0-9.-]+$ ]]
dir=/opt/film
if [[ -e "$dir/.env" || -e "$dir/docker-compose.yml" ]]; then
  echo "FILM_STOP: existing deployment in $dir. No files replaced." >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
get_file() {
  curl -fsSL --retry 5 --connect-timeout 15 --max-time 120 "$1" -o "$2"
}

echo FILM_INSTALL
if ! docker compose version >/dev/null 2>&1; then
  apt-get -o Acquire::Retries=4 update
  apt-get -o Acquire::Retries=4 install -y ca-certificates curl
  install -m 0755 -d /etc/apt/keyrings
  get_file https://download.docker.com/linux/ubuntu/gpg /etc/apt/keyrings/docker.asc
  chmod a+r /etc/apt/keyrings/docker.asc
  cat >/etc/apt/sources.list.d/docker.sources <<SOURCES
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: noble
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
SOURCES
  apt-get -o Acquire::Retries=4 update
  apt-get -o Acquire::Retries=4 install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker
docker compose version
install -d -m 0755 "$dir/backend/test"
cd "$dir"
source_url="https://raw.githubusercontent.com/Dariaja/film-react-nest/$sha"
for item in docker-compose.yml .env.example backend/test/prac.{init,films,shedules}.sql; do
  get_file "$source_url/$item" "$item.tmp"
  chmod 0644 "$item.tmp"
done
for item in backend/test/*.sql.tmp; do mv "$item" "${item%.tmp}"; done
# Only the server copy omits the three local build contexts.
sed '/^[[:space:]]*build:/d' docker-compose.yml.tmp >docker-compose.yml
rm docker-compose.yml.tmp
umask 077
python3 - "$sha" "$origin" <<'PY'
from pathlib import Path
import secrets
import sys
values = dict(IMAGE_TAG=sys.argv[1], CORS_ORIGIN=sys.argv[2],
              DATABASE_PASSWORD=secrets.token_hex(24), PGADMIN_PASSWORD=secrets.token_hex(24))
with open('.env', 'x') as out:
    for line in Path('.env.example.tmp').read_text().splitlines():
        key = line.partition('=')[0]
        print(f'{key}={values.pop(key)}' if key in values else line, file=out)
    if values:
        raise ValueError('Missing keys in .env.example')
PY
rm .env.example.tmp
docker compose config --quiet
echo FILM_PULL
docker compose pull
echo FILM_START
docker compose up -d --no-build
docker compose ps -a
for attempt in {1..60}; do
  if curl -fsS --max-time 4 http://127.0.0.1/api/afisha/films/ 2>/dev/null |
    python3 -c 'import json,sys; r=json.load(sys.stdin); sys.exit(0 if r["total"] == len(r["items"]) == 6 else 1)' 2>/dev/null &&
    curl -fsS --max-time 4 http://127.0.0.1/ >/dev/null &&
    curl -fsS --max-time 4 http://127.0.0.1/content/afisha/bg1s.jpg >/dev/null &&
    curl -fsS --max-time 4 http://127.0.0.1:8080/ >/dev/null 2>&1; then
    sessions=$(docker compose exec -T database psql -U film_app -d films -Atc 'SELECT count(*) FROM schedules')
    if [[ $sessions == 54 ]]; then
      echo "FILM_READY films=6 schedules=$sessions release=$sha"
      exit 0
    fi
  fi
  sleep 3
done
docker compose ps -a
echo 'FILM_FAILED: check docker compose logs on the VM' >&2
exit 1
