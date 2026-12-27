import { alEnviar, api, de, en, h, siNoHayServicio, t, usd } from './util.js';
const form = document.getElementById('donar'), modo = document.getElementById('modo'), caja = document.getElementById('destinos');
const cuentas = [...document.querySelectorAll('#tira i')];
const marcar = (n) => {
  form.querySelectorAll('[name=fijo]').forEach((r) => { r.checked = r.value === n; });
  const v = Number(n.replace(',', '.')) || 0, llenas = v > 0 ? Math.min(20, Math.ceil(v / 5)) : 0; // una cuenta por cada $5
  cuentas.forEach((c, i) => c.classList.toggle('puesta', i < llenas));
};
form.addEventListener('change', (e) => { if (e.target.name === 'fijo') { form.monto.value = e.target.value; marcar(e.target.value); } });
form.monto.addEventListener('input', () => marcar(form.monto.value.trim()));
const pedido = new URLSearchParams(location.search).get('monto');
form.monto.value = /^\d{1,5}(\.\d{1,2})?$/.test(pedido ?? '') ? pedido : '25'; marcar(form.monto.value);

api('donar').then((d) => {
  modo.textContent = d.modo === 'prueba' ? t('Donaciones en modo de prueba: puedes recorrer todo el proceso, pero no se cobra ni se recibe dinero.', 'Donations are in test mode: you can go through the whole process, but no money is charged or received.') : t('Por ahora recibimos donaciones por transferencia bancaria. Al continuar verás los datos de la cuenta.', 'For now we receive donations by bank transfer. You will see the account details on the next step.');
  modo.hidden = false;
  caja.replaceChildren(...d.destinos.map((x, i) => h('label', { class: 'marcar destino' }, h('input', { type: 'radio', name: 'destino', value: String(x.id), checked: i === 0 }),
    h('span', {}, h('strong', {}, de(x, 'titulo')), h('p', {}, de(x, 'texto')), x.meta && h('p', {}, t(`${usd(x.recaudado)} de ${usd(x.meta)}`, `${usd(x.recaudado)} of ${usd(x.meta)}`))))));
}).catch((e) => { caja.textContent = e.message; });
const zona = document.getElementById('zona');
siNoHayServicio(zona, zona.dataset.correo, t('Las donaciones en línea aún no están abiertas', 'Online donations are not open yet'), t('Si quieres apoyar a la Corporación UNSA, escríbenos a este correo.', 'If you would like to support Corporación UNSA, write to us at this address.'));

alEnviar(form, async () => {
  const f = Object.fromEntries(new FormData(form));
  const { llave } = await api('donaciones', 'POST', { ...f, monto: f.monto.trim().replace(',', '.'), destino: Number(f.destino), anonima: form.anonima.checked, acepta: form.acepta.checked, idioma: en ? 'en' : 'es' });
  if (llave) location.href = `${form.dataset.recibo}#${llave}`;
});
