const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!quieto) document.documentElement.classList.add('con-mov', 'mov-listo');

// Iconos: se dibujan una vez al verse y luego hacen su gesto.
if (!quieto) {
  const ver = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    ver.unobserve(e.target); e.target.classList.add('dibujado');
    setTimeout(() => { const p = e.target.parentElement; p?.classList.add('actua'); setTimeout(() => p?.classList.remove('actua'), 3000); }, 1100);
  }), { threshold: .4 });
  const buscar = (n) => n.querySelectorAll?.('.icono').forEach((i) => { if (i.closest('main')) ver.observe(i); }); // los del encabezado siempre están visibles
  buscar(document); new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach(buscar))).observe(document.body, { childList: true, subtree: true });
}
document.addEventListener('pointerover', (e) => {
  const b = e.target.closest?.('.boton, button'); if (!b || b.contains(e.relatedTarget)) return;
  const r = b.getBoundingClientRect(); b.style.setProperty('--bx', `${e.clientX - r.left}px`); b.style.setProperty('--by', `${e.clientY - r.top}px`);
});

// Portada: el tejido se enciende alrededor del cursor
const portada = document.querySelector('.enhebrada');
if (portada && !quieto && matchMedia('(hover: hover)').matches) {
  let punto = null;
  portada.addEventListener('pointermove', (e) => {
    if (!punto) requestAnimationFrame(() => { const r = portada.getBoundingClientRect(); portada.style.setProperty('--mx', `${punto[0] - r.left}px`); portada.style.setProperty('--my', `${punto[1] - r.top}px`); portada.classList.add('con-luz'); punto = null; });
    punto = [e.clientX, e.clientY];
  }, { passive: true });
  portada.addEventListener('pointerleave', () => portada.classList.remove('con-luz'));
}

// Escena de emprendimientos
const escena = document.querySelector('.escena');
if (escena && !quieto) {
  const planos = [...escena.querySelectorAll('.plano')], puntos = [...escena.querySelectorAll('.avance i')];
  // Las fotos se piden dos pantallas antes, para que ninguna cuenta crezca vacía.
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { o.disconnect(); escena.querySelectorAll('.foto img').forEach((i) => { i.loading = 'eager'; }); } }, { rootMargin: '200% 0px' }).observe(escena);
  let pedido = false;
  const pintar = () => {
    pedido = false;
    const r = escena.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight))) * (planos.length - .62) + .62; // la primera foto ya llega completa
    let ahora = 0;
    planos.forEach((x, i) => {
      const u = Math.min(1, Math.max(0, (p - i) / .62)), k = u * u * (3 - 2 * u);
      const tapado = i < planos.length - 1 && p - (i + 1) >= .62;
      if (u > 0) ahora = i;
      x.style.setProperty('--k', k.toFixed(4)); x.style.setProperty('--s', i < planos.length - 1 ? Math.min(1, Math.max(0, (p - i - 1) / .2)).toFixed(3) : 0); x.classList.toggle('activo', k > 0 && !tapado); x.classList.toggle('pleno', k > .85); x.inert = !(k > .85 && p - (i + 1) < .3);
    });
    puntos.forEach((x, i) => { x.classList.toggle('lleno', i <= ahora); x.classList.toggle('ahora', i === ahora); });
  };
  const pedir = () => { if (!pedido) { pedido = true; requestAnimationFrame(pintar); } };
  addEventListener('scroll', pedir, { passive: true }); addEventListener('resize', pedir); pintar();
}

// Montos que cuentan
if (!quieto) {
  const ver = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return; ver.unobserve(e.target);
    const fin = Number(e.target.textContent.replace(/\D/g, '')), t0 = performance.now(), el = e.target;
    const paso = (t) => { const u = Math.min(1, (t - t0) / 1200); el.textContent = `$${Math.round(fin * (1 - (1 - u) ** 4)).toLocaleString('en-US')}`; if (u < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }), { threshold: .8 });
  document.querySelectorAll('.obras .monto').forEach((x) => { if (/\d/.test(x.textContent)) { x.style.minWidth = `${x.offsetWidth}px`; x.style.textAlign = 'right'; ver.observe(x); } });
}
