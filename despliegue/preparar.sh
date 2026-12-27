#!/bin/bash
# Protege una Ubuntu 24.04 y deja Docker listo. Se puede repetir, y no toca los proyectos que ya estén en el servidor.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive
[ "$(id -u)" = 0 ] || { echo "Hay que entrar como root."; exit 1; }
cloud-init status --wait >/dev/null 2>&1 || true
APT="apt-get -o DPkg::Lock::Timeout=300 -qq -y"
$APT update

if ! command -v docker >/dev/null; then
  echo "· Instalando Docker"
  $APT install ca-certificates curl >/dev/null
  install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
  . /etc/os-release
  echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" > /etc/apt/sources.list.d/docker.list
  $APT update
  $APT install docker-ce docker-ce-cli containerd.io docker-compose-plugin >/dev/null
fi
systemctl enable --now docker >/dev/null 2>&1

echo "· Actualizaciones de seguridad automáticas y bloqueo de intentos por SSH"
$APT install ufw unattended-upgrades fail2ban rclone >/dev/null
# Si una actualización necesita reiniciar, lo hace de madrugada. Los contenedores vuelven solos.
printf 'APT::Periodic::Update-Package-Lists "1";\nAPT::Periodic::Unattended-Upgrade "1";\n' > /etc/apt/apt.conf.d/20auto-upgrades
printf 'Unattended-Upgrade::Automatic-Reboot "true";\nUnattended-Upgrade::Automatic-Reboot-Time "04:30";\n' > /etc/apt/apt.conf.d/52-puerta
printf '[sshd]\nenabled = true\nbackend = systemd\nmaxretry = 5\nfindtime = 10m\nbantime = 1h\nbantime.increment = true\n' > /etc/fail2ban/jail.d/puerta.local
systemctl enable fail2ban >/dev/null 2>&1; systemctl restart fail2ban

if ! swapon --show | grep . >/dev/null; then
  echo "· Memoria de reserva (2 GB)"
  fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile >/dev/null && swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi
printf 'vm.swappiness=10\nnet.ipv4.tcp_syncookies=1\nnet.ipv4.conf.all.rp_filter=2\nnet.ipv4.conf.all.accept_redirects=0\nnet.ipv6.conf.all.accept_redirects=0\nkernel.dmesg_restrict=1\n' > /etc/sysctl.d/91-puerta.conf
sysctl -q --system

echo "· Cortafuegos: solo web y administración"
ufw default deny incoming >/dev/null; ufw allow OpenSSH >/dev/null; ufw allow 80/tcp >/dev/null; ufw allow 443 >/dev/null; ufw --force enable >/dev/null

# Solo se entra con llave. Si todavía no hay ninguna instalada no se cambia, para no quedarse fuera.
if [ -s /root/.ssh/authorized_keys ]; then
  printf 'PasswordAuthentication no\nKbdInteractiveAuthentication no\nPermitRootLogin prohibit-password\nX11Forwarding no\nMaxAuthTries 4\n' > /etc/ssh/sshd_config.d/01-puerta.conf
  sshd -t && systemctl reload ssh
else echo "  AVISO: no hay llave SSH. Se sigue pudiendo entrar con contraseña."; fi
timedatectl set-timezone America/Guayaquil
echo "· Servidor protegido"
