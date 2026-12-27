# Sitio web de la Corporación UNSA

Sitio bilingüe (español e inglés) con donaciones, expedientes, noticias, galería y un panel privado para el equipo.

## Verlo en esta computadora

```
npm install
npm run dev
```

Abre http://localhost:4330. El panel está en `/acceso/`; el correo y la clave locales están en el archivo `.env`, que nunca se debe compartir ni subir a internet. Los datos locales se guardan en `.datos-local/`.

`npm test` revisa donaciones, permisos y seguridad.

## Donaciones

- **Modo de prueba** (el actual): se recorre todo el proceso, no se cobra nada y las pruebas no suman en Transparencia.
- **Transferencia bancaria**: se activa en Panel, Ajustes, al completar banco, cuenta, titular y RUC. El donante recibe un código para usar como referencia. Una persona con rol propietario confirma cada donación después de verla en el banco.
- **Tarjeta**: todavía no está integrada. Requiere un contrato de la Corporación con una pasarela de pago.

El sitio no envía correos: los mensajes y donaciones se leen en el panel.

## Expedientes

Los que no tienen archivo aparecen como «Pendiente de publicar». Se suben en Panel, Expedientes (PDF o imagen, hasta 4 MB). Tapa cédulas, firmas y cuentas personales antes de publicar.

## Publicarlo

1. Crea una base de datos Postgres (por ejemplo, Neon) y copia su dirección de conexión.
2. Crea el sitio en Netlify con esta carpeta y define las variables que enumera `.env.example`.
3. Usa una clave de administrador nueva, distinta de la local.
4. Publica. Las tablas se crean solas en cada despliegue de producción.

## Movimiento e iconos

- `src/scripts/cadena.js`: hilo de cuentas de la portada, con física de resortes.
- `src/scripts/movimiento.js` y `src/estilos/movimiento.css`: escena de emprendimientos, iconos y transiciones.
- `src/componentes/Icono.astro`: los iconos propios.

Si la persona pidió menos movimiento en su dispositivo, el sitio se muestra quieto y completo.

## Identidad visual

Colores, tipografía y uso de logos: [docs/IDENTIDAD.md](docs/IDENTIDAD.md). Los colores se definen una sola vez, al inicio de `src/estilos/sitio.css`. Los socios, emprendimientos y apoyos se editan en `src/datos/sitio.mjs`; los retratos van en `src/assets/socios/`.

## Material privado

`docs/privado/` guarda la transcripción de la entrevista a Kevin. No se copia al sitio. No subirla a un repositorio público.
