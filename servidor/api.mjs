import { randomBytes, randomInt } from 'node:crypto';
import { obtenerBase } from './db.mjs';
import { HORAS_SESION, comprobarHash, crearHash, crearSesion, leerSesion } from './seguridad.mjs';

const COOKIE = 'unsa_sesion';
const MAX_ARCHIVO = 4 * 1024 * 1024; // Netlify admite 6 MB por petición y el archivo viaja en base64.
const ESTADOS = ['pendiente', 'confirmada', 'rechazada', 'devuelta'];
const MOTIVOS = ['consulta', 'alianza', 'voluntariado', 'pasantia', 'donacion'];

class Fallo extends Error {
  constructor(estado, es, en = es, campo) { super(es); this.estado = estado; this.en = en; this.campo = campo; }
}
const CAB = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex', 'x-content-type-options': 'nosniff' };
const json = (datos, estado = 200, cab = {}) =>
  new Response(JSON.stringify(datos), { status: estado, headers: { 'content-type': 'application/json; charset=utf-8', ...CAB, ...cab } });

// ---------- validación ----------
const txt = (v, campo, { min = 0, max = 200 } = {}) => {
  const s = typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f]/g, '').trim() : '';
  if (s.length < min) throw new Fallo(422, 'Completa este campo.', 'Fill in this field.', campo);
  if (s.length > max) throw new Fallo(422, `Usa máximo ${max} caracteres.`, `Use ${max} characters at most.`, campo);
  return s;
};
const correo = (v) => {
  const s = txt(v, 'correo', { min: 1, max: 160 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new Fallo(422, 'El correo no parece válido.', 'This email does not look valid.', 'correo');
  return s;
};
const dinero = (v, campo, min, max) => {
  const s = String(v ?? '').trim();
  const n = Number(s);
  if (!/^\d+(\.\d{1,2})?$/.test(s) || n < min || n > max) throw new Fallo(422, `Escribe un monto entre $${min} y $${max}.`, `Enter an amount between $${min} and $${max}.`, campo);
  return n;
};
const ent = (v, campo, min = 1, max = 2147483647) => {
  const n = typeof v === 'string' && v.trim() ? Number(v) : v;
  if (!Number.isInteger(n) || n < min || n > max) throw new Fallo(422, 'Revisa este número.', 'Check this number.', campo);
  return n;
};
const fecha = (v, campo) => {
  const d = new Date(`${v}T00:00:00Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(v)) || Number.isNaN(+d) || d.toISOString().slice(0, 10) !== v) throw new Fallo(422, 'Elige una fecha válida.', 'Choose a valid date.', campo);
  return v;
};
const clave = (v) => {
  if (typeof v !== 'string' || v.length < 12 || v.length > 200) throw new Fallo(422, 'La clave necesita al menos 12 caracteres.', undefined, 'clave');
  return v;
};

async function cuerpo(req, max = 20000) {
  if (!(req.headers.get('content-type') ?? '').startsWith('application/json')) throw new Fallo(415, 'Formato no admitido.', 'Unsupported format.');
  const t = await req.text();
  if (t.length > max) throw new Fallo(413, 'El envío es demasiado grande.', 'The request is too large.');
  try { const d = JSON.parse(t); if (d && typeof d === 'object' && !Array.isArray(d)) return d; } catch { /* abajo */ }
  throw new Fallo(400, 'No pudimos leer los datos enviados.', 'We could not read the data.');
}
function mismoOrigen(req) {
  const o = req.headers.get('origin');
  let host; try { host = o && new URL(o).host; } catch { host = '?'; }
  if (host && host !== (req.headers.get('host') ?? new URL(req.url).host)) throw new Fallo(403, 'Origen no permitido.', 'Origin not allowed.');
}
async function limitar(q, llave, max, minutos) {
  await q("DELETE FROM intentos WHERE creado < now() - interval '1 day'");
  const [{ n }] = await q('SELECT count(*)::int AS n FROM intentos WHERE clave=$1 AND creado > now() - make_interval(mins => $2)', [llave, minutos]);
  if (n >= max) throw new Fallo(429, 'Demasiados intentos. Espera unos minutos y vuelve a probar.', 'Too many attempts. Wait a few minutes and try again.');
  await q('INSERT INTO intentos (clave) VALUES ($1)', [llave]);
}

// ---------- archivos ----------
// El tipo se decide por el contenido, nunca por el nombre ni por lo que declare el navegador.
function tipoReal(b) {
  if (b.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return 'image/jpeg';
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (b.subarray(0, 4).toString('latin1') === 'RIFF' && b.subarray(8, 12).toString('latin1') === 'WEBP') return 'image/webp';
  return null;
}
async function guardarArchivo(q, a, permitidos) {
  const b = Buffer.from(typeof a?.datos === 'string' ? a.datos : '', 'base64');
  const tipo = tipoReal(b);
  if (!tipo || !permitidos.test(tipo)) throw new Fallo(422, permitidos.test('application/pdf') ? 'Sube un PDF o una imagen JPG, PNG o WebP.' : 'Sube una imagen JPG, PNG o WebP.', undefined, 'archivo');
  if (b.length > MAX_ARCHIVO) throw new Fallo(413, 'El archivo pesa más de 4 MB. Redúcelo y vuelve a subirlo.', undefined, 'archivo');
  const [r] = await q('INSERT INTO archivos (nombre, tipo, tamano, datos) VALUES ($1,$2,$3,$4) RETURNING id', [txt(a.nombre, 'archivo', { min: 1, max: 160 }), tipo, b.length, b]);
  return r.id;
}
async function servirArchivo(q, id, u) {
  const [a] = await q(`SELECT nombre, tipo, datos,
    (EXISTS (SELECT 1 FROM documentos WHERE archivo_id=a.id AND publico) OR EXISTS (SELECT 1 FROM noticias WHERE archivo_id=a.id AND publico)
     OR EXISTS (SELECT 1 FROM fotos WHERE archivo_id=a.id AND publico)) AS publico FROM archivos a WHERE id=$1`, [id]);
  if (!a || (!a.publico && !u)) throw new Fallo(404, 'No encontramos ese archivo.', 'File not found.');
  return new Response(a.datos, { headers: { ...CAB, 'content-type': a.tipo, 'content-disposition': `inline; filename*=UTF-8''${encodeURIComponent(a.nombre)}`, 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'" } });
}

// ---------- ajustes y pagos ----------
const BANCO = ['banco', 'tipo_cuenta', 'numero_cuenta', 'titular', 'ruc', 'swift'];
async function ajustes(q) {
  const a = Object.fromEntries((await q('SELECT clave, valor FROM ajustes')).map((x) => [x.clave, x.valor]));
  const banco = Object.fromEntries(BANCO.map((k) => [k, a[k] ?? '']));
  const completo = BANCO.slice(0, 5).every((k) => banco[k]);
  // Solo la transferencia mueve dinero real, y exige datos bancarios completos.
  const real = a.modo === 'transferencia' && completo;
  return { modo: real ? 'transferencia' : 'prueba', banco, completo };
}
const ALFABETO = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const codigo = () => 'UNSA-' + Array.from({ length: 7 }, () => ALFABETO[randomInt(ALFABETO.length)]).join('');
const COL_DON = `d.id, d.codigo, d.monto::float8 AS monto, d.nombre, d.correo, d.pais, d.mensaje, d.anonima, d.metodo, d.estado, d.prueba, d.nota, d.creado, t.titulo_es, t.titulo_en`;
const DON = 'FROM donaciones d JOIN destinos t ON t.id=d.destino_id';

// ---------- sesión ----------
const galleta = (req, valor, seg) => `${COOKIE}=${valor}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${seg}${new URL(req.url).protocol === 'https:' ? '; Secure' : ''}`;
async function usuario(req, q) {
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`).exec(req.headers.get('cookie') ?? '');
  const s = m && leerSesion(m[1]);
  if (!s) return null;
  const [u] = await q('SELECT id, correo, nombre, rol, version FROM usuarios WHERE id=$1', [s.id]);
  return u && u.version === s.v ? u : null;
}
async function primeraCuenta(q) {
  const { ADMIN_CORREO: c, ADMIN_CLAVE: k } = process.env;
  if (!c || !k || k.length < 12) return;
  const [{ n }] = await q('SELECT count(*)::int AS n FROM usuarios');
  if (!n) await q("INSERT INTO usuarios (correo, nombre, rol, hash) VALUES ($1,'Administración','propietario',$2) ON CONFLICT DO NOTHING", [c.toLowerCase(), await crearHash(k)]);
}
const auditar = (q, u, accion, detalle = '') => q('INSERT INTO auditoria (usuario, accion, detalle) VALUES ($1,$2,$3)', [u.correo, accion, String(detalle).slice(0, 300)]);

// ---------- contenido editable ----------
const bi = (d, c, max, min = 0) => ({ [`${c}_es`]: txt(d[`${c}_es`], `${c}_es`, { min, max }), [`${c}_en`]: txt(d[`${c}_en`], `${c}_en`, { max }) });
const num = (v, c, a, b) => (v === '' || v == null ? null : ent(v, c, a, b));
const TIPOS = {
  destinos: { leer: (d) => ({ ...bi(d, 'titulo', 120, 1), ...bi(d, 'texto', 400), orden: num(d.orden, 'orden', 0, 9999) ?? 100, meta: d.meta === '' || d.meta == null ? null : dinero(d.meta, 'meta', 1, 10000000), activo: d.activo === true }), col: 'id, orden, titulo_es, titulo_en, texto_es, texto_en, meta::float8 AS meta, activo', orden: 'orden, id' },
  documentos: {
    archivo: /^(application\/pdf|image\/.+)$/, orden: 'orden, id', col: 'id, orden, categoria, titulo_es, titulo_en, detalle_es, detalle_en, anio, archivo_id, publico',
    leer: (d) => {
      if (!['legal', 'gobierno', 'informes', 'finanzas', 'proyectos'].includes(d.categoria)) throw new Fallo(422, 'Elige una categoría.', undefined, 'categoria');
      return { ...bi(d, 'titulo', 160, 1), ...bi(d, 'detalle', 400), categoria: d.categoria, anio: num(d.anio, 'anio', 1990, 2100), orden: num(d.orden, 'orden', 0, 9999) ?? 100, publico: d.publico === true };
    },
  },
  noticias: { archivo: /^image\//, orden: 'fecha DESC, id DESC', col: "id, to_char(fecha,'YYYY-MM-DD') AS fecha, titulo_es, titulo_en, texto_es, texto_en, archivo_id, publico", leer: (d) => ({ ...bi(d, 'titulo', 160, 1), ...bi(d, 'texto', 8000), texto_es: txt(d.texto_es, 'texto_es', { min: 1, max: 8000 }), fecha: fecha(d.fecha, 'fecha'), publico: d.publico === true }) },
  fotos: { archivo: /^image\//, exige: true, orden: 'orden, id', col: 'id, orden, pie_es, pie_en, archivo_id, publico', leer: (d) => ({ ...bi(d, 'pie', 200, 1), orden: num(d.orden, 'orden', 0, 9999) ?? 100, publico: d.publico === true }) },
};
async function guardar(q, tipo, id, d) {
  const t = TIPOS[tipo], v = t.leer(d);
  const [antes] = id ? await q(`SELECT * FROM ${tipo} WHERE id=$1`, [id]) : [];
  if (id && !antes) throw new Fallo(404, 'Ese registro ya no existe.');
  if (t.archivo) {
    if (d.archivo) v.archivo_id = await guardarArchivo(q, d.archivo, t.archivo);
    else if (d.quitar_archivo === true && !t.exige) v.archivo_id = null;
    if (t.exige && !v.archivo_id && !antes) throw new Fallo(422, 'Elige una imagen.', undefined, 'archivo');
  }
  const k = Object.keys(v), p = Object.values(v); // las columnas salen de `leer`, nunca del cliente
  const [r] = id
    ? await q(`UPDATE ${tipo} SET ${k.map((c, i) => `${c}=$${i + 1}`).join(', ')} WHERE id=$${k.length + 1} RETURNING id`, [...p, id])
    : await q(`INSERT INTO ${tipo} (${k.join(', ')}) VALUES (${k.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`, p);
  if (antes?.archivo_id && 'archivo_id' in v) await q('DELETE FROM archivos WHERE id=$1', [antes.archivo_id]);
  return r.id;
}

// ---------- rutas públicas ----------
async function publico(req, ruta, q, tx, ip) {
  const m = req.method;
  if (m === 'GET' && ruta === 'salud') { await q('SELECT 1 AS x'); return json({ ok: true }); }
  if (m === 'GET' && ruta === 'donar') {
    const a = await ajustes(q);
    return json({ modo: a.modo, destinos: await q(`SELECT id, titulo_es, titulo_en, texto_es, texto_en, meta::float8 AS meta,
      (SELECT COALESCE(SUM(monto),0)::float8 FROM donaciones d WHERE d.destino_id=t.id AND d.estado='confirmada' AND NOT d.prueba) AS recaudado FROM destinos t WHERE activo ORDER BY orden, id`) });
  }
  if (m === 'POST' && ruta === 'donaciones') {
    const d = await cuerpo(req);
    if (d.sitio_web) return json({ ok: true }); // trampa para robots
    const v = { monto: dinero(d.monto, 'monto', 1, 10000), nombre: txt(d.nombre, 'nombre', { min: 2, max: 120 }), correo: correo(d.correo), pais: txt(d.pais, 'pais', { max: 80 }), mensaje: txt(d.mensaje, 'mensaje', { max: 500 }) };
    if (d.acepta !== true) throw new Fallo(422, 'Acepta el uso de tus datos para continuar.', 'Accept the use of your data to continue.', 'acepta');
    const destino = ent(d.destino, 'destino');
    const [t] = await q('SELECT id FROM destinos WHERE id=$1 AND activo', [destino]);
    if (!t) throw new Fallo(422, 'Elige un destino.', 'Choose where your gift goes.', 'destino');
    await limitar(q, `don:${ip}`, 10, 60);
    const { modo } = await ajustes(q);
    const llave = randomBytes(24).toString('base64url');
    await q(`INSERT INTO donaciones (codigo, llave, destino_id, monto, nombre, correo, pais, mensaje, anonima, idioma, metodo, prueba) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)`,
      [codigo(), llave, destino, v.monto, v.nombre, v.correo, v.pais, v.mensaje, d.anonima === true, d.idioma === 'en' ? 'en' : 'es', modo, modo === 'prueba']);
    return json({ llave }, 201);
  }
  let r = /^donaciones\/([\w-]{32})(\/simular)?$/.exec(ruta);
  if (r && m === (r[2] ? 'POST' : 'GET')) {
    if (r[2]) {
      const d = await cuerpo(req);
      const x = await q("UPDATE donaciones SET estado=$1, actualizado=now() WHERE llave=$2 AND prueba AND metodo='prueba' AND estado='pendiente' RETURNING id", [d.aprobar === true ? 'confirmada' : 'rechazada', r[1]]);
      if (!x.length) throw new Fallo(409, 'Esta donación ya fue procesada.', 'This donation was already processed.');
      return json({ ok: true });
    }
    const [x] = await q(`SELECT ${COL_DON} ${DON} WHERE d.llave=$1`, [r[1]]);
    if (!x) throw new Fallo(404, 'No encontramos esa donación.', 'Donation not found.');
    const { banco } = await ajustes(q);
    const { id: _, nota: __, correo: ___, ...visible } = x;
    return json({ ...visible, banco: x.metodo === 'transferencia' && x.estado === 'pendiente' ? banco : null });
  }
  if (m === 'GET' && ruta === 'transparencia') {
    const [total] = await q("SELECT COALESCE(SUM(monto),0)::float8 AS monto, count(*)::int AS n FROM donaciones WHERE estado='confirmada' AND NOT prueba");
    return json({ total, documentos: await q(`SELECT ${TIPOS.documentos.col} FROM documentos WHERE publico ORDER BY orden, id`) });
  }
  if (m === 'GET' && ruta === 'noticias') return json(await q(`SELECT ${TIPOS.noticias.col} FROM noticias WHERE publico ORDER BY fecha DESC, id DESC LIMIT 60`));
  if (m === 'GET' && ruta === 'fotos') return json(await q(`SELECT ${TIPOS.fotos.col} FROM fotos WHERE publico ORDER BY orden, id`));
  r = /^archivos\/(\d{1,9})$/.exec(ruta);
  if (r && m === 'GET') return servirArchivo(q, Number(r[1]), await usuario(req, q));
  if (m === 'POST' && ruta === 'mensajes') {
    const d = await cuerpo(req);
    if (d.sitio_web) return json({ ok: true });
    const v = [MOTIVOS.includes(d.motivo) ? d.motivo : 'consulta', txt(d.nombre, 'nombre', { min: 2, max: 120 }), correo(d.correo), txt(d.texto, 'texto', { min: 5, max: 3000 })];
    await limitar(q, `msj:${ip}`, 5, 60);
    await q('INSERT INTO mensajes (motivo, nombre, correo, texto) VALUES ($1,$2,$3,$4)', v);
    return json({ ok: true }, 201);
  }
  if (m === 'POST' && ruta === 'entrar') {
    const d = await cuerpo(req), c = correo(d.correo);
    await limitar(q, `ent:${ip}`, 15, 15); await limitar(q, `ent:${c}`, 8, 15);
    await primeraCuenta(q);
    const [u] = await q('SELECT id, hash, version FROM usuarios WHERE correo=$1', [c]);
    const bien = await comprobarHash(String(d.clave ?? '').slice(0, 200), u?.hash ?? 's1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA');
    if (!u || !bien) throw new Fallo(401, 'El correo o la clave no coinciden.');
    await q('DELETE FROM intentos WHERE clave=$1', [`ent:${c}`]);
    return json({ ok: true }, 200, { 'set-cookie': galleta(req, crearSesion(u), HORAS_SESION * 3600) });
  }
  if (m === 'POST' && ruta === 'salir') return json({ ok: true }, 200, { 'set-cookie': galleta(req, '', 0) });
  return null;
}

// ---------- rutas del panel ----------
async function panel(req, ruta, q, tx, u) {
  const m = req.method, soloDueno = () => { if (u.rol !== 'propietario') throw new Fallo(403, 'Solo una cuenta propietaria puede hacer esto.'); };
  if (ruta === 'resumen' && m === 'GET') {
    const [r] = await q(`SELECT (SELECT COALESCE(SUM(monto),0)::float8 FROM donaciones WHERE estado='confirmada' AND NOT prueba) AS recaudado,
      (SELECT count(*)::int FROM donaciones WHERE estado='pendiente' AND NOT prueba) AS por_confirmar, (SELECT count(*)::int FROM donaciones WHERE prueba) AS pruebas,
      (SELECT count(*)::int FROM mensajes WHERE NOT atendido) AS mensajes, (SELECT count(*)::int FROM documentos WHERE archivo_id IS NULL) AS sin_archivo`);
    return json({ ...r, usuario: { nombre: u.nombre, correo: u.correo, rol: u.rol }, modo: (await ajustes(q)).modo });
  }
  if (ruta === 'donaciones' && m === 'GET') return json(await q(`SELECT ${COL_DON} ${DON} ORDER BY d.id DESC LIMIT 1000`));
  let r = /^donaciones\/(\d{1,9})$/.exec(ruta);
  if (r && m === 'PUT') {
    soloDueno();
    const d = await cuerpo(req);
    if (!ESTADOS.includes(d.estado)) throw new Fallo(422, 'Elige un estado.', undefined, 'estado');
    const [x] = await q('UPDATE donaciones SET estado=$1, nota=$2, actualizado=now() WHERE id=$3 RETURNING codigo', [d.estado, txt(d.nota, 'nota', { max: 500 }), Number(r[1])]);
    if (!x) throw new Fallo(404, 'Esa donación ya no existe.');
    await auditar(q, u, 'Donación actualizada', `${x.codigo}: ${d.estado}`);
    return json({ ok: true });
  }
  r = /^(destinos|documentos|noticias|fotos)(?:\/(\d{1,9}))?$/.exec(ruta);
  if (r) {
    const [, tipo, idTxt] = r, id = idTxt && Number(idTxt), t = TIPOS[tipo];
    if (m === 'GET' && !id) return json(await q(`SELECT ${t.col} FROM ${tipo} ORDER BY ${t.orden}`));
    if ((m === 'POST' && !id) || (m === 'PUT' && id)) {
      if (tipo === 'destinos') soloDueno();
      const d = await cuerpo(req, 5_800_000);
      const nuevo = await tx(async (s) => { const n = await guardar(s, tipo, id, d); await auditar(s, u, id ? 'Edición' : 'Creación', `${tipo} ${n}`); return n; });
      return json({ id: nuevo }, id ? 200 : 201);
    }
    if (m === 'DELETE' && id) {
      if (tipo === 'destinos') soloDueno();
      await tx(async (s) => {
        if (tipo === 'destinos' && (await s('SELECT 1 AS x FROM donaciones WHERE destino_id=$1 LIMIT 1', [id])).length) throw new Fallo(409, 'Este destino ya tiene donaciones. Desactívalo en lugar de borrarlo.');
        const [x] = await s(`DELETE FROM ${tipo} WHERE id=$1 RETURNING *`, [id]);
        if (!x) throw new Fallo(404, 'Ese registro ya no existe.');
        if (x.archivo_id) await s('DELETE FROM archivos WHERE id=$1', [x.archivo_id]);
        await auditar(s, u, 'Eliminación', `${tipo} ${id}: ${x.titulo_es ?? x.pie_es}`);
      });
      return json({ ok: true });
    }
  }
  if (ruta === 'mensajes' && m === 'GET') return json(await q('SELECT * FROM mensajes ORDER BY atendido, id DESC LIMIT 500'));
  r = /^mensajes\/(\d{1,9})$/.exec(ruta);
  if (r && m === 'PUT') { const d = await cuerpo(req); await q('UPDATE mensajes SET atendido=$1 WHERE id=$2', [d.atendido === true, Number(r[1])]); return json({ ok: true }); }
  if (ruta === 'mi-clave' && m === 'PUT') {
    const d = await cuerpo(req), nueva = clave(d.clave);
    await limitar(q, `clave:${u.id}`, 8, 15);
    const [x] = await q('SELECT hash FROM usuarios WHERE id=$1', [u.id]);
    if (!(await comprobarHash(String(d.actual ?? '').slice(0, 200), x.hash))) throw new Fallo(422, 'La clave actual no coincide.', undefined, 'actual');
    const [n] = await q('UPDATE usuarios SET hash=$1, version=version+1 WHERE id=$2 RETURNING id, version', [await crearHash(nueva), u.id]);
    await auditar(q, u, 'Cambio de clave');
    return json({ ok: true }, 200, { 'set-cookie': galleta(req, crearSesion(n), HORAS_SESION * 3600) });
  }
  if (ruta === 'ajustes') {
    soloDueno();
    if (m === 'GET') return json({ ...(await ajustes(q)), usuarios: await q('SELECT id, correo, nombre, rol FROM usuarios ORDER BY id'), auditoria: await q('SELECT usuario, accion, detalle, creado FROM auditoria ORDER BY id DESC LIMIT 40') });
    if (m === 'PUT') {
      const d = await cuerpo(req), v = Object.fromEntries(BANCO.map((k) => [k, txt(d[k], k, { max: 120 })]));
      v.modo = d.modo === 'transferencia' ? 'transferencia' : 'prueba';
      if (v.modo === 'transferencia') for (const k of BANCO.slice(0, 5)) if (!v[k]) throw new Fallo(422, 'Hace falta para recibir transferencias.', undefined, k);
      await tx(async (s) => { for (const [k, x] of Object.entries(v)) await s('INSERT INTO ajustes VALUES ($1,$2) ON CONFLICT (clave) DO UPDATE SET valor=$2', [k, x]); await auditar(s, u, 'Ajustes de donaciones', `modo: ${v.modo}`); });
      return json({ ok: true });
    }
  }
  if (ruta === 'usuarios' && m === 'POST') {
    soloDueno();
    const d = await cuerpo(req), c = correo(d.correo);
    const x = await q('INSERT INTO usuarios (correo, nombre, rol, hash) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING RETURNING id', [c, txt(d.nombre, 'nombre', { min: 2, max: 80 }), d.rol === 'propietario' ? 'propietario' : 'editor', await crearHash(clave(d.clave))]);
    if (!x.length) throw new Fallo(409, 'Ya existe una cuenta con ese correo.', undefined, 'correo');
    await auditar(q, u, 'Cuenta creada', c);
    return json({ ok: true }, 201);
  }
  r = /^usuarios\/(\d{1,9})$/.exec(ruta);
  if (r && m === 'DELETE') {
    soloDueno();
    if (Number(r[1]) === u.id) throw new Fallo(409, 'No puedes borrar tu propia cuenta.');
    const [x] = await q('DELETE FROM usuarios WHERE id=$1 RETURNING correo', [Number(r[1])]);
    if (x) await auditar(q, u, 'Cuenta eliminada', x.correo);
    return json({ ok: true });
  }
  return null;
}

export async function manejar(req, { ip = '' } = {}) {
  const ingles = req.headers.get('x-idioma') === 'en';
  try {
    if (!['GET', 'HEAD'].includes(req.method)) mismoOrigen(req);
    const ruta = new URL(req.url).pathname.replace(/^\/api\//, '').replace(/\/$/, '');
    const { q, tx } = await obtenerBase();
    let r;
    if (ruta.startsWith('panel/')) {
      const u = await usuario(req, q);
      if (!u) throw new Fallo(401, 'Tu sesión terminó. Vuelve a entrar.');
      r = await panel(req, ruta.slice(6), q, tx, u);
    } else r = await publico(req, ruta, q, tx, ip);
    if (!r) throw new Fallo(404, 'No encontramos esa dirección.', 'Not found.');
    return r;
  } catch (e) {
    if (e instanceof Fallo) return json({ error: ingles ? e.en : e.message, campo: e.campo }, e.estado);
    console.error(e);
    return json({ error: ingles ? 'Something failed on our side. Try again in a few minutes.' : 'Algo falló de nuestro lado. Intenta de nuevo en unos minutos.' }, 500);
  }
}
