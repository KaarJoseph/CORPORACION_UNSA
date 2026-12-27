export const en = document.documentElement.lang === 'en';
export const t = (a, b) => (en ? b : a);
export const de = (o, c) => (en && o[`${c}_en`]) || o[`${c}_es`]; // sin traducción, muestra el español
export const usd = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
export const dia = (v) => new Date(v.length === 10 ? `${v}T12:00:00` : v).toLocaleDateString(en ? 'en-GB' : 'es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
/** Crea un elemento. Los textos siempre entran como texto, nunca como HTML. */
export function h(etiqueta, attrs, ...hijos) {
  const e = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'value' || k === 'checked' || k === 'selected') e[k] = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...hijos.flat().filter((x) => x != null && x !== false));
  return e;
}
export async function api(ruta, metodo = 'GET', datos) {
  let r;
  try { r = await fetch(`/api/${ruta}`, { method: metodo, headers: { 'x-idioma': en ? 'en' : 'es', ...(datos ? { 'content-type': 'application/json' } : {}) }, body: datos && JSON.stringify(datos) }); }
  catch { throw new Error(t('No hay conexión. Revisa tu internet e intenta de nuevo.', 'No connection. Check your internet and try again.')); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error ?? t('Algo falló. Intenta de nuevo.', 'Something failed. Try again.')), { campo: d.campo, estado: r.status });
  return d;
}
/** Envía un formulario, bloquea el botón y muestra el error junto a su campo. */
export function alEnviar(form, fn) {
  const estado = form.querySelector('[role=status]'), boton = form.querySelector('button:not([type=button])');
  form.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    estado.textContent = ''; form.querySelectorAll('[aria-invalid]').forEach((x) => x.removeAttribute('aria-invalid'));
    boton.disabled = true;
    try { await fn(form); } catch (e) {
      estado.textContent = e.message;
      const c = e.campo && form.querySelector(`[name="${e.campo}"]`);
      if (c) { c.setAttribute('aria-invalid', 'true'); const n = c.closest('label')?.querySelector('span')?.textContent; if (n && c.type !== 'checkbox') estado.textContent = `${n}: ${e.message}`; c.focus(); }
    } finally { boton.disabled = false; }
  });
}

/** Si los formularios no pueden guardar nada, cambia `zona` por un aviso con el correo. Vuelve solo cuando la conexión funciona. */
export async function siNoHayServicio(zona, correo, titulo, texto) {
  if (await fetch('/api/salud', { cache: 'no-store' }).then((r) => r.ok, () => false)) return;
  zona.replaceChildren(h('div', { class: 'aviso sin-servicio', role: 'status' }, h('h2', {}, titulo), h('p', {}, texto), h('a', { class: 'boton', href: `mailto:${correo}` }, correo)));
}
