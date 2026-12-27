import test, { before } from 'node:test';
import assert from 'node:assert/strict';
import { usarBase } from '../servidor/db.mjs';
import { crearBaseLocal } from '../servidor/base-local.mjs';
import { manejar } from '../servidor/api.mjs';
import { expedientes } from '../src/datos/expedientes.mjs';

process.env.SESSION_SECRET = 'x'.repeat(40);
process.env.ADMIN_CORREO = 'dueno@ejemplo.test';
process.env.ADMIN_CLAVE = 'clave-de-prueba-123';
let base, dueno, n = 0;
const llamar = async (metodo, ruta, datos, { galleta, cab = {}, ip = `ip${n++}` } = {}) => {
  const r = await manejar(new Request(`http://localhost/api/${ruta}`, { method: metodo, headers: { ...(datos ? { 'content-type': 'application/json' } : {}), ...(galleta ? { cookie: galleta } : {}), ...cab }, body: datos && JSON.stringify(datos) }), { ip });
  const es = (r.headers.get('content-type') ?? '').includes('json');
  return { estado: r.status, d: es ? await r.json() : Buffer.from(await r.arrayBuffer()), cab: r.headers };
};
const entrar = async (correo, clave) => (await llamar('POST', 'entrar', { correo, clave })).cab.get('set-cookie')?.split(';')[0];
const don = { monto: '25', destino: 1, nombre: 'Ana Prueba', correo: 'ana@ejemplo.test', acepta: true };
const pdf = { nombre: 'acuerdo.pdf', datos: Buffer.from('%PDF-1.4 prueba').toString('base64') };

before(async () => { base = await crearBaseLocal(); usarBase(base); dueno = await entrar('dueno@ejemplo.test', 'clave-de-prueba-123'); assert.ok(dueno); });

test('una donación de prueba se aprueba una sola vez y no suma al total', async () => {
  const { estado, d } = await llamar('POST', 'donaciones', don);
  assert.equal(estado, 201);
  assert.equal((await llamar('POST', `donaciones/${d.llave}/simular`, { aprobar: true })).estado, 200);
  assert.equal((await llamar('POST', `donaciones/${d.llave}/simular`, { aprobar: false })).estado, 409);
  const v = (await llamar('GET', `donaciones/${d.llave}`)).d;
  assert.equal(v.estado, 'confirmada'); assert.equal(v.prueba, true); assert.equal(v.correo, undefined); assert.equal(v.nota, undefined);
  assert.equal((await llamar('GET', 'transparencia')).d.total.monto, 0);
});
test('rechaza montos y datos inválidos', async () => {
  for (const monto of ['0', '-5', '1e3', '10.999', '99999', '', 'NaN']) assert.equal((await llamar('POST', 'donaciones', { ...don, monto })).d.campo, 'monto', monto);
  assert.equal((await llamar('POST', 'donaciones', { ...don, acepta: false })).d.campo, 'acepta');
  assert.equal((await llamar('POST', 'donaciones', { ...don, destino: 999 })).d.campo, 'destino');
  assert.match((await llamar('POST', 'donaciones', { ...don, correo: 'x' }, { cab: { 'x-idioma': 'en' } })).d.error, /email/);
});
test('el panel exige sesión y mismo origen', async () => {
  assert.equal((await llamar('GET', 'panel/donaciones')).estado, 401);
  assert.equal((await llamar('GET', 'panel/donaciones', null, { galleta: 'unsa_sesion=a.b' })).estado, 401);
  assert.equal((await llamar('POST', 'donaciones', don, { cab: { origin: 'https://otro.test' } })).estado, 403);
});
test('las transferencias solo se activan con datos completos, suman al confirmarse y no se pueden simular', async () => {
  const banco = { modo: 'transferencia', banco: 'Banco', tipo_cuenta: 'Ahorros', numero_cuenta: '000', titular: 'UNSA', ruc: '' };
  assert.equal((await llamar('PUT', 'panel/ajustes', banco, { galleta: dueno })).d.campo, 'ruc');
  assert.equal((await llamar('PUT', 'panel/ajustes', { ...banco, ruc: '000' }, { galleta: dueno })).estado, 200);
  const { llave } = (await llamar('POST', 'donaciones', { ...don, monto: '40.50' })).d;
  const v = (await llamar('GET', `donaciones/${llave}`)).d;
  assert.equal(v.banco.banco, 'Banco'); assert.equal(v.prueba, false);
  assert.equal((await llamar('POST', `donaciones/${llave}/simular`, { aprobar: true })).estado, 409);
  const fila = (await llamar('GET', 'panel/donaciones', null, { galleta: dueno })).d.find((x) => x.codigo === v.codigo);
  assert.equal((await llamar('PUT', `panel/donaciones/${fila.id}`, { estado: 'confirmada' }, { galleta: dueno })).estado, 200);
  assert.equal((await llamar('GET', 'transparencia')).d.total.monto, 40.5);
  assert.equal((await llamar('PUT', 'panel/ajustes', { ...banco, modo: 'prueba' }, { galleta: dueno })).estado, 200);
});
test('un documento privado no se descarga sin sesión y uno público sí', async () => {
  const doc = { categoria: 'legal', titulo_es: 'Privado', publico: false, archivo: pdf };
  const { id } = (await llamar('POST', 'panel/documentos', doc, { galleta: dueno })).d;
  const buscar = async () => (await llamar('GET', 'panel/documentos', null, { galleta: dueno })).d.find((x) => x.id === id);
  const a = (await buscar()).archivo_id;
  assert.equal((await llamar('GET', `archivos/${a}`)).estado, 404);
  assert.equal((await llamar('GET', `archivos/${a}`, null, { galleta: dueno })).estado, 200);
  await llamar('PUT', `panel/documentos/${id}`, { ...doc, archivo: undefined, publico: true }, { galleta: dueno });
  const r = await llamar('GET', `archivos/${a}`);
  assert.equal(r.cab.get('content-type'), 'application/pdf'); assert.equal(r.d.toString(), '%PDF-1.4 prueba');
  await llamar('PUT', `panel/documentos/${id}`, { ...doc, publico: true }, { galleta: dueno });
  assert.equal((await llamar('GET', `archivos/${a}`)).estado, 404, 'el archivo reemplazado se borra');
  assert.equal((await llamar('DELETE', `panel/documentos/${id}`, null, { galleta: dueno })).estado, 200);
});
test('solo acepta archivos cuyo contenido es PDF o imagen', async () => {
  const malo = { nombre: 'x.pdf', datos: Buffer.from('<script>1</script>').toString('base64') };
  assert.equal((await llamar('POST', 'panel/documentos', { categoria: 'legal', titulo_es: 'X', archivo: malo }, { galleta: dueno })).d.campo, 'archivo');
  assert.equal((await llamar('POST', 'panel/fotos', { pie_es: 'X', archivo: pdf }, { galleta: dueno })).d.campo, 'archivo');
});
test('un editor publica contenido pero no toca dinero, cuentas ni destinos', async () => {
  await llamar('POST', 'panel/usuarios', { correo: 'ed@ejemplo.test', nombre: 'Editora', rol: 'editor', clave: 'otra-clave-larga' }, { galleta: dueno });
  const ed = await entrar('ed@ejemplo.test', 'otra-clave-larga');
  assert.equal((await llamar('POST', 'panel/noticias', { fecha: '2026-12-25', titulo_es: 'Hola', texto_es: 'Texto', publico: true }, { galleta: ed })).estado, 201);
  assert.equal((await llamar('GET', 'noticias')).d.length, 1);
  for (const [m, r, d] of [['PUT', 'donaciones/1', { estado: 'confirmada' }], ['GET', 'ajustes'], ['PUT', 'ajustes', { modo: 'prueba' }], ['POST', 'usuarios', {}], ['POST', 'destinos', {}]]) assert.equal((await llamar(m, `panel/${r}`, d, { galleta: ed })).estado, 403, r);
});
test('no se borra un destino con donaciones y se limitan los intentos de acceso', async () => {
  assert.equal((await llamar('DELETE', 'panel/destinos/1', null, { galleta: dueno })).estado, 409);
  let ult; for (let i = 0; i < 9; i++) ult = await llamar('POST', 'entrar', { correo: 'nadie@ejemplo.test', clave: 'mala' });
  assert.equal(ult.estado, 429);
});
test('cambiar la clave cierra las otras sesiones', async () => {
  const r = await llamar('PUT', 'panel/mi-clave', { actual: 'clave-de-prueba-123', clave: 'clave-nueva-456789' }, { galleta: dueno });
  assert.equal(r.estado, 200);
  assert.equal((await llamar('GET', 'panel/resumen', null, { galleta: dueno })).estado, 401);
  assert.equal((await llamar('GET', 'panel/resumen', null, { galleta: r.cab.get('set-cookie').split(';')[0] })).estado, 200);
});
test('avisa si la base responde o no', async () => {
  assert.equal((await llamar('GET', 'salud')).estado, 200);
  const registro = console.error; console.error = () => {}; usarBase({ q: async () => { throw new Error('sin base'); } });
  try { assert.equal((await llamar('GET', 'salud')).estado, 500); } finally { usarBase(base); console.error = registro; }
});
test('la lista de expedientes sin conexión coincide con la inicial de la base', async () => {
  const nueva = await crearBaseLocal();
  assert.deepEqual(expedientes, await nueva.q('SELECT categoria, titulo_es, titulo_en, detalle_es, detalle_en, archivo_id FROM documentos WHERE publico ORDER BY orden, id'));
  await nueva.cerrar();
});
