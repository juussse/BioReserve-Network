// Genera otra clave inicial de administrador: node scripts/nueva-clave.mjs
// Muestra la clave una sola vez y guarda en el código solo su huella. Vale desde la siguiente versión de la app.
import { createHash, randomBytes } from 'node:crypto';
import { writeFileSync } from 'node:fs';

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const clave = [...randomBytes(20)].map((b) => LETRAS[b % 32]).join('');
const sal = randomBytes(16).toString('hex');
const huella = createHash('sha256').update(`${sal}:${clave}`).digest('hex');
writeFileSync(new URL('../src/admin/claveInicial.ts', import.meta.url), `/** Huella de la clave inicial del administrador. La clave no está en el código; se cambia con scripts/nueva-clave.mjs. */
export const CLAVE_INICIAL = {
  sal: '${sal}',
  huella: '${huella}',
};
`);
console.log(clave.replace(/(.{4})(?=.)/g, '$1-'));
