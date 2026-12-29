import type { Punto } from './geo';

/**
 * Corrige un poco el ruido del GPS cuando la persona va por un sendero o camino: el punto se
 * inclina hacia la línea más cercana, sin pegarse a ella. Cuanto más cerca de la línea, más se
 * inclina (hasta un 60 % de la distancia); lejos de toda línea no cambia.
 */
const M_LAT = 110_574;
const mLon = (lat: number) => 111_320 * Math.cos((lat * Math.PI) / 180);

export function sesgar(p: Punto, lineas: Punto[][], precision: number): Punto {
  const kx = mLon(p[1]);
  let mejor: { d: number; q: Punto } | null = null;
  for (const l of lineas) {
    for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i];
      const ax = (a[0] - p[0]) * kx, ay = (a[1] - p[1]) * M_LAT;
      const bx = (b[0] - p[0]) * kx, by = (b[1] - p[1]) * M_LAT;
      const vx = bx - ax, vy = by - ay;
      const largo = vx * vx + vy * vy;
      const t = largo ? Math.min(1, Math.max(0, -(ax * vx + ay * vy) / largo)) : 0;
      const qx = ax + t * vx, qy = ay + t * vy;
      const d = Math.hypot(qx, qy);
      if (!mejor || d < mejor.d) mejor = { d, q: [p[0] + qx / kx, p[1] + qy / M_LAT] };
    }
  }
  if (!mejor) return p;
  // Hasta dónde se considera que la persona va por la línea: según la precisión, entre 12 y 30 m.
  const limite = Math.min(30, Math.max(12, precision * 1.5));
  if (mejor.d >= limite) return p;
  const f = 0.6 * (1 - mejor.d / limite);
  return [p[0] + (mejor.q[0] - p[0]) * f, p[1] + (mejor.q[1] - p[1]) * f];
}
