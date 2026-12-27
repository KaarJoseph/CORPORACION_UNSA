// El hilo de la portada: cuatro cuentas unidas por resortes. Se detiene cuando queda en reposo.
const caja = document.querySelector('.cadena');
if (caja && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), hilos = [0, 1, 2].map(() => svg.appendChild(document.createElementNS(NS, 'path')));
  svg.setAttribute('class', 'viva'); svg.setAttribute('aria-hidden', 'true'); caja.prepend(svg); caja.classList.add('fisica');
  const cuentas = [...caja.querySelectorAll('.cuenta')].map((el, i) => ({ el, x: 0, y: 0, vx: 0, vy: 0, m: 1 + i * .45 }));
  const arcos = [0, 1, 2].map(() => ({ y: 0, v: 0 }));
  let agarrada = null, saludo = false, ultimo = 0, corre = false, visible = false, W = 0;
  const medir = () => {
    W = caja.clientWidth; svg.setAttribute('viewBox', `0 0 ${W} ${caja.clientHeight}`);
    cuentas.forEach((c) => { c.r = c.el.offsetWidth / 2; c.cx = c.el.offsetLeft + c.r; c.cy = c.el.offsetTop + c.r; });
    arcos.forEach((a, i) => { a.reposo = i === 1 ? (innerWidth <= 760 ? 60 : -W * .19) : W * .012; });
  };
  const dibujar = () => {
    cuentas.forEach((c) => { c.el.style.transform = `translate(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px)`; });
    hilos.forEach((h, i) => {
      const a = cuentas[i], b = cuentas[i + 1], ax = a.cx + a.x, ay = a.cy + a.y, bx = b.cx + b.x, by = b.cy + b.y;
      h.setAttribute('d', `M${ax} ${ay} Q${(ax + bx) / 2} ${(ay + by) / 2 + arcos[i].reposo * 1.6 + arcos[i].y} ${bx} ${by}`);
    });
  };
  const paso = (t) => {
    const dt = Math.min(.5, Math.max(0, (t - ultimo) / 1000) || .016); ultimo = t; let energia = 0;
    const pasos = Math.ceil(dt / .01); // en equipos lentos se calculan más pasos por cuadro y el hilo llega a tiempo
    for (let s = 0; s < pasos; s++) {
      const d = dt / pasos;
      cuentas.forEach((c, i) => {
        if (c === agarrada) return;
        let fx = -46 * c.x, fy = -46 * c.y;
        for (const o of [cuentas[i - 1], cuentas[i + 1]]) if (o) { fx += 24 * (o.x - c.x); fy += 24 * (o.y - c.y); }
        c.vx += (fx / c.m - 3.4 * c.vx) * d; c.vy += (fy / c.m - 3.4 * c.vy) * d; c.x += c.vx * d; c.y += c.vy * d;
      });
      arcos.forEach((a, i) => { const e = cuentas[i], f = cuentas[i + 1]; a.v += (-120 * a.y - 4 * a.v - .9 * (e.vy + f.vy)) * d; a.y += a.v * d; });
    }
    cuentas.forEach((c) => { energia += Math.abs(c.vx) + Math.abs(c.vy) + Math.abs(c.x) + Math.abs(c.y); }); arcos.forEach((a) => { energia += Math.abs(a.y) + Math.abs(a.v); });
    dibujar();
    if ((energia > 1.5 || agarrada) && visible) requestAnimationFrame(paso); else corre = false;
  };
  const despertar = () => { if (!corre && visible) { corre = true; ultimo = performance.now(); requestAnimationFrame(paso); } };
  medir(); dibujar();
  addEventListener('resize', () => { medir(); dibujar(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (!visible) return; if (!saludo && e.intersectionRatio > .4) { saludo = true; cuentas.forEach((c, i) => { c.vy = 210 - i * 25; c.vx = (i - 1.5) * 30; }); } despertar(); }, { threshold: [0, .45] }).observe(caja);

  // El paso del cursor empuja; arrastrar estira. En pantallas táctiles, tocar abre el área y desplazar mueve el hilo.
  let px, py;
  caja.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const r = caja.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dx = x - (px ?? x), dy = y - (py ?? y); px = x; py = y;
    if (agarrada) return;
    for (const c of cuentas) { const d = Math.hypot(x - c.cx - c.x, y - c.cy - c.y); if (d < c.r * 1.25) { c.vx += Math.max(-60, Math.min(60, dx * 2.2)) / c.m; c.vy += Math.max(-60, Math.min(60, dy * 2.2)) / c.m; despertar(); } }
  });
  caja.addEventListener('pointerleave', () => { px = py = undefined; });
  cuentas.forEach((c) => {
    let ini, movida = false;
    c.el.addEventListener('dragstart', (e) => e.preventDefault());
    c.el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.button) return; ini = { x: e.clientX - c.x, y: e.clientY - c.y, ox: e.clientX, oy: e.clientY }; movida = false; });
    addEventListener('pointermove', (e) => {
      if (!ini) return;
      if (!movida && Math.hypot(e.clientX - ini.ox, e.clientY - ini.oy) < 6) return;
      movida = true; agarrada = c; c.el.classList.add('agarrada');
      const nx = e.clientX - ini.x, ny = e.clientY - ini.y; c.vx = (nx - c.x) * 30; c.vy = (ny - c.y) * 30; c.x = nx; c.y = ny; despertar();
    });
    const soltar = () => { ini = null; if (agarrada === c) { agarrada = null; c.el.classList.remove('agarrada'); c.vx = Math.max(-1500, Math.min(1500, c.vx)); c.vy = Math.max(-1500, Math.min(1500, c.vy)); } };
    addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    c.el.addEventListener('click', (e) => { if (movida) { e.preventDefault(); movida = false; } });
  });
  let sy = scrollY; addEventListener('scroll', () => { const d = scrollY - sy; sy = scrollY; if (visible) { cuentas.forEach((c, i) => { c.vy -= Math.max(-50, Math.min(50, d)) * (1 + i * .15); }); despertar(); } }, { passive: true });
}
