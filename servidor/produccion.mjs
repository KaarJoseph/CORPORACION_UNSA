// Arranque en el contenedor. Las tablas las crea antes scripts/migrar.mjs, con otro usuario de la base.
import { crearServidor } from './web.mjs';

for (const k of ['DATABASE_URL', 'SESSION_SECRET', 'SITIO']) if (!process.env[k]) { console.error(`Falta la variable ${k}.`); process.exit(1); }
if (process.env.SESSION_SECRET.length < 32) { console.error('SESSION_SECRET necesita al menos 32 caracteres.'); process.exit(1); }

const servidor = await crearServidor({ dist: new URL('../dist', import.meta.url).pathname, sitio: process.env.SITIO, proxy: true });
servidor.listen(Number(process.env.PORT || 8080), () => console.log(`UNSA en marcha: ${process.env.SITIO}`));

// Al actualizar se terminan las peticiones en curso antes de cerrar.
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { servidor.close(() => process.exit(0)); servidor.closeIdleConnections(); setTimeout(() => process.exit(0), 8000).unref(); });
