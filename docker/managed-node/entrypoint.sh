
#!/bin/bash
set -e

mkdir -p /run/sshd /home/ansible/.ssh

if [ -f /run/secrets/ansible_authorized_key ]; then
    install -o ansible -g ansible -m 600 \
        /run/secrets/ansible_authorized_key \
        /home/ansible/.ssh/authorized_keys
else
    echo "ERROR: Ansible public key was not mounted."
    exit 1
fi

echo "Starting Nginx..."
nginx

echo "Starting SSH server..."
exec /usr/sbin/sshd -D -e

