#!/usr/bin/env bash
# Pik Dame - one-shot server bootstrap (Ubuntu/Debian, run as root).
# Hardening + Docker + production stack. Idempotent where possible.
#
#   curl -fsSL https://raw.githubusercontent.com/floriandeutsch89/pikdame/main/scripts/server-bootstrap.sh | bash
#
# TLS and CrowdSec come from the shared Caddy stack (docs/admin/shared-caddy.md).
# Afterwards (one-time):
#   1. cd /opt/pikdame/docker && nano .env            # domain, SMTP user
#   2. put passwords into secrets/db_password.txt and secrets/smtp_password.txt
#   3. join the shared Caddy: network on its caddy service + shared-caddy/play.pikdame.caddy
#   4. docker compose -f docker-compose.prod.yml up -d
set -euo pipefail

echo "== 1/6 System updates =="
export DEBIAN_FRONTEND=noninteractive
apt-get update -q
apt-get upgrade -y -q

echo "== 2/6 Unattended upgrades with nightly reboot =="
apt-get install -y -q unattended-upgrades
cat > /etc/apt/apt.conf.d/20auto-upgrades << 'CONF'
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::AutocleanInterval "7";
CONF
cat > /etc/apt/apt.conf.d/52unattended-upgrades-local << 'CONF'
// Reboot automatically at night when an update requires it (kernel etc.)
Unattended-Upgrade::Automatic-Reboot "true";
Unattended-Upgrade::Automatic-Reboot-Time "04:30";
Unattended-Upgrade::Remove-Unused-Kernel-Packages "true";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
CONF

echo "== 3/6 fail2ban (SSH brute-force protection) =="
apt-get install -y -q fail2ban
cat > /etc/fail2ban/jail.local << 'CONF'
[DEFAULT]
bantime  = 1h
findtime = 10m
maxretry = 5

[sshd]
enabled = true
CONF
systemctl enable --now fail2ban
systemctl restart fail2ban

echo "== 4/6 Firewall (UFW) =="
apt-get install -y -q ufw
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp   # SSH
ufw allow 80/tcp   # HTTP (ACME + redirect)
ufw allow 443/tcp  # HTTPS
ufw --force enable
# Note: Docker publishes ports past UFW (direct iptables). Published here:
# only 80/443 via the shared Caddy - which is exactly what UFW allows anyway.

echo "== 5/6 Docker (official repository) =="
if ! command -v docker > /dev/null; then
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/${ID} ${VERSION_CODENAME} stable" > /etc/apt/sources.list.d/docker.list
  apt-get update -q
  apt-get install -y -q docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi
systemctl enable --now docker

echo "== 6/6 Fetch the production stack =="
mkdir -p /opt/pikdame/docker/secrets
cd /opt/pikdame/docker
BASE=https://raw.githubusercontent.com/floriandeutsch89/pikdame/main/docker
for f in docker-compose.prod.yml .env.example shared-caddy/play.pikdame.caddy; do
  mkdir -p "$(dirname "$f")"
  curl -fsSL "$BASE/$f" -o "$f"
done
[ -f .env ] || cp .env.example .env
chmod 600 .env
touch secrets/db_password.txt secrets/smtp_password.txt
# Compose file secrets are bind mounts keeping HOST permissions: the app
# runs as non-root UID 10001 inside the container, so it must be able to
# read the files. Owner 10001 does not exist as a host user - on the host
# only root can read them (mode 400).
chown 10001:10001 secrets/*.txt
chmod 400 secrets/*.txt
# The shared Caddy's app network; owned by no stack (idempotent).
docker network inspect caddy_play_pikdame > /dev/null 2>&1 \
  || docker network create --internal caddy_play_pikdame

echo
echo "Bootstrap done. Next steps:"
echo "  1. nano /opt/pikdame/docker/.env                  (domain, SMTP user)"
echo "  2. echo -n 'STRONG-PW' > /opt/pikdame/docker/secrets/db_password.txt"
echo "     echo -n 'MAILGUN-SMTP-PW' > /opt/pikdame/docker/secrets/smtp_password.txt"
echo "  3. shared Caddy: add caddy_play_pikdame to its caddy service, copy"
echo "     /opt/pikdame/docker/shared-caddy/play.pikdame.caddy to its config/sites/, reload"
echo "  4. cd /opt/pikdame/docker && docker compose -f docker-compose.prod.yml up -d"
echo
echo "Updates later: curl -fsSL $BASE/../scripts/server-update.sh | bash"
echo
echo "Later (after installing your SSH key): set 'PasswordAuthentication no' +"
echo "'PermitRootLogin prohibit-password' in /etc/ssh/sshd_config, systemctl reload ssh,"
echo "and ROTATE the current root password."
