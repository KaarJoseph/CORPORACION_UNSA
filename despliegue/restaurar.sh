#!/bin/bash
# Devuelve los datos a una copia:  /opt/unsa/restaurar.sh copias/ARCHIVO.dump
set -euo pipefail
umask 077
cd /opt/unsa
. ./comun.sh
copia="${1:-}"
[ -f "$copia" ] || { echo "Indica una copia:"; ls -1 copias; exit 1; }
read -rp "Se reemplazan TODOS los datos actuales por los de $copia. Escribe SI para seguir: " r
[ "$r" = SI ] || { echo "No se cambió nada."; exit 1; }
turno -w 600
./respaldar.sh antes-de-restaurar
# Se restaura aparte y solo se cambia si salió completa: si algo falla, los datos siguen como estaban.
sql postgres 'DROP DATABASE IF EXISTS unsa_nueva' >/dev/null; sql postgres 'CREATE DATABASE unsa_nueva OWNER unsa_dueno' >/dev/null
docker compose exec -T db pg_restore -U postgres -d unsa_nueva --exit-on-error < "$copia"
docker compose --progress quiet stop unsa-web
sql postgres 'ALTER DATABASE unsa RENAME TO unsa_vieja' >/dev/null; sql postgres 'ALTER DATABASE unsa_nueva RENAME TO unsa' >/dev/null
docker compose --progress quiet run --rm -T migrar </dev/null
docker compose --progress quiet up -d --wait unsa-web
sql postgres 'DROP DATABASE unsa_vieja' >/dev/null
echo "Datos restaurados."
