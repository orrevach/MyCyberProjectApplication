import type { ReactNode } from 'react';
import {
  depth,
  faceColor,
  faceMatrix,
  isoRadii,
  isVisible,
  luminance,
  pathOf,
  shade,
  signedArea,
  type Ctx,
  type V2,
  type V3,
} from './geometry';

type Axis = 'x' | 'y' | 'z';

const to3 = (axis: Axis, [u, v]: V2, w: number): V3 =>
  axis === 'z' ? [u, v, w] : axis === 'x' ? [w, u, v] : [u, w, v];
const dir3 = (axis: Axis, [u, v]: V2): V3 => (axis === 'z' ? [u, v, 0] : axis === 'x' ? [0, u, v] : [u, 0, v]);
const axisVec = (axis: Axis): V3 => (axis === 'z' ? [0, 0, 1] : axis === 'x' ? [1, 0, 0] : [0, 1, 0]);

const LAYER = 0.3;

const lineColor = (base: string) => (luminance(base) < 0.25 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.075)');

/** Horizontal print-layer lines across a (roughly vertical) planar face. */
function layerLines(ctx: Ctx, pts: V3[], n: V3): string {
  const len = Math.hypot(...n) || 1;
  if (Math.abs(n[2] / len) > 0.35) return '';
  const zs = pts.map((p) => p[2]);
  const zmin = Math.min(...zs);
  const zmax = Math.max(...zs);
  let d = '';
  for (let z = Math.ceil(zmin / LAYER) * LAYER; z < zmax - 1e-6; z += LAYER) {
    const hits: V3[] = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      const q = pts[(i + 1) % pts.length];
      if ((p[2] - z) * (q[2] - z) < 0) {
        const t = (z - p[2]) / (q[2] - p[2]);
        hits.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, z]);
      }
    }
    if (hits.length >= 2) {
      const a = ctx.P(...hits[0]);
      const b = ctx.P(...hits[1]);
      d += `M${a[0].toFixed(1)},${a[1].toFixed(1)}L${b[0].toFixed(1)},${b[1].toFixed(1)}`;
    }
  }
  return d;
}

interface Face {
  pts: V3[];
  n: V3;
}

function FaceList({ ctx, faces, color, lines }: { ctx: Ctx; faces: Face[]; color: string; lines: boolean }) {
  const sorted = [...faces].sort((a, b) => depth(a.pts) - depth(b.pts));
  const lc = lineColor(color);
  return (
    <>
      {sorted.map((f, i) => {
        const d = pathOf(f.pts.map((p) => ctx.P(...p)));
        const ll = lines ? layerLines(ctx, f.pts, f.n) : '';
        return (
          <g key={i}>
            <path d={d} fill={faceColor(color, f.n)} stroke={faceColor(color, f.n)} strokeWidth={0.6} strokeLinejoin="round" />
            {ll && <path d={ll} stroke={lc} strokeWidth={0.7} fill="none" />}
          </g>
        );
      })}
    </>
  );
}

export interface PrismProps {
  ctx: Ctx;
  profile: V2[];
  axis?: Axis;
  from: number;
  to: number;
  color: string;
  holes?: V2[][];
  /** Axis value of the floor inside holes (omit for through-holes). */
  floor?: number;
  lines?: boolean;
  children?: ReactNode;
}

/** An extruded polygon, optionally with pockets/holes cut into its end cap. */
export function Prism({ ctx, profile, axis = 'z', from, to, color, holes = [], floor, lines = true }: PrismProps) {
  const ccw = signedArea(profile) > 0;
  const sides: Face[] = [];
  profile.forEach((p, i) => {
    const q = profile[(i + 1) % profile.length];
    const du = q[0] - p[0];
    const dv = q[1] - p[1];
    const n = dir3(axis, ccw ? [dv, -du] : [-dv, du]);
    if (!isVisible(n)) return;
    sides.push({ pts: [to3(axis, p, from), to3(axis, q, from), to3(axis, q, to), to3(axis, p, to)], n });
  });

  const capN = axisVec(axis);
  const capPath =
    pathOf(profile.map((p) => ctx.P(...to3(axis, p, to)))) +
    holes.map((h) => pathOf(h.map((p) => ctx.P(...to3(axis, p, to))))).join('');

  return (
    <g>
      <FaceList ctx={ctx} faces={sides} color={color} lines={lines} />
      {holes.map((hole, hi) => {
        const hccw = signedArea(hole) > 0;
        const bottom = floor ?? from;
        const walls: Face[] = [];
        hole.forEach((p, i) => {
          const q = hole[(i + 1) % hole.length];
          const du = q[0] - p[0];
          const dv = q[1] - p[1];
          // inward-facing normal (opposite of the hole outline's outward normal)
          const n = dir3(axis, hccw ? [-dv, du] : [dv, -du]);
          if (!isVisible(n)) return;
          walls.push({ pts: [to3(axis, p, bottom), to3(axis, q, bottom), to3(axis, q, to), to3(axis, p, to)], n });
        });
        const clipId = ctx.id('hole');
        const opening = pathOf(hole.map((p) => ctx.P(...to3(axis, p, to))));
        return (
          <g key={hi}>
            <clipPath id={clipId}>
              <path d={opening} />
            </clipPath>
            <g clipPath={`url(#${clipId})`}>
              {floor !== undefined && (
                <path d={pathOf(hole.map((p) => ctx.P(...to3(axis, p, floor))))} fill={shade(color, 0.42)} />
              )}
              <FaceList ctx={ctx} faces={walls.map((w) => ({ ...w, n: w.n }))} color={shade(color, 0.66)} lines={lines} />
            </g>
          </g>
        );
      })}
      <path d={capPath} fillRule="evenodd" fill={faceColor(color, capN)} stroke={faceColor(color, capN)} strokeWidth={0.5} strokeLinejoin="round" />
    </g>
  );
}

/** Convenience: an axis-aligned box. */
export function Box({
  ctx,
  x,
  y,
  z,
  w,
  d,
  h,
  color,
  lines,
}: {
  ctx: Ctx;
  x: number;
  y: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
  lines?: boolean;
}) {
  return (
    <Prism
      ctx={ctx}
      profile={[
        [x, y],
        [x + w, y],
        [x + w, y + d],
        [x, y + d],
      ]}
      from={z}
      to={z + h}
      color={color}
      lines={lines}
    />
  );
}

export interface LatheProps {
  ctx: Ctx;
  at?: V2;
  /** [radius, z] pairs, ascending z. */
  profile: Array<[number, number]>;
  color: string;
  /** Wall thickness for open-topped vessels. */
  open?: number;
  ribs?: { count: number; twist: number };
  glow?: boolean;
  lines?: boolean;
}

/** A surface of revolution (vases, lamps, discs) with gradient shading. */
export function Lathe({ ctx, at = [0, 0], profile, color, open, ribs, glow, lines = true }: LatheProps) {
  const gid = ctx.id('lathe');
  const pts = profile.map(([r, z]) => {
    const [cx, cy] = ctx.P(at[0], at[1], z);
    const [rx, ry] = isoRadii(r, ctx.s);
    return { cx, cy, rx, ry, r, z };
  });
  const first = pts[0];
  const last = pts[pts.length - 1];
  const left = pts.map((p) => `${(p.cx - p.rx).toFixed(2)},${p.cy.toFixed(2)}`);
  const right = pts.map((p) => `${(p.cx + p.rx).toFixed(2)},${p.cy.toFixed(2)}`);
  const body =
    `M${left[left.length - 1]}L${[...left].reverse().join('L')}` +
    `A${first.rx},${first.ry} 0 0 0 ${right[0]}` +
    `L${right.join('L')}` +
    `A${last.rx},${last.ry} 0 0 0 ${left[left.length - 1]}Z`;

  const maxRx = Math.max(...pts.map((p) => p.rx));
  const x0 = first.cx - maxRx;
  const x1 = first.cx + maxRx;

  const interp = (z: number) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      if (z >= a.z && z <= b.z) {
        const t = (z - a.z) / (b.z - a.z || 1);
        return { cx: a.cx + (b.cx - a.cx) * t, cy: a.cy + (b.cy - a.cy) * t, rx: a.rx + (b.rx - a.rx) * t, ry: a.ry + (b.ry - a.ry) * t };
      }
    }
    return last;
  };

  let layerPath = '';
  if (lines) {
    for (let z = Math.ceil(first.z / LAYER) * LAYER; z < last.z - 1e-6; z += LAYER) {
      const p = interp(z);
      layerPath += `M${(p.cx - p.rx).toFixed(1)},${p.cy.toFixed(1)}A${p.rx.toFixed(1)},${p.ry.toFixed(1)} 0 0 0 ${(p.cx + p.rx).toFixed(1)},${p.cy.toFixed(1)}`;
    }
  }

  let ribPath = '';
  let ribShadow = '';
  if (ribs) {
    const H = last.z - first.z;
    for (let k = 0; k < ribs.count; k++) {
      const theta0 = (k / ribs.count) * Math.PI * 2;
      let d = '';
      let pen = false;
      for (let j = 0; j <= 48; j++) {
        const z = first.z + (H * j) / 48;
        const p = interp(z);
        const th = theta0 + (ribs.twist * j) / 48;
        const front = Math.sin(th) > 0.05;
        if (!front) {
          pen = false;
          continue;
        }
        const x = p.cx + p.rx * Math.cos(th);
        const y = p.cy + p.ry * Math.sin(th);
        d += `${pen ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
        pen = true;
      }
      if (k % 2) ribShadow += d;
      else ribPath += d;
    }
  }

  const top = last;
  const lum = luminance(color);
  return (
    <g>
      <defs>
        {glow ? (
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x0} x2={x1} y1="0" y2="0">
            <stop offset="0" stopColor={shade(color, 0.86)} />
            <stop offset="0.38" stopColor="#fff6e3" />
            <stop offset="0.62" stopColor="#ffe9c2" />
            <stop offset="1" stopColor={shade(color, 0.62)} />
          </linearGradient>
        ) : (
          <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={x0} x2={x1} y1="0" y2="0">
            <stop offset="0" stopColor={shade(color, 0.86)} />
            <stop offset="0.28" stopColor={shade(color, lum < 0.2 ? 0.95 : 0.92)} />
            <stop offset="0.55" stopColor={shade(color, 0.74)} />
            <stop offset="1" stopColor={shade(color, 0.5)} />
          </linearGradient>
        )}
      </defs>
      <path d={body} fill={`url(#${gid})`} />
      {layerPath && <path d={layerPath} fill="none" stroke={glow ? 'rgba(160,90,20,0.10)' : lineColor(color)} strokeWidth={0.7} />}
      {ribPath && <path d={ribPath} fill="none" stroke={glow ? 'rgba(170,100,30,0.22)' : 'rgba(255,255,255,0.22)'} strokeWidth={1.1} />}
      {ribShadow && <path d={ribShadow} fill="none" stroke={glow ? 'rgba(150,80,10,0.18)' : 'rgba(0,0,0,0.16)'} strokeWidth={1.1} />}
      <ellipse cx={top.cx} cy={top.cy} rx={top.rx} ry={top.ry} fill={glow ? '#fff3d9' : shade(color, 0.93)} />
      {open !== undefined && (
        <ellipse
          cx={top.cx}
          cy={top.cy + 0.6}
          rx={Math.max(1, top.rx - open * ctx.s * 1.22)}
          ry={Math.max(1, top.ry - open * ctx.s * 0.7)}
          fill={shade(color, 0.36)}
        />
      )}
    </g>
  );
}

/** Children drawn on an arbitrary 3D plane (o + x·u + y·v). */
export function Decal({ ctx, o, u, v, children }: { ctx: Ctx; o: V3; u: V3; v: V3; children: ReactNode }) {
  return <g transform={faceMatrix(ctx, o, u, v)}>{children}</g>;
}

export function GroundShadow({ ctx, r, at = [0, 0], opacity = 0.32 }: { ctx: Ctx; r: number; at?: V2; opacity?: number }) {
  const gid = ctx.id('shadow');
  const [cx, cy] = ctx.P(at[0], at[1], 0);
  const [rx, ry] = isoRadii(r, ctx.s);
  return (
    <g>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0" stopColor="#000" stopOpacity={opacity} />
          <stop offset="0.55" stopColor="#000" stopOpacity={opacity * 0.45} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={cy + 4} rx={rx * 1.25} ry={ry * 1.25} fill={`url(#${gid})`} />
    </g>
  );
}

/** Clip children to a pocket opening (polygon at height z) — for objects resting inside a tray. */
export function Clip({ ctx, poly, z, children }: { ctx: Ctx; poly: V2[]; z: number; children: ReactNode }) {
  const id = ctx.id('clip');
  return (
    <g>
      <clipPath id={id}>
        <path d={pathOf(poly.map(([x, y]) => ctx.P(x, y, z)))} />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </g>
  );
}
