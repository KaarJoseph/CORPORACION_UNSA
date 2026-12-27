# Identidad visual del sitio

## Colores

| Nombre | Código | Uso |
|---|---|---|
| Verde UNSA | `#1F5A21` | Color principal: portada, botones, títulos destacados |
| Verde selva | `#123A17` | Barra superior, pie y fondos oscuros |
| Verde brote | `#2F8233` | Botones al pasar el cursor |
| Verde claro | `#EAF2E6` | Fondos de sección |
| Oro | `#F0A92B` | Acento: hilo, cuentas y botón de donar en la portada |
| Oro claro | `#FFF0D1` | Avisos y pendientes |
| Tinta | `#16241A` | Texto |
| Gris hoja | `#4D5F51` | Texto secundario |
| Blanco | `#FFFFFF` | Fondo general |

Rojo `#B81F2D`, azul `#1D3F9E` y turquesa `#0F7F97` son colores de mullo: solo aparecen en cuentas ensartadas. El rojo también marca errores.

Proporción guía: 60 % blanco y verde claro, 30 % verdes, 10 % oro.

## Contraste

El mínimo recomendado para texto es 4.5:1.

| Combinación | Contraste |
|---|---|
| Blanco sobre verde UNSA | 8.3:1 |
| Blanco sobre verde selva | 12.8:1 |
| Blanco sobre verde brote | 4.8:1 |
| Tinta sobre oro | 8.0:1 |
| Gris hoja sobre blanco | 6.8:1 |
| Gris hoja sobre verde claro | 6.0:1 |
| Tinta de oro sobre oro claro | 6.6:1 |
| Rojo mullo sobre blanco | 6.4:1 |

## Tipografía

- **Red Hat Display** para títulos, menú y botones. Portada en 900, títulos en 800, subtítulos y botones en 700.
- **Red Hat Text** para lectura, en 400. Destacados en 600.

Los títulos van en mayúscula inicial, nunca todo en mayúsculas.

## Motivo

El hilo de cuentas sale del logo: cuatro círculos que crecen, unidos por una línea. Se usa en la portada, el menú, los retratos, los montos y el comprobante.

## Texturas

Son cuatro y cada una tiene un lugar. No se combinan entre sí ni van detrás de textos largos.

| Textura | Dónde | Qué es |
|---|---|---|
| Relieve | Arrieros y encabezados interiores | Curvas de nivel reales entre Sígsig y Gualaquiza, cada 200 m |
| Tejido de mullos | Portada | Rombos de cuentas; se enciende cerca del cursor |
| Tejido de semillas | Frase de Kevin | Fotografía de una pieza real del archivo de UNSA |
| Franja tejida | Borde superior del pie | Banda de mullos con los colores de la paleta |

Los dibujos de rombos y zigzag son del sitio: no se presentan como diseños shuar tradicionales. Si una artesana de UNSA quiere aportar un patrón propio, debe reemplazarlos. Se generan con `scripts/texturas.py`.

## Logos

Los de UNSA, BioShuar, YUSA y Nantar Tech están en `public/`. No se deforman ni cambian de color. Otras organizaciones aparecen con su nombre escrito hasta contar con su permiso para usar el logo.

## Contenido sensible

- **Kevin Unkuch Saant** falleció. Su página (`/kevin/`) y su espacio en el inicio van sin adornos ni efectos llamativos. No se publican fechas, audios ni detalles sin permiso de la familia.
- **Una vez cada cosa en el inicio.** Áreas, arrieros, emprendimientos, Kevin y apoyos aparecen una sola vez; el detalle vive en su página.
