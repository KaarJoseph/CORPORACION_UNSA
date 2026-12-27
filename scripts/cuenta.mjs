// Crea una cuenta propietaria o le cambia la clave. La clave llega por la entrada estándar, para que no quede escrita en ningún archivo.
//   echo "$CLAVE" | node scripts/cuenta.mjs correo@ejemplo.org
import { text } from 'node:stream/consumers';
import { crearPool } from '../servidor/db.mjs';
import { crearHash } from '../servidor/seguridad.mjs';

const correo = (process.argv[2] ?? '').trim().toLowerCase(), clave = (await text(process.stdin)).replace(/\r?\n$/, '');
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { console.error('El correo no es válido.'); process.exit(1); }
if (clave.length < 12 || clave.length > 200) { console.error('La clave necesita entre 12 y 200 caracteres.'); process.exit(1); }
const pool = await crearPool();
await pool.query(`INSERT INTO usuarios (correo, nombre, rol, hash) VALUES ($1,'Administración','propietario',$2)
  ON CONFLICT (correo) DO UPDATE SET hash=excluded.hash, rol='propietario', version=usuarios.version+1`, [correo, await crearHash(clave)]);
await pool.query("INSERT INTO auditoria (usuario, accion) VALUES ($1,'Clave definida desde el servidor')", [correo]);
await pool.end();
console.log('Cuenta lista.');
