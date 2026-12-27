#!/bin/bash
# Solo corre la primera vez. Dos usuarios: uno crea las tablas y otro, el de la web, solo lee y escribe filas.
set -euo pipefail
psql -v ON_ERROR_STOP=1 -v dueno="$CLAVE_DUENO" -v web="$CLAVE_WEB" -U postgres <<'SQL'
CREATE ROLE unsa_dueno LOGIN PASSWORD :'dueno';
CREATE ROLE unsa_web LOGIN PASSWORD :'web';
CREATE DATABASE unsa OWNER unsa_dueno;
REVOKE ALL ON DATABASE postgres FROM PUBLIC;
\connect unsa
ALTER SCHEMA public OWNER TO unsa_dueno;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO unsa_web;
ALTER DEFAULT PRIVILEGES FOR ROLE unsa_dueno IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO unsa_web;
ALTER DEFAULT PRIVILEGES FOR ROLE unsa_dueno IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO unsa_web;
SQL
