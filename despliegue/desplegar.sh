#!/bin/bash
# Si GitHub publicó una versión nueva, guarda una copia, la enciende y, si no responde, vuelve a la anterior.
set -euo pipefail
umask 077
cd /opt/unsa
. ./comun.sh
turno -n
CANAL="$(leer CANAL)"; ACTUAL="$(leer IMAGEN)"
docker pull -q "$CANAL" >/dev/null || { echo "$(hora) No se pudo descargar $CANAL"; exit 1; }
# Se guarda la huella exacta de la versión, no la etiqueta, que cambia con el tiempo.
NUEVA="$(docker image inspect "$CANAL" --format '{{index .RepoDigests 0}}')"
if [ "$NUEVA" = "$ACTUAL" ] || [ "$NUEVA" = "$(leer FALLIDA)" ]; then exit 0; fi

echo "$(hora) Versión nueva: $NUEVA"
export IMAGEN="$NUEVA"
encender() { docker compose --progress quiet run --rm -T migrar </dev/null && docker compose --progress quiet up -d --wait --wait-timeout 90 unsa-web; }
docker compose --progress quiet up -d --wait db
if [ -n "$ACTUAL" ]; then ./respaldar.sh antes-de-publicar; fi
if encender; then
  poner IMAGEN "$NUEVA"; poner FALLIDA ""
  echo "$(hora) En marcha"
else
  docker compose logs --tail 20 unsa-web || true
  poner FALLIDA "$NUEVA"
  if [ -n "$ACTUAL" ]; then
    echo "$(hora) Falló. Vuelvo a la versión anterior: $ACTUAL"
    IMAGEN="$ACTUAL" docker compose --progress quiet up -d --wait --wait-timeout 90 unsa-web
  fi
  exit 1
fi
# Conserva esta versión y la anterior; borra solo las más viejas de UNSA.
repo="${CANAL%:*}"; anterior="${ACTUAL#*@}"
docker image ls --no-trunc --digests "$repo" --format '{{.Digest}}' | sort -u | grep -v -e "${NUEVA#*@}" -e "${anterior:-ninguna}" -e '<none>' | sed "s|^|$repo@|" | xargs -r docker image rm >/dev/null 2>&1 || true
