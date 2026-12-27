#!/bin/bash
# Instala UNSA en /opt/unsa. Repetirlo actualiza estos archivos y respeta claves y datos.
#   bash instalar.sh [IMAGEN]
set -euo pipefail
trap 'echo "Falló en la línea $LINENO"' ERR
[ "$(id -u)" = 0 ] || { echo "Hay que entrar como root."; exit 1; }
aqui="$(cd "$(dirname "$0")" && pwd)"
CANAL="${1:-ghcr.io/kaarjoseph/corporacion_unsa:produccion}"
umask 077
mkdir -p /opt/unsa/base /opt/unsa/copias /opt/puerta/sitios
chmod 755 /opt/unsa/base /opt/puerta /opt/puerta/sitios
install -m 644 "$aqui/docker-compose.yml" /opt/unsa/
install -m 755 "$aqui/base/01-usuarios.sh" /opt/unsa/base/
install -m 700 "$aqui"/{comun,desplegar,respaldar,restaurar}.sh /opt/unsa/
cd /opt/unsa

# Las claves se crean aquí una sola vez y no salen del servidor.
if [ ! -f .env ]; then
  { for k in CLAVE_POSTGRES CLAVE_DUENO CLAVE_WEB; do echo "$k=$(openssl rand -hex 24)"; done; echo "SESSION_SECRET=$(openssl rand -hex 48)"; echo "IMAGEN="; } > .env
fi
. ./comun.sh
poner CANAL "$CANAL"
docker network inspect puerta >/dev/null 2>&1 || docker network create puerta >/dev/null

echo "· Descargando y encendiendo la web"
./desplegar.sh
SITIO="$(docker image inspect "$(leer IMAGEN)" --format '{{range .Config.Env}}{{println .}}{{end}}' | sed -n 's/^SITIO=//p')"
DOMINIO="${SITIO#https://}"
{ sed "s/^DOMINIO {/$DOMINIO {/" "$aqui/unsa.caddy"
  if getent ahosts "www.$DOMINIO" >/dev/null; then printf 'www.%s {\n\tredir %s{uri} permanent\n}\n' "$DOMINIO" "$SITIO"; fi; } > /opt/puerta/sitios/unsa.caddy
chmod 644 /opt/puerta/sitios/unsa.caddy

if [ -n "$(docker ps -q --filter label=com.docker.compose.project=puerta)" ] || [ -z "$(docker ps -q --filter publish=443)" ]; then
  install -m 644 "$aqui/puerta/docker-compose.yml" "$aqui/puerta/Caddyfile" /opt/puerta/
  docker compose --progress quiet --project-directory /opt/puerta up -d --wait
  docker compose --project-directory /opt/puerta exec -T caddy caddy reload --config /etc/caddy/Caddyfile </dev/null >/dev/null 2>&1
  echo "· Entrada web lista: $SITIO"
else
  echo "· Otro proyecto ya atiende el puerto 443: $(docker ps --filter publish=443 --format '{{.Names}}'). No lo he tocado."
  echo "  Para conectarlo, sigue «Compartir servidor con YUSA» en despliegue/LEEME.md."
fi

# Cada 2 minutos busca una versión nueva. La copia diaria sale a las 3:30.
mkdir -p /etc/cron.d
printf 'PATH=/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin\n*/2 * * * * root /opt/unsa/desplegar.sh >> /var/log/unsa.log 2>&1\n30 3 * * * root /opt/unsa/respaldar.sh diaria >> /var/log/unsa.log 2>&1\n' > /etc/cron.d/unsa
chmod 644 /etc/cron.d/unsa
mkdir -p /etc/logrotate.d; printf '/var/log/unsa.log {\n  monthly\n  rotate 6\n  compress\n  missingok\n  notifempty\n}\n' > /etc/logrotate.d/unsa; chmod 644 /etc/logrotate.d/unsa

if [ "$(sql unsa 'SELECT count(*) FROM usuarios')" = 0 ]; then
  echo "· Primera cuenta del panel"
  read -rp "  Correo: " correo; read -rsp "  Clave (12 caracteres o más, no se ve al escribir): " clave; echo
  printf '%s' "$clave" | docker compose exec -T unsa-web node scripts/cuenta.mjs "$correo"
fi
echo "· Listo"
