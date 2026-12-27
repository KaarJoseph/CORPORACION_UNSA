import { alEnviar, api, h, siNoHayServicio, t } from './util.js';
const form = document.getElementById('contacto'), zona = document.getElementById('zona');
siNoHayServicio(zona, zona.dataset.correo, t('Usa nuestro correo', 'Use our email'), t('El formulario no está disponible por ahora. Escríbenos directamente a este correo.', 'The form is not available right now. Please write directly to this address.'));
alEnviar(form, async () => {
  await api('mensajes', 'POST', Object.fromEntries(new FormData(form)));
  const ok = h('div', { tabindex: -1 }, h('h2', {}, t('Mensaje enviado', 'Message sent')), h('p', {}, t('Lo recibió el equipo de UNSA. Te responderá al correo que escribiste.', 'The UNSA team has received it and will reply to the email you gave.')));
  form.replaceWith(ok); ok.focus();
});
