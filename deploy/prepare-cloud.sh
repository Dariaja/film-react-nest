#!/usr/bin/env bash
# Run in Yandex Cloud Shell. Only prepares metadata, without creating any resources.
set -euo pipefail
sha=${1:?Expected the 40-character commit SHA}
[[ $sha =~ ^[a-f0-9]{40}$ ]] || { echo 'Invalid SHA'; exit 1; }
read -r -p 'Public SSH key (film_deploy.pub, one line): ' key
[[ $key =~ ^ssh-ed25519[[:space:]]+[a-zA-Z0-9+/]+=*([[:space:]].*)?$ ]] || { echo 'Expected a public Ed25519 key'; exit 1; }
key=$(awk '{print $1, $2}' <<<"$key")
ssh-keygen -lf /dev/stdin <<<"$key"
read -r -p 'Planned domain, without http:// or trailing slash: ' domain
[[ $domain =~ ^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+$ ]] || { echo 'Invalid domain'; exit 1; }
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
base="https://raw.githubusercontent.com/Dariaja/film-react-nest/$sha/deploy"
curl -fsSL --retry 3 "$base/install.sh" -o "$tmp/install.sh"
bash -n "$tmp/install.sh"
# Base64 keeps shell variables out of the yc CLI metadata substitution.
cat >"$tmp/film-cloud.yaml" <<YAML
#cloud-config
users:
  - name: daria
    groups: [sudo]
    shell: /bin/bash
    sudo: 'ALL=(ALL) NOPASSWD:ALL'
    lock_passwd: true
    ssh_authorized_keys:
      - $key
ssh_pwauth: false
write_files:
  - path: /usr/local/sbin/film-install
    owner: root:root
    permissions: '0700'
    encoding: b64
    content: $(base64 -w0 "$tmp/install.sh")
runcmd:
  - [bash, /usr/local/sbin/film-install, '$sha', 'http://$domain']
YAML
if [[ -e film-cloud.yaml ]]; then
  echo "File film-cloud.yaml already exists. Save it elsewhere and retry."
  exit 1
fi
mv "$tmp/film-cloud.yaml" ./film-cloud.yaml
echo "Prepared film-cloud.yaml for $domain. No VM created."
