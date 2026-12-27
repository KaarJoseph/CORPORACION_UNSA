// Avisos publicados desde el panel. Si no hay o la conexión falla, la página sigue completa con las publicaciones de las redes.
import { api, de, dia, h } from './util.js';
api('noticias').then((n) => {
  document.getElementById('notas').append(...n.map((x) => h('article', { class: 'nota' }, x.archivo_id && h('img', { src: `/api/archivos/${x.archivo_id}`, alt: '' }), h('div', {}, h('time', { datetime: x.fecha }, dia(x.fecha)), h('h3', {}, de(x, 'titulo')), h('p', {}, de(x, 'texto'))))));
  document.getElementById('avisos').hidden = !n.length;
}).catch(() => {});
