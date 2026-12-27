// Se ejecuta antes de pintar: así el menú, los iconos y la escena no cambian de forma al recargar.
(() => {
  const c = document.documentElement.classList;
  c.add('con-js');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  c.add('con-mov');
  // Si las animaciones no llegan a cargar, todo queda visible y quieto.
  addEventListener('load', () => setTimeout(() => { if (!c.contains('mov-listo')) c.remove('con-mov'); }, 4000));
})();
