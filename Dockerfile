# La dirección pública queda grabada en la imagen: enlaces, tarjetas para compartir y control de host.
#   docker build --build-arg SITIO=https://ejemplo.org -t unsa-web .
FROM node:26-alpine@sha256:5f34ae846dc28d3666d2929d94301a3cf79ca946c36f467525ee869dfb171e33 AS base
WORKDIR /app
COPY package.json package-lock.json ./

FROM base AS dependencias
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund

FROM base AS construir
RUN npm ci --ignore-scripts --no-audit --no-fund
COPY . .
RUN npm test
ARG SITIO
RUN case "$SITIO" in https://*/) echo "SITIO no debe terminar en /"; exit 1;; https://?*) ;; *) echo "Falta SITIO=https://…"; exit 1;; esac
RUN URL="$SITIO" npm run build

FROM base
# npm no hace falta para funcionar: sin él hay menos que atacar.
RUN rm -rf /usr/local/lib/node_modules /usr/local/bin/npm /usr/local/bin/npx /usr/local/bin/corepack /opt/yarn*
COPY --from=dependencias /app/node_modules ./node_modules
COPY servidor/api.mjs servidor/db.mjs servidor/seguridad.mjs servidor/web.mjs servidor/produccion.mjs ./servidor/
COPY servidor/migraciones ./servidor/migraciones
COPY scripts/migrar.mjs scripts/cuenta.mjs ./scripts/
COPY --from=construir /app/dist ./dist
ARG SITIO
ENV NODE_ENV=production SITIO=$SITIO PORT=8080
USER node
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=5s --retries=6 --start-period=15s CMD ["node", "-e", "fetch('http://127.0.0.1:8080/api/salud').then(r=>process.exit(r.ok?0:1),()=>process.exit(1))"]
CMD ["node", "servidor/produccion.mjs"]
