#!/bin/bash
# Copia la base en /opt/unsa/copias y la restaura en una base temporal para comprobar que sirve. Conserva 14 días y siempre las 5 últimas.
set -euo pipefail
umask 077
cd /opt/unsa
. ./comun.sh
turno -w 600
nombre="copias/unsa-$(date +%Y%m%d-%H%M%S)-${1:-manual}.dump"
trap 'rm -f "$nombre.parcial"; sql postgres "DROP DATABASE IF EXISTS prueba_copia" >/dev/null 2>&1 || true' EXIT
docker compose exec -T db pg_dump -U postgres -d unsa -Fc </dev/null > "$nombre.parcial"
sql postgres 'DROP DATABASE IF EXISTS prueba_copia' >/dev/null; sql postgres 'CREATE DATABASE prueba_copia' >/dev/null
docker compose exec -T db pg_restore -U postgres -d prueba_copia --exit-on-error < "$nombre.parcial"
cuenta="SELECT count(*) FROM information_schema.tables WHERE table_schema='public'"
[ "$(sql prueba_copia "$cuenta")" = "$(sql unsa "$cuenta")" ] || { echo "$(hora) La copia no está completa"; exit 1; }
mv "$nombre.parcial" "$nombre"
find copias -name '*.dump' | sort -t- -k2,3 -r | tail -n +6 | while read -r f; do find "$f" -mtime +14 -delete; done
echo "$(hora) Copia comprobada: $nombre ($(du -h "$nombre" | cut -f1))"
# Segunda copia fuera del servidor, si está configurada (ver LEEME.md).
if [ -f rclone.conf ]; then rclone --config rclone.conf copy "$nombre" copias: && echo "$(hora) Copia enviada fuera del servidor"; fi
