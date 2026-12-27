import { api, de, h, t, usd } from './util.js';
import { expedientes } from '../datos/expedientes.mjs';
const total = document.getElementById('total'), caja = document.getElementById('expedientes');
const grupos = { legal: t('Documentos legales', 'Legal documents'), gobierno: t('Directiva', 'Board'), informes: t('Informes', 'Reports'), finanzas: t('Finanzas', 'Finances'), proyectos: t('Proyectos', 'Projects') };
const icono = (n) => document.getElementById(`i-${n}`).content.firstElementChild.cloneNode(true);
const pintar = (documentos) => {
  for (const [k, n] of Object.entries(grupos)) {
    const docs = documentos.filter((x) => x.categoria === k);
    if (docs.length) caja.append(h('h2', {}, n), h('ul', { class: 'expedientes' }, docs.map((x) => h('li', {},
      h('div', {}, icono('documento'), h('div', {}, h('h3', {}, de(x, 'titulo')), de(x, 'detalle') && h('p', {}, de(x, 'detalle')))),
      x.archivo_id ? h('a', { class: 'boton', href: `/api/archivos/${x.archivo_id}`, target: '_blank', 'aria-label': `${t('Abrir', 'Open')} ${de(x, 'titulo')}` }, t('Abrir', 'Open')) : h('span', { class: 'falta' }, icono('reloj'), t('Pendiente de publicar', 'Not published yet'))))));
  }
};
api('transparencia').then((d) => {
  total.textContent = d.total.n ? t(`${usd(d.total.monto)} en ${d.total.n} donaciones confirmadas.`, `${usd(d.total.monto)} in ${d.total.n} confirmed donations.`) : t('Aún no hay donaciones confirmadas.', 'There are no confirmed donations yet.');
  pintar(d.documentos);
}).catch(() => {
  total.textContent = t('Las donaciones en línea aún no están abiertas.', 'Online donations are not open yet.');
  pintar(expedientes);
});
