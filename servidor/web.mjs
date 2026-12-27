// Servidor web del sitio: entrega dist/ y atiende /api/. Lo usan producción (produccion.mjs) y el entorno local.
import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { isIPv6 } from 'node:net';
import { manejar } from './api.mjs';
import { obtenerBase } from './db.mjs';

const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.woff2': 'font/woff2' };
const KB = 1024, CUERPO = 64 * KB, CUERPO_PANEL = 6000 * KB, PANEL_A_LA_VEZ = 4;

/** Reglas de public/_headers, el mismo archivo que usa Netlify. */
export async function leerCabeceras(dist) {
  const reglas = [];
  for (const l of (await readFile(join(dist, '_headers'), 'utf8')).split(/\r?\n/)) {
    if (/^\//.test(l)) reglas.push([new RegExp(`^${l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replaceAll('*', '.*')}$`), []]);
    else if (/^\s+\S/.test(l)) { const i = l.indexOf(':'); reglas.at(-1)[1].push([l.slice(0, i).trim().toLowerCase(), l.slice(i + 1).trim()]); }
  }
  return (ruta) => Object.fromEntries(reglas.filter(([re]) => re.test(ruta)).flatMap(([, c]) => c));
}

/** Una conexión IPv6 dispone de un bloque /64 entero: se cuenta como una sola persona. */
export function agruparIp(ip = '') {
  const v4 = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(ip);
  if (v4) return v4[1];
  if (!isIPv6(ip)) return ip;
  const [a, b] = ip.split('%')[0].split('::'), izq = a ? a.split(':') : [], der = b ? b.split(':') : [];
  const todo = b === undefined ? izq : [...izq, ...Array(8 - izq.length - der.length).fill('0'), ...der];
  return `${todo.slice(0, 4).map((x) => parseInt(x, 16).toString(16)).join(':')}::/64`;
}

function crearLimite(max, ms = 60_000) {
  let cuenta = new Map();
  setInterval(() => { cuenta = new Map(); }, ms).unref();
  return (k) => { const n = (cuenta.get(k) ?? 0) + 1; cuenta.set(k, n); return n > max; };
}

// Devuelve null si pasa del máximo. Lo que sobra se descarta sin guardarlo, para poder contestar con el error.
const leerCuerpo = (req, max) => new Promise((bien, mal) => {
  if (Number(req.headers['content-length'] ?? 0) > max) { req.resume(); return bien(null); }
  let t = [], n = 0;
  req.on('data', (x) => { n += x.length; if (n > max) { t = []; bien(null); } else t.push(x); })
    .on('end', () => bien(Buffer.concat(t))).on('error', mal).on('close', () => mal(Object.assign(new Error('cortada'), { code: 'ECONNRESET' })));
});

/**
 * @param sitio  Dirección pública (https://…). Si se indica, se rechaza cualquier otro nombre de host.
 * @param proxy  true si delante hay un proxy propio que añade X-Forwarded-For.
 */
export async function crearServidor({ dist, sitio, proxy = false, porMinuto = 90 }) {
  const raiz = resolve(dist), cabeceras = await leerCabeceras(raiz), excede = crearLimite(porMinuto);
  const publico = sitio && new URL(sitio), seguro = publico?.protocol === 'https:';
  let panel = 0, salud = { vista: 0 };

  const responder = (res, estado, texto, cab = {}) => { res.writeHead(estado, { 'content-type': 'text/plain; charset=utf-8', 'x-content-type-options': 'nosniff', 'cache-control': 'no-store', ...cab }); res.end(texto); };
  const error = (res, estado, texto, cab) => responder(res, estado, JSON.stringify({ error: texto }), { 'content-type': 'application/json; charset=utf-8', ...cab });

  async function api(req, res, url, ip) {
    if (excede(ip)) { req.resume(); return error(res, 429, 'Demasiadas solicitudes. Espera un minuto.', { 'retry-after': '60' }); }
    const conCuerpo = !['GET', 'HEAD'].includes(req.method);
    // Solo el panel sube archivos. El resto del mundo no necesita más de 64 KB.
    const grande = conCuerpo && url.pathname.startsWith('/api/panel/') && /(?:^|;\s*)unsa_sesion=/.test(req.headers.cookie ?? '');
    if (grande && panel >= PANEL_A_LA_VEZ) { req.resume(); return error(res, 503, 'Hay varias subidas en curso. Intenta en unos segundos.', { 'retry-after': '5' }); }
    if (grande) panel++;
    try {
      const cuerpo = conCuerpo ? await leerCuerpo(req, grande ? CUERPO_PANEL : CUERPO) : undefined;
      if (cuerpo === null) { error(res, 413, 'El envío es demasiado grande.', { connection: 'close' }); return void setTimeout(() => req.destroy(), 3000).unref(); }
      const r = await manejar(new Request(url, { method: req.method, headers: Object.entries(req.headers).filter(([, v]) => typeof v === 'string'), body: cuerpo }), { ip });
      const datos = Buffer.from(await r.arrayBuffer());
      res.writeHead(r.status, { ...(seguro && HSTS), ...Object.fromEntries(r.headers), 'content-length': datos.length });
      res.end(req.method === 'HEAD' ? undefined : datos);
    } finally { if (grande) panel--; }
  }

  async function archivo(req, res, url) {
    if (!['GET', 'HEAD'].includes(req.method)) { req.resume(); return responder(res, 405, 'Método no permitido', { allow: 'GET, HEAD' }); }
    let ruta;
    try { ruta = decodeURIComponent(url.pathname); } catch { return responder(res, 400, 'Dirección no válida'); }
    const cab = { ...cabeceras(ruta), ...(seguro && HSTS) };
    let f = resolve(join(raiz, ruta));
    // Nunca fuera de dist/, ni archivos ocultos, ni la configuración _headers/_redirects.
    const permitido = !ruta.includes('\0') && (f === raiz || f.startsWith(raiz + sep)) && !/(^|[\\/])([._])[^\\/]*$/.test(ruta) && !/[\\/]\./.test(ruta);
    if (permitido && !extname(f)) {
      if (!ruta.endsWith('/')) {
        if (await stat(join(f, 'index.html')).catch(() => null)) { res.writeHead(301, { ...cab, location: `${url.pathname.replace(/^\/+/, '/')}/${url.search}` }); return res.end(); }
      } else f = join(f, 'index.html');
    }
    const s = permitido && await stat(f).catch(() => null);
    if (!s || !s.isFile()) {
      const b = await readFile(join(raiz, ruta.startsWith('/en/') ? 'en/404/index.html' : '404.html')).catch(() => Buffer.from('404'));
      res.writeHead(404, { ...cab, 'cache-control': 'no-cache', 'content-type': TIPOS['.html'], 'content-length': b.length });
      return res.end(req.method === 'HEAD' ? undefined : b);
    }
    const etag = `W/"${s.size.toString(36)}-${Math.trunc(s.mtimeMs).toString(36)}"`;
    const h = { 'cache-control': 'no-cache', ...cab, 'content-type': TIPOS[extname(f).toLowerCase()] ?? 'application/octet-stream', etag, 'accept-ranges': 'bytes' };
    if (req.headers['if-none-match'] === etag) { res.writeHead(304, h); return res.end(); }
    const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? ''), i = r ? Number(r[1]) : 0, z = Math.min(s.size - 1, r?.[2] ? Number(r[2]) : s.size - 1);
    const parte = r && i <= z;
    res.writeHead(parte ? 206 : 200, { ...h, 'content-length': parte ? z - i + 1 : s.size, ...(parte && { 'content-range': `bytes ${i}-${z}/${s.size}` }) });
    if (req.method === 'HEAD' || !s.size) return res.end();
    createReadStream(f, parte ? { start: i, end: z } : {}).on('error', () => res.destroy()).pipe(res);
  }

  const servidor = createServer({ headersTimeout: 15_000, requestTimeout: 120_000, keepAliveTimeout: 65_000, maxHeaderSize: 16 * KB }, async (req, res) => {
    try {
      const host = req.headers.host ?? '', interno = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
      if (!host || (publico && host !== publico.host && !interno)) { req.resume(); return responder(res, 421, 'Este servidor no atiende esa dirección.'); }
      let url;
      try { url = new URL(req.url.replace(/^\/{2,}/, '/'), `${seguro ? 'https' : 'http'}://${host}`); } catch { req.resume(); return responder(res, 400, 'Dirección no válida'); }
      if (url.pathname === '/api/salud') {
        if (Date.now() - salud.vista > 3000) salud = { vista: Date.now(), bien: obtenerBase().then(({ q }) => q('SELECT 1 AS x')).then(() => true, () => false) };
        const bien = await salud.bien;
        return responder(res, bien ? 200 : 503, bien ? 'bien' : 'sin base de datos');
      }
      // El último valor lo escribe nuestro proxy; los anteriores los puede inventar cualquiera.
      const ip = agruparIp((proxy && req.headers['x-forwarded-for']?.split(',').at(-1).trim()) || req.socket.remoteAddress);
      await (url.pathname.startsWith('/api/') ? api(req, res, url, ip) : archivo(req, res, url));
    } catch (e) {
      if (e.code !== 'ECONNRESET') console.error(e);
      if (!res.headersSent) responder(res, 500, 'Algo falló'); else res.destroy();
    }
  });
  servidor.maxConnections = 1000;
  return servidor;
}
const HSTS = { 'strict-transport-security': 'max-age=31536000' };
