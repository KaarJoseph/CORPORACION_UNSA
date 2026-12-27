import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { usarBase } from '../servidor/db.mjs';
import { agruparIp, crearServidor } from '../servidor/web.mjs';

process.env.SESSION_SECRET = 'x'.repeat(40);
let raiz, s, puerto;
// Se usa http.request porque fetch corrige rutas como /../ antes de enviarlas.
const pedir = (ruta, { metodo = 'GET', cab = {}, cuerpo } = {}) => new Promise((bien, mal) => {
  const r = request({ port: puerto, path: ruta, method: metodo, headers: { host: 'unsa.test', ...cab } }, (x) => { let t = ''; x.on('data', (d) => { t += d; }).on('end', () => bien({ estado: x.statusCode, cab: x.headers, t })); });
  r.on('error', mal); r.end(cuerpo);
});
before(async () => {
  raiz = await mkdtemp(join(tmpdir(), 'unsa-')); const d = join(raiz, 'dist');
  await mkdir(join(d, 'donar'), { recursive: true });
  await writeFile(join(raiz, 'secreto.txt'), 'SECRETO'); await writeFile(join(d, '_headers'), '/*\n  X-Frame-Options: DENY\n/_astro/*\n  Cache-Control: immutable\n'); await writeFile(join(d, '.oculto'), 'SECRETO');
  await writeFile(join(d, 'index.html'), 'inicio'); await writeFile(join(d, 'donar/index.html'), 'donar'); await writeFile(join(d, '404.html'), 'no existe');
  usarBase({ q: async () => [], tx: async (f) => f(async () => []) });
  s = await crearServidor({ dist: d, sitio: 'https://unsa.test', proxy: true, porMinuto: 5 });
  await new Promise((r) => s.listen(0, '127.0.0.1', r)); puerto = s.address().port;
});
after(async () => { s.close(); s.closeAllConnections(); await rm(raiz, { recursive: true }); });

test('entrega páginas con cabeceras de seguridad y caché', async () => {
  const r = await pedir('/');
  assert.equal(r.t, 'inicio'); assert.equal(r.cab['x-frame-options'], 'DENY'); assert.match(r.cab['strict-transport-security'], /max-age/);
  assert.equal((await pedir('/', { cab: { 'if-none-match': r.cab.etag } })).estado, 304);
  assert.equal((await pedir('/donar')).cab.location, '/donar/'); assert.equal((await pedir('/donar/', { cab: { range: 'bytes=1-2' } })).t, 'on');
  assert.equal((await pedir('/nada/')).estado, 404); assert.equal((await pedir('/', { metodo: 'POST' })).estado, 405);
});
test('no entrega nada fuera del sitio ni archivos internos', async () => {
  for (const r of ['/../secreto.txt', '/..%2fsecreto.txt', '/%2e%2e/secreto.txt', '/donar/..%5c..%5csecreto.txt', '/_headers', '/.oculto', '/%2eoculto', '/a%00b', '/%zz']) { const x = await pedir(r); assert.ok([400, 404].includes(x.estado), `${r} ${x.estado}`); assert.doesNotMatch(x.t, /SECRETO|X-Frame/); }
  const r = await pedir('//otro.test/donar'); assert.ok(!r.cab.location?.startsWith('//'), r.cab.location);
});
test('rechaza otros nombres de host', async () => { assert.equal((await pedir('/', { cab: { host: 'otro.test' } })).estado, 421); assert.equal((await pedir('/api/noticias', { cab: { host: 'otro.test' } })).estado, 421); });
test('limita el tamaño de los envíos', async () => {
  const cab = { 'content-type': 'application/json', 'x-forwarded-for': '10.0.0.1' };
  assert.equal((await pedir('/api/mensajes', { metodo: 'POST', cab, cuerpo: 'x'.repeat(70 * 1024) })).estado, 413);
});
test('limita las solicitudes por persona y no se deja engañar con X-Forwarded-For', async () => {
  const estados = []; for (let i = 0; i < 7; i++) estados.push((await pedir('/api/noticias', { cab: { 'x-forwarded-for': `9.9.9.${i}, 10.0.0.2` } })).estado);
  assert.deepEqual(estados, [200, 200, 200, 200, 200, 429, 429]);
  assert.equal((await pedir('/api/noticias', { cab: { 'x-forwarded-for': '10.0.0.3' } })).estado, 200);
});
test('agrupa las direcciones IPv6 por bloque', () => {
  assert.equal(agruparIp('2001:db8:1:2:aaaa::1'), agruparIp('2001:db8:1:2:bbbb::9')); assert.notEqual(agruparIp('2001:db8:1:2::1'), agruparIp('2001:db8:1:3::1'));
  assert.equal(agruparIp('::ffff:1.2.3.4'), '1.2.3.4'); assert.equal(agruparIp('1.2.3.4'), '1.2.3.4');
});
