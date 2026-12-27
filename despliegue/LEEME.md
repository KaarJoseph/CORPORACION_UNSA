# UNSA en su propio servidor

```
GitHub (main) → pruebas → imagen → el servidor la detecta (cada 2 min) → copia de la base → enciende la nueva
                                                                          └ si no responde, vuelve a la anterior
```

GitHub no guarda ninguna llave del servidor: es el servidor quien descarga. Un cambio en GitHub solo reemplaza la web; no modifica los archivos de `/opt/unsa`.

## Instalar

1. **Dominio.** Crea un registro DNS `A` con la IP del servidor (y otro para `www`).
2. **GitHub.** En *Settings → Secrets and variables → Actions → Variables*, crea `SITIO` con la dirección completa, por ejemplo `https://ejemplo.org`, sin `/` al final. Sube un cambio a `main` y espera a que *Actions* termine en verde.
3. **Paquete público.** En tu perfil de GitHub, *Packages → corporacion_unsa → Package settings → Change visibility → Public*. Contiene lo mismo que el repositorio, que ya es público, y ninguna clave.
4. **Servidor** (Ubuntu 24.04, como root):

```bash
git clone --depth 1 https://github.com/KaarJoseph/CORPORACION_UNSA.git /root/unsa
bash /root/unsa/despliegue/preparar.sh
bash /root/unsa/despliegue/instalar.sh
```

Al final pide el correo y la clave de la primera cuenta del panel. Las demás claves se generan solas y quedan en `/opt/unsa/.env`.

Para actualizar estos scripts: `git -C /root/unsa pull` y repite `instalar.sh`. Respeta claves y datos.

## Compartir servidor con YUSA

El Caddy de YUSA ya ocupa los puertos 80 y 443, y `instalar.sh` no lo toca. Después de instalar UNSA, añade esto a YUSA y publícala como siempre:

En `YUSA/SERVIDOR/docker-compose.yml`, dentro de `caddy`:

```yaml
    networks: [default, puerta]
    volumes:            # añadir a las que ya hay
      - /opt/puerta/sitios:/etc/caddy/sitios:ro
```

y al final del archivo:

```yaml
networks:
  puerta: { external: true }
```

En `YUSA/SERVIDOR/Caddyfile`, como última línea:

```
import sitios/*.caddy
```

Solo Caddy entra en la red `puerta`. Las bases de YUSA y UNSA no se ven entre sí.

## Uso diario

| Para | Orden |
|---|---|
| Ver el estado | `cd /opt/unsa && docker compose ps` |
| Ver lo ocurrido | `tail -50 /var/log/unsa.log` |
| Ver errores de la web | `cd /opt/unsa && docker compose logs --tail 50 unsa-web` |
| Actualizar ya | `/opt/unsa/desplegar.sh` |
| Hacer una copia | `/opt/unsa/respaldar.sh` |
| Volver a una copia | `/opt/unsa/restaurar.sh copias/ARCHIVO.dump` |
| Recuperar una cuenta | `cd /opt/unsa && read -rsp "Clave: " c && printf %s "$c" \| docker compose exec -T unsa-web node scripts/cuenta.mjs CORREO` |

Para volver a una versión anterior de la web, revierte el cambio en GitHub. Los cambios de tablas deben seguir sirviendo a la versión anterior: añade columnas primero y borra las viejas en otra entrega.

## Copias

Cada día a las 3:30 y antes de cada actualización. Cada copia se restaura en una base temporal para comprobar que sirve. Se conservan 14 días.

**Falta una copia fuera del servidor.** Si se pierde la máquina, se pierden también estas. Activa los *Backups* de DigitalOcean y, para tener además una copia cifrada, crea un destino `copias` de tipo `crypt` (por ejemplo, sobre DigitalOcean Spaces). Guarda su clave en otro lugar:

```bash
rclone --config /opt/unsa/rclone.conf config
```

Si existe ese archivo, cada copia se envía sola.

## Protección

| Riesgo | Qué hay |
|---|---|
| Entrar por SSH | Solo con llave, bloqueo de intentos repetidos |
| Puertos abiertos | Solo 22, 80 y 443. La base no publica ninguno ni tiene salida a internet |
| Fallo en la web | Contenedor sin root, sin permisos especiales y de solo lectura. Su usuario de la base no puede borrar ni crear tablas |
| Saturación | 90 solicitudes por minuto y persona a la API, envíos limitados, y memoria y procesador con tope por contenedor |
| Claves del panel por tanteo | 8 intentos por cuenta cada 15 minutos |
| Programas desactualizados | Ubuntu se actualiza sola; Dependabot propone el resto |

Un ataque masivo puede saturar la conexión del servidor. Contra eso ayuda poner Cloudflare delante; en ese caso hay que ajustar cómo Caddy lee la dirección del visitante.

En GitHub: verificación en dos pasos para todas las personas con acceso y una regla que proteja `main`. **Quien puede cambiar `main` puede cambiar la web.**

En DigitalOcean: verificación en dos pasos, *Backups*, y un *Uptime check* a `https://TU-DOMINIO/api/salud` que avise por correo.
