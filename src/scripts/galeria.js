import { api, de, h, t } from './util.js';
const caja = document.getElementById('galeria'), quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visor = h('dialog', { class: 'visor', 'aria-label': t('Foto ampliada', 'Enlarged photo') }); document.body.append(visor);
let origen;
const cambiar = (fn) => (document.startViewTransition && !quieto ? document.startViewTransition(fn) : (fn(), { finished: Promise.resolve() }));
function abrir(img) {
  origen = img; img.style.viewTransitionName = 'foto';
  cambiar(() => { img.style.viewTransitionName = ''; visor.replaceChildren(h('img', { src: img.currentSrc || img.src, alt: img.alt, style: 'view-transition-name:foto' }), h('p', {}, img.alt), h('button', { onclick: cerrar }, t('Cerrar', 'Close'))); visor.showModal(); });
}
function cerrar() { cambiar(() => { visor.close(); visor.replaceChildren(); origen.style.viewTransitionName = 'foto'; }).finished.finally(() => { origen.style.viewTransitionName = ''; }); }
visor.addEventListener('cancel', (e) => { e.preventDefault(); cerrar(); }); visor.addEventListener('click', (e) => { if (e.target === visor) cerrar(); });
const preparar = (img) => { const b = h('button', { type: 'button', class: 'ampliar', 'aria-label': `${t('Ampliar', 'Enlarge')}: ${img.alt}`, onclick: () => abrir(img) }); img.replaceWith(b); b.append(img); };
caja.querySelectorAll('img').forEach(preparar);
api('fotos').then((f) => { const n = f.map((x) => h('figure', {}, h('img', { src: `/api/archivos/${x.archivo_id}`, alt: de(x, 'pie') }), h('figcaption', {}, de(x, 'pie')))); caja.prepend(...n); n.forEach((x) => preparar(x.querySelector('img'))); }).catch(() => {});
