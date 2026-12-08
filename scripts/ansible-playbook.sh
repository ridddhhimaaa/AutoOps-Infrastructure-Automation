#!/usr/bin/env bash
set -euo pipefail

repo_root="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$repo_root"

# Explicit selection avoids Ansible ignoring ansible.cfg on a world-writable WSL mount.
export ANSIBLE_CONFIG="$repo_root/ansible.cfg"

exec ansible-playbook "$@"
