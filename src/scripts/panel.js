import { alEnviar, api, dia, h, usd } from './util.js';
const vista = document.getElementById('vista'), nav = document.getElementById('secciones'), ficha = document.getElementById('ficha');
const ESTADOS = { pendiente: 'Pendiente', confirmada: 'Confirmada', rechazada: 'No completada', devuelta: 'Devuelta' };
const CATEGORIAS = { legal: 'Legal', gobierno: 'Directiva', informes: 'Informes', finanzas: 'Finanzas', proyectos: 'Proyectos' };
const MOTIVOS = { consulta: 'Consulta', alianza: 'Alianza', voluntariado: 'Voluntariado', pasantia: 'Pasantía', donacion: 'Donación' };
let yo;
const icono = (k) => document.getElementById(`i-${k}`).content.firstElementChild.cloneNode(true);
const pedir = async (...a) => { try { return await api(`panel/${a[0]}`, a[1], a[2]); } catch (e) { if (e.estado === 401) location.href = '/acceso/'; throw e; } };
const sello = (texto, espera) => h('span', { class: `sello${espera ? ' espera' : ''}` }, texto);
const tabla = (cab, filas, vacio) => (filas.length ? h('div', { class: 'tabla' }, h('table', {}, h('thead', {}, h('tr', {}, cab.map((c) => h('th', {}, c)))), h('tbody', {}, filas.map((f) => h('tr', {}, f.map((c) => h('td', {}, ...[c].flat()))))))) : h('p', {}, vacio));
const titulo = (t, ...extra) => h('div', { class: 'barra' }, h('h1', {}, t), h('div', { class: 'acciones', style: 'margin:0' }, extra));
const leer64 = (a) => new Promise((si, no) => { const r = new FileReader(); r.onload = () => si(r.result.split(',')[1]); r.onerror = () => no(new Error('No pudimos leer el archivo.')); r.readAsDataURL(a); });

// campo: [nombre, etiqueta, tipo, opciones]
function campo([n, et, tipo = 'text', op = {}], v = {}) {
  if (tipo === 'si') return h('label', { class: 'marcar' }, h('input', { type: 'checkbox', name: n, checked: v[n] ?? op.inicial ?? false }), h('span', {}, et));
  const c = tipo === 'largo' ? h('textarea', { name: n, value: v[n] ?? '' }) : tipo === 'lista' ? h('select', { name: n }, Object.entries(op).map(([k, x]) => h('option', { value: k, selected: v[n] === k }, x)))
    : tipo === 'file' ? h('input', { type: 'file', name: n, accept: op.acepta }) : h('input', { type: tipo, name: n, value: v[n] ?? op.inicial ?? '', autocomplete: op.auto ?? 'off' });
  return h('label', { class: 'campo' }, h('span', {}, et), c, op.ayuda && h('small', { class: 'ayuda' }, op.ayuda));
}
async function valores(form, campos) {
  const d = {};
  for (const [n, , tipo] of campos) {
    const c = form.elements[n];
    if (tipo === 'file') { const a = c.files[0]; if (a) { if (a.size > 4 * 1024 * 1024) throw Object.assign(new Error('Pesa más de 4 MB. Redúcelo y vuelve a subirlo.'), { campo: n }); d[n] = { nombre: a.name, datos: await leer64(a) }; } }
    else d[n] = tipo === 'si' ? c.checked : c.value;
  }
  return d;
}
function abrir(tit, campos, v, guardar, borrar) {
  const form = h('form', { novalidate: true }, h('h2', {}, tit), campos.map((c) => campo(c, v)), h('div', { class: 'acciones' }, h('button', {}, 'Guardar'), h('button', { type: 'button', class: 'linea', onclick: () => ficha.close() }, 'Cancelar'),
    borrar && h('button', { type: 'button', class: 'peligro', onclick: async () => { if (!confirm('¿Eliminar definitivamente? No se puede deshacer.')) return; try { await borrar(); ficha.close(); ir(); } catch (e) { form.querySelector('[role=status]').textContent = e.message; } } }, 'Eliminar')), h('p', { role: 'status', class: 'error' }));
  alEnviar(form, async () => { await guardar(await valores(form, campos)); ficha.close(); await ir(); });
  ficha.replaceChildren(form); ficha.showModal();
}
const ARCHIVO = (v, acepta, ayuda) => ['archivo', v?.archivo_id ? 'Reemplazar archivo' : 'Archivo', 'file', { acepta, ayuda }];
const IMG = 'image/jpeg,image/png,image/webp';
const publicado = (x) => sello(x.publico ?? x.activo ? 'Visible' : 'Oculto', !(x.publico ?? x.activo));
const EDITABLES = {
  documentos: { nombre: 'Expedientes', nuevo: 'Agregar expediente', cab: ['Documento', 'Categoría', 'Archivo', 'Estado', ''],
    campos: (v) => [['titulo_es', 'Título'], ['titulo_en', 'Título en inglés'], ['categoria', 'Categoría', 'lista', CATEGORIAS], ['detalle_es', 'Detalle', 'largo'], ['detalle_en', 'Detalle en inglés', 'largo'], ['anio', 'Año', 'number'], ['orden', 'Orden', 'number', { inicial: 100 }], ARCHIVO(v, `application/pdf,${IMG}`, 'PDF o imagen, máximo 4 MB. Tapa cédulas, firmas y cuentas personales antes de publicar.'), v?.archivo_id && ['quitar_archivo', 'Quitar el archivo actual', 'si'], ['publico', 'Mostrar en Transparencia', 'si']],
    fila: (x) => [[x.titulo_es, x.anio && h('small', {}, String(x.anio))].filter(Boolean), CATEGORIAS[x.categoria], x.archivo_id ? h('a', { href: `/api/archivos/${x.archivo_id}`, target: '_blank' }, 'Abrir') : sello('Falta', true), publicado(x)] },
  noticias: { nombre: 'Noticias', nuevo: 'Escribir noticia', cab: ['Noticia', 'Fecha', 'Estado', ''],
    campos: (v) => [['titulo_es', 'Título'], ['titulo_en', 'Título en inglés'], ['fecha', 'Fecha', 'date', { inicial: new Date().toLocaleDateString('en-CA') }], ['texto_es', 'Texto', 'largo'], ['texto_en', 'Texto en inglés', 'largo'], ARCHIVO(v, IMG, 'Foto JPG, PNG o WebP, máximo 4 MB.'), v?.archivo_id && ['quitar_archivo', 'Quitar la foto actual', 'si'], ['publico', 'Publicar', 'si']],
    fila: (x) => [x.titulo_es, dia(x.fecha), publicado(x)] },
  fotos: { nombre: 'Galería', nuevo: 'Subir foto', cab: ['Foto', 'Descripción', 'Estado', ''], nota: 'Las fotos que subes aquí aparecen primero en la galería, antes de las 12 fotos fijas del sitio.',
    campos: (v) => [['pie_es', 'Descripción'], ['pie_en', 'Descripción en inglés'], ['orden', 'Orden', 'number', { inicial: 100 }], ARCHIVO(v, IMG, 'JPG, PNG o WebP, máximo 4 MB. Pide permiso a las personas que aparecen.'), ['publico', 'Mostrar en la galería', 'si', { inicial: true }]],
    fila: (x) => [h('img', { src: `/api/archivos/${x.archivo_id}`, alt: '', style: 'width:110px' }), x.pie_es, publicado(x)] },
  destinos: { nombre: 'Destinos', nuevo: 'Agregar destino', dueno: true, cab: ['Destino', 'Meta', 'Estado', ''],
    campos: () => [['titulo_es', 'Nombre'], ['titulo_en', 'Nombre en inglés'], ['texto_es', 'Descripción', 'largo'], ['texto_en', 'Descripción en inglés', 'largo'], ['meta', 'Meta en dólares (opcional)', 'text'], ['orden', 'Orden', 'number', { inicial: 100 }], ['activo', 'Mostrar en Donar', 'si', { inicial: true }]],
    fila: (x) => [[x.titulo_es, h('small', {}, x.texto_es)], x.meta ? usd(x.meta) : 'Sin meta', publicado(x)] },
};
async function editable(tipo) {
  const e = EDITABLES[tipo], datos = await pedir(tipo);
  const editar = (x) => { const campos = e.campos(x).filter(Boolean); abrir(x ? `Editar: ${x.titulo_es ?? x.pie_es}` : e.nuevo, campos, x, (d) => pedir(x ? `${tipo}/${x.id}` : tipo, x ? 'PUT' : 'POST', d), x && (() => pedir(`${tipo}/${x.id}`, 'DELETE'))); };
  return [titulo(e.nombre, h('button', { onclick: () => editar() }, e.nuevo)), e.nota && h('p', {}, e.nota), tabla(e.cab, datos.map((x) => [...e.fila(x), h('button', { class: 'linea', onclick: () => editar(x) }, 'Editar')]), 'Todavía no hay nada aquí.')];
}
// Una celda que empieza por = + - @ podría ejecutarse como fórmula al abrir el CSV en Excel.
const celda = (v) => { let s = String(v ?? ''); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replaceAll('"', '""')}"`; };
function csv(d) {
  const filas = [['Código', 'Fecha', 'Donante', 'Correo', 'País', 'Destino', 'Monto', 'Estado', 'Tipo', 'Mensaje', 'Nota'], ...d.map((x) => [x.codigo, x.creado.slice(0, 10), x.nombre, x.correo, x.pais, x.titulo_es, x.monto, ESTADOS[x.estado], x.prueba ? 'Prueba' : 'Real', x.mensaje, x.nota])];
  const a = h('a', { href: URL.createObjectURL(new Blob(['\ufeff' + filas.map((f) => f.map(celda).join(',')).join('\r\n')], { type: 'text/csv' })), download: 'donaciones-unsa.csv' }); a.click(); URL.revokeObjectURL(a.href);
}
const VISTAS = {
  resumen: ['Resumen', async () => {
    const r = await pedir('resumen');
    const c = (n, t, s) => h('a', { href: `#${s}` }, h('b', {}, String(n)), t);
    return [titulo(`Hola, ${r.usuario.nombre}`), r.modo === 'prueba' && h('p', { class: 'aviso' }, 'Las donaciones están en modo de prueba. Para recibir transferencias reales completa los datos bancarios en Ajustes.'),
      h('div', { class: 'cifras' }, c(usd(r.recaudado), 'donaciones reales confirmadas', 'donaciones'), c(r.por_confirmar, 'transferencias por verificar', 'donaciones'), c(r.mensajes, 'mensajes sin atender', 'mensajes'), c(r.sin_archivo, 'expedientes sin archivo', 'documentos'), c(r.pruebas, 'donaciones de prueba', 'donaciones'))];
  }],
  donaciones: ['Donaciones', async () => {
    const d = await pedir('donaciones');
    const editar = (x) => abrir(`${x.codigo}: ${usd(x.monto)}`, [['estado', 'Estado', 'lista', ESTADOS], ['nota', 'Nota interna', 'largo']], x, (v) => pedir(`donaciones/${x.id}`, 'PUT', v));
    return [titulo('Donaciones', h('button', { class: 'linea', onclick: () => csv(d) }, 'Descargar CSV')), h('p', {}, 'Confirma una transferencia solo cuando la veas acreditada en el banco.'),
      tabla(['Donante', 'Monto', 'Destino', 'Fecha', 'Estado', ''], d.map((x) => [[x.nombre, h('small', {}, x.correo), h('small', {}, `${x.codigo}${x.pais ? `, ${x.pais}` : ''}`), x.anonima && h('small', {}, 'No mencionar su nombre'), x.mensaje && h('small', {}, `«${x.mensaje}»`)].filter(Boolean), usd(x.monto), x.titulo_es, dia(x.creado), [sello(ESTADOS[x.estado], x.estado === 'pendiente'), x.prueba && h('small', {}, 'Prueba')].filter(Boolean), yo.rol === 'propietario' ? h('button', { class: 'linea', onclick: () => editar(x) }, 'Revisar') : '']), 'Aún no hay donaciones.')];
  }],
  mensajes: ['Mensajes', async () => {
    const d = await pedir('mensajes');
    return [titulo('Mensajes'), tabla(['De', 'Mensaje', 'Fecha', ''], d.map((x) => [[x.nombre, h('small', {}, h('a', { href: `mailto:${x.correo}` }, x.correo)), h('small', {}, MOTIVOS[x.motivo])], h('span', { style: 'white-space:pre-line' }, x.texto), dia(x.creado), h('button', { class: 'linea', onclick: async () => { await pedir(`mensajes/${x.id}`, 'PUT', { atendido: !x.atendido }); ir(); } }, x.atendido ? 'Marcar pendiente' : 'Marcar atendido')]), 'No hay mensajes.')];
  }],
  ...Object.fromEntries(Object.entries(EDITABLES).map(([k, e]) => [k, [e.nombre, () => editable(k), e.dueno]])),
  ajustes: ['Ajustes', async () => {
    const a = await pedir('ajustes');
    const campos = [['modo', 'Donaciones', 'lista', { prueba: 'Modo de prueba, sin dinero real', transferencia: 'Transferencia bancaria real' }], ['banco', 'Banco'], ['tipo_cuenta', 'Tipo de cuenta'], ['numero_cuenta', 'Número de cuenta'], ['titular', 'Titular (la Corporación, no una persona)'], ['ruc', 'RUC'], ['swift', 'SWIFT, para transferencias del exterior']];
    const form = h('form', { novalidate: true, style: 'max-width:560px' }, campos.map((c) => campo(c, { ...a.banco, modo: a.modo })), h('div', {}, h('button', {}, 'Guardar ajustes'), h('p', { role: 'status', class: 'error' })));
    alEnviar(form, async () => { const v = await valores(form, campos); if (v.modo === 'transferencia' && !confirm('El sitio mostrará estos datos bancarios a los donantes y recibirá dinero real. ¿Los verificaste con el banco?')) return; await pedir('ajustes', 'PUT', v); await ir(); });
    const cuenta = () => abrir('Crear cuenta', [['nombre', 'Nombre'], ['correo', 'Correo', 'email'], ['rol', 'Permisos', 'lista', { editor: 'Editor: contenido y mensajes', propietario: 'Propietario: todo, incluido el dinero' }], ['clave', 'Clave inicial, 12 caracteres o más', 'password', { auto: 'new-password' }]], {}, (d) => pedir('usuarios', 'POST', d));
    return [titulo('Ajustes'), form, h('div', { class: 'barra', style: 'margin-top:3rem' }, h('h2', {}, 'Cuentas del equipo'), h('button', { onclick: cuenta }, 'Crear cuenta')),
      tabla(['Persona', 'Permisos', ''], a.usuarios.map((x) => [[x.nombre, h('small', {}, x.correo)], x.rol === 'propietario' ? 'Propietario' : 'Editor', x.correo === yo.correo ? 'Tu cuenta' : h('button', { class: 'peligro', onclick: async () => { if (confirm(`¿Eliminar la cuenta de ${x.nombre}?`)) { await pedir(`usuarios/${x.id}`, 'DELETE'); ir(); } } }, 'Eliminar')]), ''),
      h('h2', { style: 'margin:3rem 0 1rem' }, 'Actividad reciente'), tabla(['Quién', 'Qué hizo', 'Cuándo'], a.auditoria.map((x) => [x.usuario, [x.accion, h('small', {}, x.detalle)], new Date(x.creado).toLocaleString('es-EC')]), 'Sin actividad.')];
  }, true],
};
async function ir() {
  const k = VISTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'resumen';
  nav.querySelectorAll('a').forEach((a) => (a.hash === `#${k}` ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  try { const v = await VISTAS[k][1](); vista.replaceChildren(...v.filter(Boolean)); } catch (e) { vista.replaceChildren(h('p', { class: 'error' }, e.message)); }
}
const miClave = (e) => { e.preventDefault(); abrir('Cambiar mi clave', [['actual', 'Clave actual', 'password', { auto: 'current-password' }], ['clave', 'Clave nueva, 12 caracteres o más', 'password', { auto: 'new-password' }]], {}, (d) => pedir('mi-clave', 'PUT', d)); };
const salir = async (e) => { e.preventDefault(); await api('salir', 'POST', {}); location.href = '/acceso/'; };
pedir('resumen').then((r) => {
  yo = r.usuario;
  nav.append(...Object.entries(VISTAS).filter(([, v]) => !v[2] || yo.rol === 'propietario').map(([k, v]) => h('a', { href: `#${k}` }, icono(k), v[0])), h('a', { href: '#clave', onclick: miClave }, icono('clave'), 'Mi clave'), h('a', { href: '#salir', onclick: salir }, icono('salir'), 'Salir'));
  addEventListener('hashchange', () => { ir(); vista.focus(); }); ir();
}).catch((e) => { vista.textContent = e.message; });
