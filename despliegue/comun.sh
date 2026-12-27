# Funciones compartidas por los scripts de /opt/unsa.
# shellcheck shell=bash
poner() { grep -v "^$1=" .env > .env.nuevo || true; echo "$1=$2" >> .env.nuevo; chmod 600 .env.nuevo; mv .env.nuevo .env; }
leer() { sed -n "s/^$1=//p" .env; }
sql() { docker compose exec -T -e PGOPTIONS="-c client_min_messages=warning" db psql -v ON_ERROR_STOP=1 -U postgres -d "$1" -Atc "$2" </dev/null; }
hora() { date '+%F %T'; }
# Evita que una copia, una restauración y un despliegue coincidan.
turno() { if [ -z "${UNSA_TURNO:-}" ]; then exec 9>/opt/unsa/.turno; flock "$@" 9 || { [ "$1" = -n ] && exit 0; echo "$(hora) Otra tarea sigue en curso"; exit 1; }; export UNSA_TURNO=1; fi; }
