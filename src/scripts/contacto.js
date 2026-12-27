import { alEnviar, api, h, t } from './util.js';
const form = document.getElementById('contacto');
alEnviar(form, async () => {
  await api('mensajes', 'POST', Object.fromEntries(new FormData(form)));
  const ok = h('div', { tabindex: -1 }, h('h2', {}, t('Mensaje enviado', 'Message sent')), h('p', {}, t('Lo recibió el equipo de UNSA. Te responderá al correo que escribiste.', 'The UNSA team has received it and will reply to the email you gave.')));
  form.replaceWith(ok); ok.focus();
});
