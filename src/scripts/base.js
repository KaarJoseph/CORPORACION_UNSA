const b = document.querySelector('.abrir'), n = document.getElementById('menu');
const poner = (v) => { n.classList.toggle('abierto', v); b.setAttribute('aria-expanded', v); };
b?.addEventListener('click', () => poner(!n.classList.contains('abierto')));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && n?.classList.contains('abierto')) { poner(false); b.focus(); } });
// Al cambiar de idioma se conserva el comprobante abierto o el monto elegido.
document.querySelectorAll('[data-idioma]').forEach((a) => a.addEventListener('click', (e) => { e.currentTarget.href = e.currentTarget.pathname + location.search + location.hash; }));
// La cuenta dorada del menú corre por la hebra hasta la sección señalada.
if (n) {
  const enlaces = [...n.querySelectorAll('a:not(.boton, .solo-movil)')], actual = n.querySelector('[aria-current]');
  const ir = (a) => { n.style.setProperty('--io', a ? 1 : 0); if (a) n.style.setProperty('--ix', `${a.offsetLeft + a.offsetWidth / 2}px`); };
  const medir = () => { const u = enlaces.at(-1); n.style.setProperty('--fin', `${u.offsetLeft + u.offsetWidth}px`); ir(actual); };
  enlaces.forEach((a) => { a.addEventListener('pointerenter', () => ir(a)); a.addEventListener('focus', () => ir(a)); });
  n.addEventListener('pointerleave', () => ir(actual)); n.addEventListener('focusout', () => ir(actual)); addEventListener('resize', medir); medir(); document.fonts?.ready.then(medir);
  // La cuenta aparece ya en su sitio; solo se desliza cuando alguien recorre el menú.
  setTimeout(() => n.classList.add('lista'), 600);
}
