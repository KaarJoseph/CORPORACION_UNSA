import { api, de, dia, h, t, usd } from './util.js';
const caja = document.getElementById('recibo');
const fila = (a, b) => b && [h('dt', {}, a), h('dd', {}, b)];
// Al confirmarse, las cuentas se ensartan y cierran el collar.
function collar() {
  const s = (n, a) => { const e = document.createElementNS('http://www.w3.org/2000/svg', n); for (const [k, v] of Object.entries(a)) e.setAttribute(k, v); return e; };
  const g = s('svg', { viewBox: '0 0 300 300', class: 'collar', 'aria-hidden': 'true' }), N = 26, C = ['#b81f2d', '#1d3f9e', '#0f7f97', '#f0a92b', '#1f5a21'];
  g.append(s('circle', { cx: 150, cy: 150, r: 125, class: 'hilo', pathLength: 1, fill: 'none', stroke: '#16241a', 'stroke-width': 2, transform: 'rotate(-90 150 150)' }));
  for (let i = 0; i < N; i++) { const a = (i / N) * 2 * Math.PI - Math.PI / 2; g.append(s('circle', { cx: 150 + 125 * Math.cos(a), cy: 150 + 125 * Math.sin(a), r: 9 + 5 * Math.sin((i / N) * Math.PI), fill: C[i % 5], class: 'mullo', style: `--i:${i}` })); }
  g.append(s('image', { href: '/logo.png', x: 80, y: 100, width: 140, height: 100 })); return g;
}
async function pintar() {
  const llave = location.hash.slice(1);
  try {
    if (!/^[\w-]{32}$/.test(llave)) throw new Error(t('El enlace del comprobante está incompleto. Ábrelo de nuevo desde donde lo guardaste.', 'The receipt link is incomplete. Open it again from where you saved it.'));
    const d = await api(`donaciones/${llave}`), porSimular = d.prueba && d.estado === 'pendiente';
    const titulo = porSimular ? t('Pago de prueba', 'Test payment') : { pendiente: t('Falta tu transferencia', 'Your transfer is pending'), confirmada: t(`Gracias, ${d.nombre}`, `Thank you, ${d.nombre}`), rechazada: t('El pago no se completó', 'The payment was not completed'), devuelta: t('Donación devuelta', 'Donation refunded') }[d.estado];
    const simular = (aprobar) => async (e) => { e.target.disabled = true; try { await api(`donaciones/${llave}/simular`, 'POST', { aprobar }); } catch { /* el estado real se vuelve a leer */ } pintar(); };
    const estados = { pendiente: t('Pendiente', 'Pending'), confirmada: t('Confirmada', 'Confirmed'), rechazada: t('No completada', 'Not completed'), devuelta: t('Devuelta', 'Refunded') };
    const b = d.banco;
    caja.replaceChildren(
      ...[d.prueba && h('p', { class: 'aviso' }, t('Esto es una prueba. No se cobró ni se recibió dinero.', 'This is a test. No money was charged or received.')),
      d.estado === 'confirmada' && collar(),
      h('h1', {}, titulo),
      porSimular && h('p', { style: 'margin-top:1rem' }, t('Aquí aparecerá la pasarela de pago. Mientras tanto, elige el resultado que quieres probar.', 'The payment gateway will appear here. For now, choose the result you want to test.')),
      h('dl', {}, fila(t('Código', 'Code'), d.codigo), fila(t('Monto', 'Amount'), usd(d.monto)), fila(t('Destino', 'Purpose'), de(d, 'titulo')), fila(t('Donante', 'Donor'), d.nombre), fila(t('Fecha', 'Date'), dia(d.creado)), fila(t('Estado', 'Status'), estados[d.estado])),
      b && h('div', {}, h('h2', {}, t('Datos para la transferencia', 'Transfer details')), h('dl', {}, fila(t('Banco', 'Bank'), b.banco), fila(t('Tipo de cuenta', 'Account type'), b.tipo_cuenta), fila(t('Número', 'Number'), b.numero_cuenta), fila(t('Titular', 'Account holder'), b.titular), fila('RUC', b.ruc), fila('SWIFT', b.swift)), h('p', {}, t(`Escribe ${d.codigo} como referencia. Cuando el equipo verifique el ingreso, esta página cambiará a «Confirmada».`, `Use ${d.codigo} as the reference. Once the team verifies the transfer, this page will change to “Confirmed”.`))),
      d.estado === 'confirmada' && h('p', {}, t('Este comprobante es informativo y no reemplaza un documento tributario.', 'This receipt is for information only and is not a tax document.')),
      h('div', { class: 'acciones' }, porSimular ? [h('button', { onclick: simular(true) }, t('Simular pago aprobado', 'Simulate approved payment')), h('button', { class: 'linea', onclick: simular(false) }, t('Simular pago rechazado', 'Simulate declined payment'))]
        : d.estado === 'rechazada' ? h('a', { class: 'boton', href: caja.dataset.donar }, t('Intentar de nuevo', 'Try again')) : h('button', { onclick: () => print() }, t('Imprimir o guardar en PDF', 'Print or save as PDF')))].filter(Boolean));
  } catch (e) { caja.replaceChildren(h('h1', {}, t('No pudimos abrir el comprobante', 'We could not open the receipt')), h('p', { style: 'margin-top:1rem' }, e.message)); }
}
pintar(); addEventListener('hashchange', pintar);
