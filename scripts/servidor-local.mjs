// Sirve dist/ y la API con una base local en .datos-local/. Uso: npm run dev
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { usarBase } from '../servidor/db.mjs';
import { crearBaseLocal } from '../servidor/base-local.mjs';
import { crearServidor } from '../servidor/web.mjs';

const raiz = fileURLToPath(new URL('../', import.meta.url));
if (existsSync(join(raiz, '.env'))) process.loadEnvFile(join(raiz, '.env'));
process.env.SESSION_SECRET ||= randomBytes(48).toString('base64url');
// MEMORIA=1 usa una base vacía que se descarta al cerrar, para probar sin tocar .datos-local.
if (process.env.MEMORIA) usarBase(await crearBaseLocal());
else { await mkdir(join(raiz, '.datos-local'), { recursive: true }); usarBase(await crearBaseLocal(join(raiz, '.datos-local/pg'))); }

const puerto = Number(process.env.PORT || 4330);
(await crearServidor({ dist: join(raiz, 'dist'), porMinuto: 600 })).listen(puerto, '127.0.0.1', () => console.log(`UNSA local: http://localhost:${puerto}`));
