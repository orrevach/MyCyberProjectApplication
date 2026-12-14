/* Isometric projection + shading helpers for the procedural product renders. */

export type V2 = [number, number];
export type V3 = [number, number, number];

const C = Math.cos(Math.PI / 6); // 0.866
const S = 0.5;

export interface Ctx {
  s: number;
  ox: number;
  oy: number;
  uid: string;
  base: string;
  /** Project a world point to screen space. */
  P: (x: number, y: number, z: number) => V2;
  /** Project a world direction vector (no translation). */
  V: (x: number, y: number, z: number) => V2;
  id: (name: string) => string;
}

export function makeCtx(base: string, uid: string, s = 16, ox = 200, oy = 262): Ctx {
  let counter = 0;
  return {
    s,
    ox,
    oy,
    uid,
    base,
    P: (x, y, z) => [ox + (x - y) * C * s, oy + (x + y) * S * s - z * s],
    V: (x, y, z) => [(x - y) * C * s, (x + y) * S * s - z * s],
    id: (name) => `${uid}-${name}-${counter++}`,
  };
}

/** Circle → isometric ellipse radii. */
export const isoRadii = (r: number, s: number): V2 => [r * Math.SQRT2 * C * s, r * Math.SQRT2 * S * s];

/* ------------------------------ colour ------------------------------ */

const hexToRgb = (hex: string): V3 => {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/./g, (c) => c + c) : h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const toHex = ([r, g, b]: V3) =>
  '#' + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');

export function mix(a: string, b: string, t: number): string {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  return toHex([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]);
}

export const luminance = (hex: string) => {
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

/** Brightness `b` of ~0.77 returns the base colour; higher lightens, lower darkens. */
export function shade(base: string, b: number): string {
  const lum = luminance(base);
  if (b >= 0.77) return mix(base, '#ffffff', Math.min(1, (b - 0.77) * (lum < 0.2 ? 1.1 : 1.6)));
  return mix(base, '#000000', Math.min(1, (0.77 - b) * (lum > 0.8 ? 1.05 : 1.4)));
}

/* ------------------------------ lighting ------------------------------ */

const L: V3 = (() => {
  const v: V3 = [0.25, 0.55, 0.8];
  const len = Math.hypot(...v);
  return [v[0] / len, v[1] / len, v[2] / len];
})();

export const brightness = (n: V3) => {
  const len = Math.hypot(...n) || 1;
  return 0.5 + 0.5 * ((n[0] * L[0] + n[1] * L[1] + n[2] * L[2]) / len);
};

export const faceColor = (base: string, n: V3) => shade(base, brightness(n));

/** Faces whose normal points toward the viewer (iso view direction is (1,1,1)). */
export const isVisible = (n: V3) => n[0] + n[1] + n[2] > 1e-6;

export const depth = (pts: V3[]) => pts.reduce((sum, p) => sum + p[0] + p[1] + p[2], 0) / pts.length;

export const pathOf = (pts: V2[]) =>
  pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(2)},${p[1].toFixed(2)}`).join('') + 'Z';

/** SVG matrix that maps 2D decal coords onto a 3D plane (origin o, axes u → x, v → y). */
export function faceMatrix(ctx: Ctx, o: V3, u: V3, v: V3): string {
  const [e, f] = ctx.P(...o);
  const [a, b] = ctx.V(...u);
  const [c, d] = ctx.V(...v);
  return `matrix(${a.toFixed(4)},${b.toFixed(4)},${c.toFixed(4)},${d.toFixed(4)},${e.toFixed(2)},${f.toFixed(2)})`;
}

/* ------------------------------ profiles ------------------------------ */

export const rect = (x0: number, y0: number, x1: number, y1: number): V2[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

export const polygon = (n: number, r: number, cx = 0, cy = 0, rot = 0): V2[] =>
  Array.from({ length: n }, (_, i) => {
    const a = rot + (i / n) * Math.PI * 2;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as V2;
  });

export function gearProfile(teeth: number, rOuter: number, rInner: number, rot = 0): V2[] {
  const pts: V2[] = [];
  for (let i = 0; i < teeth; i++) {
    const a0 = rot + (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const at = (f: number, r: number): V2 => [r * Math.cos(a0 + step * f), r * Math.sin(a0 + step * f)];
    pts.push(at(0, rInner), at(0.12, rOuter), at(0.45, rOuter), at(0.57, rInner));
  }
  return pts;
}

export const signedArea = (pts: V2[]) =>
  pts.reduce((a, p, i) => {
    const q = pts[(i + 1) % pts.length];
    return a + p[0] * q[1] - q[0] * p[1];
  }, 0) / 2;

/** Deterministic pseudo-random for stable procedural layouts. */
export function seeded(seed: number) {
  let t = seed;
  return () => {
    t = (t * 16807) % 2147483647;
    return (t - 1) / 2147483646;
  };
}
