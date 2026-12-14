import type { ReactNode } from 'react';
import type { ArtShape, ArtSpec } from '../../commerce/types';
import { gearProfile, luminance, mix, polygon, rect, seeded, shade, type Ctx, type V2 } from './geometry';
import { Box, Clip, Decal, GroundShadow, Lathe, Prism } from './primitives';

interface ShapeDef {
  s: number;
  oy: number;
  shadow: number;
  render: (ctx: Ctx, spec: ArtSpec) => ReactNode;
  /** Atmosphere drawn behind the object and excluded from auto-framing. */
  backdrop?: (ctx: Ctx) => ReactNode;
}

const FONT = "'Space Grotesk Variable', 'Heebo Variable', system-ui, sans-serif";
const DARK = '#1b1c20';
const contrast = (base: string) => (luminance(base) > 0.55 ? mix(base, '#000000', 0.72) : mix(base, '#ffffff', 0.8));

/* A device (phone / tablet) screen drawn in decal space. */
function Device({ w, h, r, glyph, screen }: { w: number; h: number; r: number; glyph?: ReactNode; screen: string }) {
  return (
    <g>
      <rect x={-w / 2 + 0.08} y={0.12} width={w} height={h} rx={r} fill="rgba(0,0,0,0.35)" />
      <rect x={-w / 2} y={0} width={w} height={h} rx={r} fill="#121317" />
      <rect x={-w / 2 + 0.18} y={0.18} width={w - 0.36} height={h - 0.36} rx={r * 0.8} fill={`url(#${screen})`} />
      <path d={`M${-w / 2 + 0.3},${h * 0.5} L${w / 2 - 0.3},${h * 0.1} L${w / 2 - 0.3},${h * 0.32} L${-w / 2 + 0.3},${h * 0.78} Z`} fill="rgba(255,255,255,0.05)" />
      {glyph}
    </g>
  );
}

/* ------------------------------------------------------------------ */

const phoneStand = (tablet: boolean): ShapeDef => ({
  s: tablet ? 13 : 17,
  oy: tablet ? 300 : 282,
  shadow: tablet ? 5 : 4.4,
  render: (ctx, spec) => {
    const c = ctx.base;
    const half = tablet ? 5 : 3.4;
    const top = tablet ? 11 : 9.2;
    const back = tablet ? -3.6 : -2.6;
    const slope: V2 = [1.2 - back, top - 0.7];
    const len = Math.hypot(...slope);
    const v: [number, number, number] = [0, (1.2 - back) / len, -(top - 0.7) / len];
    const n: [number, number, number] = [0, (top - 0.7) / len, (1.2 - back) / len];
    return (
      <>
        {tablet && (
          <Prism ctx={ctx} axis="x" profile={[[-1.4, 7.2], [-5.6, 0], [-4.8, 0], [-0.7, 7]]} from={-0.6} to={0.6} color={shade(c, 0.6)} />
        )}
        <Box ctx={ctx} x={-half - 0.6} y={-3.2} z={0} w={half * 2 + 1.2} d={6.2} h={0.7} color={c} />
        <Prism
          ctx={ctx}
          axis="x"
          profile={[[1.2, 0.7], [back, top], [back - 0.8, top - 0.25], [0.3, 0.7]]}
          from={-half}
          to={half}
          color={c}
        />
        <Decal
          ctx={ctx}
          o={[0, back + n[1] * 0.3 + v[1] * 0.4, top + n[2] * 0.3 + v[2] * 0.4]}
          u={[1, 0, 0]}
          v={v}
        >
          <Device
            screen={`${ctx.uid}-screen`}
            w={tablet ? 8.8 : 4.4}
            h={len - (tablet ? 1.6 : 1.2)}
            r={tablet ? 0.7 : 0.6}
            glyph={
              <g fontFamily={FONT} fill="#fff" textAnchor="middle">
                <text x={0} y={len * 0.32} fontSize={tablet ? 1.6 : 1.1} fontWeight={300} opacity={0.92}>
                  {spec.text ?? '09:41'}
                </text>
                <rect x={tablet ? -2.6 : -1.3} y={len * 0.42} width={tablet ? 5.2 : 2.6} height={0.18} rx={0.09} fill="#ff5b1f" opacity={0.9} />
              </g>
            }
          />
        </Decal>
        <Box ctx={ctx} x={-half} y={1.15} z={0.7} w={half * 2} d={0.9} h={0.9} color={c} />
      </>
    );
  },
});

const headphoneStand: ShapeDef = {
  s: 14.5,
  oy: 318,
  shadow: 3.6,
  render: (ctx) => {
    const c = ctx.base;
    const arc = (r: number, from: number, to: number, cz: number) =>
      Array.from({ length: 19 }, (_, i) => {
        const a = from + ((to - from) * i) / 18;
        return [r * Math.cos(a), cz + r * Math.sin(a)] as V2;
      });
    const cz = 9.4;
    const outer = arc(3.7, Math.PI * 1.08, -Math.PI * 0.08, cz);
    const inner = arc(3.0, -Math.PI * 0.08, Math.PI * 1.08, cz);
    return (
      <>
        <Lathe ctx={ctx} profile={[[3.5, 0], [3.5, 0.5], [3.1, 0.85]]} color={c} />
        <Box ctx={ctx} x={-0.55} y={-0.55} z={0.85} w={1.1} d={1.1} h={11.6} color={c} />
        <Prism ctx={ctx} axis="y" profile={[...outer, ...inner]} from={-0.9} to={0.9} color={c} />
        <Decal ctx={ctx} o={[0, 1.05, 0]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <path d="M-4.15,-9.4 A4.15,4.15 0 0 1 4.15,-9.4" fill="none" stroke={DARK} strokeWidth={0.75} strokeLinecap="round" />
          <path d="M-3.9,-9.9 A3.9,3.9 0 0 1 3.9,-9.9" fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth={0.14} />
          {[-1, 1].map((sx) => (
            <g key={sx}>
              <rect x={sx * 4.15 - 0.95} y={-8.8} width={1.9} height={3.6} rx={0.9} fill="#24252a" />
              <rect x={sx * 4.15 - 0.95 + (sx > 0 ? 0 : 0.95)} y={-8.5} width={0.95} height={3} rx={0.45} fill="#33343a" />
              <rect x={sx * 4.15 - 0.15} y={-9.6} width={0.3} height={1.2} fill="#2c2d32" />
            </g>
          ))}
        </Decal>
      </>
    );
  },
};

const vase: ShapeDef = {
  s: 16,
  oy: 318,
  shadow: 3.4,
  render: (ctx) => {
    const profile: Array<[number, number]> = Array.from({ length: 27 }, (_, i) => {
      const z = (i / 26) * 13.2;
      const t = z / 13.2;
      const r = 2.1 + 1.0 * Math.sin(t * Math.PI * 1.25 + 0.35) + (t > 0.94 ? 0.15 : 0);
      return [r, z];
    });
    return <Lathe ctx={ctx} profile={profile} color={ctx.base} open={0.22} ribs={{ count: 16, twist: 2.2 }} />;
  },
};

const lampGlow = (column: boolean) => (ctx: Ctx) => {
  const glowId = ctx.id('glow');
  const [gx, gy] = ctx.P(0, 0, column ? 7 : 5.5);
  return (
    <g>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor="#ffcf7a" stopOpacity="0.55" />
          <stop offset="0.5" stopColor="#ffb347" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx={gx} cy={gy} r={column ? 150 : 165} fill={`url(#${glowId})`} />
    </g>
  );
};

const lamp = (column: boolean): ShapeDef => ({
  s: 15,
  oy: 316,
  shadow: 3.8,
  backdrop: lampGlow(column),
  render: (ctx) => {
    const shadeProfile: Array<[number, number]> = column
      ? [[2.2, 0.9], [2.3, 4], [2.3, 10], [2.2, 14]]
      : Array.from({ length: 21 }, (_, i) => {
          const t = i / 20;
          return [3.7 * (1 - 0.6 * Math.pow(t, 1.5)) + 0.35 * Math.sin(t * Math.PI), 1.2 + t * 10] as [number, number];
        });
    return (
      <>
        <Lathe ctx={ctx} profile={[[column ? 2.5 : 2.3, 0], [column ? 2.5 : 2.3, 0.9], [2.1, 1.2]]} color={shade(ctx.base, 0.5)} />
        <Lathe ctx={ctx} profile={shadeProfile} color={ctx.base} glow ribs={{ count: column ? 30 : 22, twist: column ? 0 : 1.3 }} />
      </>
    );
  },
});

/* A gamepad silhouette in decal space, centred on (0,0). */
function Gamepad({ body, accent }: { body: string; accent: string }) {
  return (
    <g>
      <path
        d="M-2.2,-1.5 C-1.2,-1.9 1.2,-1.9 2.2,-1.5 C3,-1.2 3.3,0.4 3.3,1.3 C3.3,2.2 2.6,2.5 2.1,2 L1.4,1.2 C0.6,1 -0.6,1 -1.4,1.2 L-2.1,2 C-2.6,2.5 -3.3,2.2 -3.3,1.3 C-3.3,0.4 -3,-1.2 -2.2,-1.5 Z"
        fill={body}
      />
      <path d="M-2.1,-1.35 C-1.1,-1.7 1.1,-1.7 2.1,-1.35" stroke="rgba(255,255,255,0.25)" strokeWidth={0.12} fill="none" />
      <circle cx={-1} cy={0.35} r={0.45} fill={shade(body, 0.45)} />
      <circle cx={0.6} cy={0.75} r={0.45} fill={shade(body, 0.45)} />
      <path d="M-2.1,-0.5h0.7v-0.25h0.25v0.25h0.25v0.25h-0.25v0.25h-0.25v-0.25h-0.7z" fill={shade(body, 0.45)} />
      {[[1.9, -0.75], [2.35, -0.35], [1.45, -0.35], [1.9, 0.05]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={0.17} fill={i === 0 ? accent : shade(body, 0.5)} />
      ))}
    </g>
  );
}

const controllerStand: ShapeDef = {
  s: 15,
  oy: 318,
  shadow: 4.6,
  render: (ctx) => {
    const c = ctx.base;
    return (
      <>
        <Box ctx={ctx} x={-4.4} y={-3} z={0} w={8.8} d={6} h={0.8} color={c} />
        <Box ctx={ctx} x={-1} y={-3} z={0.8} w={2} d={1.3} h={11.6} color={c} />
        <Box ctx={ctx} x={-3.9} y={-1.7} z={3.6} w={7.8} d={3.6} h={0.55} color={c} />
        <Box ctx={ctx} x={-3.9} y={1.5} z={4.15} w={7.8} d={0.4} h={0.6} color={c} />
        <Decal ctx={ctx} o={[0, 0.8, 6.3]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <Gamepad body="#202126" accent="#ff5b1f" />
        </Decal>
        <Box ctx={ctx} x={-3.9} y={-1.7} z={8.3} w={7.8} d={3} h={0.55} color={c} />
        <Box ctx={ctx} x={-3.9} y={0.9} z={8.85} w={7.8} d={0.4} h={0.6} color={c} />
        <Decal ctx={ctx} o={[0, 0.2, 11]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <Gamepad body="#ecebe6" accent="#2f5bea" />
        </Decal>
      </>
    );
  },
};

const cableBlock: ShapeDef = {
  s: 16,
  oy: 262,
  shadow: 5,
  render: (ctx, spec) => {
    const c = ctx.base;
    const n = spec.variant ?? 4;
    const rack = n >= 6;
    const H = rack ? 2.2 : 2.6;
    const xs = Array.from({ length: n }, (_, i) => -4.2 + (8.4 * (i + 0.5)) / n);
    if (rack) {
      const slots = xs.map((x) => rect(x - 0.3, -1.4, x + 0.3, 1.4));
      return (
        <>
          <Prism ctx={ctx} profile={rect(-5, -2, 5, 2)} from={0} to={H} color={c} holes={slots} floor={0.6} />
          {xs.map((x, i) => (
            <g key={i}>
              <Box ctx={ctx} x={x - 0.24} y={-1.3} z={H} w={0.48} d={2.6} h={2.4 + (i % 3) * 0.25} color={i % 4 === 1 ? '#c3283b' : '#2a2b30'} lines={false} />
            </g>
          ))}
        </>
      );
    }
    const holes = xs.map((x) => polygon(18, 0.55, x, -0.2));
    const cables = ['#f2f2ef', '#2a2b30', '#9aa0a8', '#f2f2ef'];
    return (
      <>
        <Prism ctx={ctx} profile={rect(-5, -2, 5, 2)} from={0} to={H} color={c} holes={holes} floor={0.5} />
        {xs.map((x, i) => {
          const a = ctx.P(x, -0.2, H - 0.2);
          const b = ctx.P(x, -0.2, H + 1.6);
          const d = ctx.P(x + 0.4, 3.2, H + 1.0);
          const e = ctx.P(x + 0.8, 5.4, 0.2);
          const path = `M${a[0]},${a[1]} C${b[0]},${b[1]} ${d[0]},${d[1]} ${e[0]},${e[1]}`;
          return (
            <g key={i} strokeLinecap="round" fill="none">
              <path d={path} stroke={shade(cables[i % 4], 0.55)} strokeWidth={6.5} />
              <path d={path} stroke={cables[i % 4]} strokeWidth={5} />
              <path d={path} stroke="rgba(255,255,255,0.35)" strokeWidth={1.2} transform="translate(-1,-1)" />
            </g>
          );
        })}
      </>
    );
  },
};

const organizer: ShapeDef = {
  s: 14,
  oy: 250,
  shadow: 6.2,
  render: (ctx, spec) => {
    const c = ctx.base;
    const v = spec.variant ?? 5;
    if (v === 2) {
      return (
        <>
          <Prism ctx={ctx} profile={rect(-5.4, -3, 5.4, 3)} from={0} to={1.6} color={c} holes={[rect(-5, -2.6, 1.2, 2.6), rect(1.6, -2.6, 5, 2.6)]} floor={0.4} />
          <Clip ctx={ctx} poly={rect(-5, -2.6, 1.2, 2.6)} z={1.6}>
            <Lathe ctx={ctx} at={[-2.2, -0.2]} profile={[[1.15, 0.4], [1.15, 0.75], [1.0, 0.85]]} color="#c9a14a" lines={false} />
          </Clip>
          <Clip ctx={ctx} poly={rect(1.6, -2.6, 5, 2.6)} z={1.6}>
            <Box ctx={ctx} x={2.4} y={-1.6} z={0.4} w={1.8} d={3} h={0.5} color="#2a2b30" lines={false} />
          </Clip>
        </>
      );
    }
    const holes =
      v === 3
        ? [rect(-5.6, -3.1, -2, 3.1), rect(-1.6, -3.1, 2, 3.1), rect(2.4, -3.1, 5.6, 3.1)]
        : [
            rect(-5.6, -3.1, -2.2, -0.2),
            rect(-5.6, 0.2, -2.2, 3.1),
            rect(-1.8, -3.1, 2.2, 3.1),
            rect(2.6, -3.1, 5.6, -0.2),
            rect(2.6, 0.2, 5.6, 3.1),
          ];
    return (
      <>
        <Prism ctx={ctx} profile={rect(-6, -3.5, 6, 3.5)} from={0} to={2.4} color={c} holes={holes} floor={0.4} />
        {v === 5 && (
          <>
            <Box ctx={ctx} x={-1.2} y={-1.6} z={2.4} w={2.8} d={2.8} h={0.6} color="#ffd84d" lines={false} />
            <Box ctx={ctx} x={-1.2} y={-1.6} z={3.0} w={2.8} d={2.8} h={0.12} color="#ffe27a" lines={false} />
            <Clip ctx={ctx} poly={rect(2.6, 0.2, 5.6, 3.1)} z={2.4}>
              <Lathe ctx={ctx} at={[4.1, 1.6]} profile={[[0.9, 0.4], [0.9, 1.4]]} color="#9aa0a8" lines={false} />
            </Clip>
          </>
        )}
        {v === 3 &&
          [-3.8, 0.2, 4].map((x, i) => (
            <Box key={i} ctx={ctx} x={x - 0.3} y={-0.3} z={2.4} w={0.6} d={0.6} h={1.4 + i * 0.3} color={['#ff5b1f', '#1c1d21', '#2f5bea'][i]} lines={false} />
          ))}
      </>
    );
  },
};

const tag: ShapeDef = {
  s: 22,
  oy: 300,
  shadow: 2.6,
  render: (ctx, spec) => {
    const c = ctx.base;
    const hex = (spec.variant ?? 6) === 6;
    const r = 2.9;
    const zc = hex ? r * 0.866 : 1.9;
    const outline: V2[] = hex
      ? polygon(6, r, 0, zc, 0)
      : [[-2.6, 0], [2.6, 0], [2.9, 0.4], [2.9, 3.4], [2.6, 3.8], [-2.6, 3.8], [-2.9, 3.4], [-2.9, 0.4]];
    const holeZ = hex ? zc + 1.6 : 3.1;
    const holeX = hex ? 0 : -2.1;
    return (
      <>
        <Prism ctx={ctx} axis="y" profile={outline} from={-0.3} to={0.3} color={c} holes={[polygon(16, 0.42, holeX, holeZ)]} />
        <Decal ctx={ctx} o={[holeX, 0, holeZ + 1.05]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <ellipse cx={0} cy={0} rx={0.5} ry={1.2} fill="none" stroke="#8d929b" strokeWidth={0.2} />
          <ellipse cx={0} cy={0} rx={0.5} ry={1.2} fill="none" stroke="#d9dce1" strokeWidth={0.08} transform="translate(-0.05,-0.05)" />
        </Decal>
        <Decal ctx={ctx} o={[0, 0.31, zc]} u={[1, 0, 0]} v={[0, 0, -1]}>
          {spec.text ? (
            <g fontFamily={FONT} fontWeight={700} textAnchor="middle" fontSize={hex ? 1.25 : 1.6} letterSpacing={0.1}>
              <text x={0.05} y={hex ? 0.15 : 0.72} fill="rgba(0,0,0,0.25)">{spec.text}</text>
              <text x={0} y={hex ? 0.1 : 0.66} fill={contrast(c)}>{spec.text}</text>
            </g>
          ) : (
            <g>
              <rect x={-1.4} y={-0.3} width={2.8} height={0.7} rx={0.35} fill={shade(c, 0.4)} />
              <circle cx={0} cy={1.2} r={0.22} fill={shade(c, 0.4)} />
            </g>
          )}
        </Decal>
      </>
    );
  },
};

const planter: ShapeDef = {
  s: 17,
  oy: 300,
  shadow: 3.6,
  render: (ctx) => {
    const c = ctx.base;
    const outline = polygon(8, 3.4, 0, 0, Math.PI / 8);
    const [sx, sy] = ctx.P(0, 0, 4.4);
    const rnd = seeded(7);
    const leaves = Array.from({ length: 13 }, (_, i) => {
      const a = -Math.PI * 0.08 - (i / 12) * Math.PI * 0.84;
      const len = 46 + rnd() * 30 - Math.abs(Math.sin(a + Math.PI / 2)) * 4;
      return { a, len, w: 11 + rnd() * 5, depth: Math.sin(a) };
    }).sort((a, b) => b.depth - a.depth);
    return (
      <>
        <Prism ctx={ctx} profile={outline} from={0} to={4.6} color={c} holes={[polygon(8, 2.9, 0, 0, Math.PI / 8)]} floor={4.0} />
        <g>
          {leaves.map((l, i) => {
            const ex = sx + Math.cos(l.a) * l.len;
            const ey = sy + Math.sin(l.a) * l.len * 0.95;
            const nx = -Math.sin(l.a) * l.w;
            const ny = Math.cos(l.a) * l.w * 0.6;
            const mx = (sx + ex) / 2;
            const my = (sy + ey) / 2;
            const col = i % 3 === 0 ? '#5f8c62' : i % 3 === 1 ? '#7fae7a' : '#4b7552';
            return (
              <g key={i}>
                <path d={`M${sx},${sy} Q${mx + nx},${my + ny} ${ex},${ey} Q${mx - nx},${my - ny} ${sx},${sy}Z`} fill={col} />
                <path d={`M${sx},${sy} Q${mx},${my} ${ex},${ey}`} stroke="rgba(255,255,255,0.18)" strokeWidth={1} fill="none" />
              </g>
            );
          })}
        </g>
      </>
    );
  },
};

const sculpture: ShapeDef = {
  s: 15,
  oy: 330,
  shadow: 3.4,
  render: (ctx, spec) => {
    const alt = spec.variant === 1;
    const N = alt ? 15 : 20;
    const h = alt ? 0.85 : 0.68;
    return (
      <>
        {Array.from({ length: N }, (_, i) => {
          const t = i / (N - 1);
          const size = alt ? 2.3 + 0.9 * Math.sin(t * Math.PI) : 2.3 + 0.7 * Math.sin(t * Math.PI * 0.9 + 0.2);
          const rot = i * (alt ? 0.15 : 0.0655 * 1.6);
          const profile = polygon(alt ? 6 : 4, size, 0, 0, rot + Math.PI / 4);
          return <Prism key={i} ctx={ctx} profile={profile} from={i * h} to={i * h + h} color={ctx.base} />;
        })}
      </>
    );
  },
};

const hexShelf: ShapeDef = {
  s: 13,
  oy: 300,
  shadow: 0,
  render: (ctx) => {
    const c = ctx.base;
    const r = 3.2;
    const frames: V2[] = [
      [-2.5, 3.2],
      [-2.5, 3.2 + r * Math.sqrt(3) + 0.2],
      [2.45, 3.2 + (r * Math.sqrt(3)) / 2 + 0.1],
    ];
    const innerBottom = 3.2 - (r - 0.5) * 0.866;
    return (
      <>
        {frames.map(([x, z], i) => (
          <g key={i}>
            <Prism ctx={ctx} axis="y" profile={polygon(6, r, x, z)} from={-1.5} to={1.5} color={c} holes={[polygon(6, r - 0.5, x, z)]} />
            {i === 0 && (
              <Lathe ctx={ctx} at={[x, -0.2]} profile={[[0.6, innerBottom], [0.95, innerBottom + 1], [0.55, innerBottom + 2.2], [0.62, innerBottom + 2.4]]} color="#c9a14a" open={0.1} lines={false} />
            )}
            {i === 2 && (
              <Box ctx={ctx} x={x - 1.6} y={-1} z={3.2 + (r * Math.sqrt(3)) / 2 + 0.1 - (r - 0.5) * 0.866} w={3.2} d={1.8} h={0.9} color="#2a2b30" lines={false} />
            )}
          </g>
        ))}
      </>
    );
  },
};

const pencilCup: ShapeDef = {
  s: 17,
  oy: 300,
  shadow: 3.2,
  render: (ctx) => {
    const c = ctx.base;
    const H = 6.6;
    const pencils = [
      { at: [-0.7, -0.9], tip: [-1.9, -1.4, 11.5], col: '#2a2b30' },
      { at: [0.4, -1.1], tip: [1.6, -2.6, 12.2], col: '#ff5b1f' },
      { at: [-0.1, -0.2], tip: [0.1, -0.4, 10.6], col: '#ecebe6' },
    ];
    return (
      <>
        <Prism ctx={ctx} profile={polygon(6, 3, 0, 0, Math.PI / 6)} from={0} to={H} color={c} holes={[polygon(6, 2.5, 0, 0, Math.PI / 6)]} floor={0.6} />
        {pencils.map((p, i) => {
          const a = ctx.P(p.at[0], p.at[1], H - 0.2);
          const b = ctx.P(p.tip[0], p.tip[1], p.tip[2]);
          const dx = b[0] - a[0];
          const dy = b[1] - a[1];
          const len = Math.hypot(dx, dy);
          const ang = (Math.atan2(dy, dx) * 180) / Math.PI;
          return (
            <g key={i} transform={`translate(${a[0]},${a[1]}) rotate(${ang})`}>
              <rect x={0} y={-5} width={len - 20} height={10} fill={p.col} />
              <rect x={0} y={-5} width={len - 20} height={3.2} fill="rgba(255,255,255,0.22)" />
              <rect x={0} y={2.2} width={len - 20} height={2.8} fill="rgba(0,0,0,0.15)" />
              <path d={`M${len - 20},-5 L${len},0 L${len - 20},5Z`} fill="#e7c9a0" />
              <path d={`M${len - 6},-1.5 L${len},0 L${len - 6},1.5Z`} fill="#2a2b30" />
            </g>
          );
        })}
      </>
    );
  },
};

const drawers: ShapeDef = {
  s: 13,
  oy: 262,
  shadow: 6,
  render: (ctx, spec) => {
    const c = ctx.base;
    if (spec.variant === 1) {
      const vents = Array.from({ length: 7 }, (_, i) => rect(-4.6 + i * 1.35, -1.3, -4.0 + i * 1.35, 1.3));
      const a = ctx.P(6.3, 0, 1.2);
      const b = ctx.P(8.5, 0.5, 0.6);
      const e = ctx.P(9.2, 4, 0.1);
      return (
        <>
          <Prism ctx={ctx} profile={rect(-6, -2.6, 6, 2.6)} from={0} to={4.4} color={c} holes={vents} floor={1.4} />
          <Decal ctx={ctx} o={[0, 2.61, 4.4]} u={[1, 0, 0]} v={[0, 0, -1]}>
            <rect x={-6} y={0.55} width={12} height={0.09} fill="rgba(0,0,0,0.25)" />
          </Decal>
          <Decal ctx={ctx} o={[6.01, 0, 4.4]} u={[0, -1, 0]} v={[0, 0, -1]}>
            <rect x={-1.2} y={2.5} width={2.4} height={1.3} rx={0.6} fill="rgba(0,0,0,0.55)" />
            <rect x={-2.6} y={0.55} width={5.2} height={0.09} fill="rgba(0,0,0,0.25)" />
          </Decal>
          <path d={`M${a[0]},${a[1]} Q${b[0]},${b[1]} ${e[0]},${e[1]}`} stroke="#1c1d21" strokeWidth={6} fill="none" strokeLinecap="round" />
        </>
      );
    }
    const tower = (x0: number, count: number, key: string) => {
      const H = count * 3;
      return (
        <g key={key}>
          <Box ctx={ctx} x={x0} y={-3} z={0} w={6} d={6} h={H} color={c} />
          <Decal ctx={ctx} o={[x0 + 3, 3.01, H]} u={[1, 0, 0]} v={[0, 0, -1]}>
            {Array.from({ length: count }, (_, i) => (
              <g key={i}>
                <rect x={-2.75} y={i * 3 + 0.25} width={5.5} height={2.5} rx={0.2} fill={shade(c, 0.82)} />
                <rect x={-2.75} y={i * 3 + 2.62} width={5.5} height={0.13} fill="rgba(0,0,0,0.12)" />
                <rect x={-1.2} y={i * 3 + 0.65} width={2.4} height={0.75} rx={0.12} fill={mix(c, '#ffffff', 0.55)} />
              </g>
            ))}
            {Array.from({ length: count - 1 }, (_, i) => (
              <rect key={i} x={-3} y={(i + 1) * 3 - 0.06} width={6} height={0.12} fill="rgba(0,0,0,0.35)" />
            ))}
          </Decal>
          {Array.from({ length: count }, (_, i) => (
            <Box key={i} ctx={ctx} x={x0 + 2} y={3} z={H - i * 3 - 2.3} w={2} d={0.45} h={0.45} color={shade(c, 0.6)} lines={false} />
          ))}
        </g>
      );
    };
    return (
      <>
        {tower(-6.2, spec.variant ?? 3, 'a')}
        {tower(0.2, 2, 'b')}
      </>
    );
  },
};

const nameplate: ShapeDef = {
  s: 17,
  oy: 252,
  shadow: 5.6,
  render: (ctx, spec) => {
    const c = ctx.base;
    const sy = 2.2;
    const sz = -2.6;
    const len = Math.hypot(sy, sz);
    const v: [number, number, number] = [0, sy / len, sz / len];
    return (
      <>
        <Prism ctx={ctx} axis="x" profile={[[1.6, 0], [-1.6, 0], [-1.6, 2.6], [-0.6, 2.6]]} from={-5.6} to={5.6} color={c} />
        <Decal ctx={ctx} o={[0, 0.5 + 0.02, 1.3 + 0.02]} u={[1, 0, 0]} v={v}>
          <g fontFamily={FONT} fontWeight={700} textAnchor="middle" fontSize={1.75} letterSpacing={0.35}>
            <text x={0.06} y={0.66} fill="rgba(0,0,0,0.28)">{spec.text ?? 'FORMA'}</text>
            <text x={0} y={0.6} fill={contrast(c)}>{spec.text ?? 'FORMA'}</text>
          </g>
        </Decal>
      </>
    );
  },
};

const gear: ShapeDef = {
  s: 18,
  oy: 236,
  shadow: 5,
  render: (ctx, spec) => {
    const c = ctx.base;
    const n = spec.variant ?? 12;
    const planets = n >= 12;
    return (
      <>
        <Prism ctx={ctx} profile={gearProfile(n, 4.8, 4.1)} from={0} to={1.3} color={c} holes={[planets ? polygon(48, 3.3) : polygon(6, 1.2)]} />
        {planets && (
          <Clip ctx={ctx} poly={polygon(48, 3.3)} z={1.3}>
            {[0, 2.09, 4.19].map((a, i) => (
              <Prism key={i} ctx={ctx} profile={gearProfile(9, 1.25, 1.0, a).map(([x, y]) => [x + Math.cos(a + 0.6) * 2.05, y + Math.sin(a + 0.6) * 2.05] as V2)} from={0} to={1.3} color={shade(c, 0.7)} />
            ))}
            <Prism ctx={ctx} profile={gearProfile(10, 1.05, 0.82)} from={0} to={1.3} color={mix(c, '#ffffff', 0.15)} holes={[polygon(6, 0.35)]} />
          </Clip>
        )}
      </>
    );
  },
};

const puck: ShapeDef = {
  s: 15,
  oy: 312,
  shadow: 3.4,
  render: (ctx) => {
    const c = ctx.base;
    return (
      <>
        <Lathe ctx={ctx} profile={[[3.1, 0], [3.1, 0.6], [2.8, 0.9]]} color={c} />
        <Box ctx={ctx} x={-0.6} y={-0.5} z={0.9} w={1.2} d={1} h={6} color={c} />
        <Prism ctx={ctx} axis="y" profile={polygon(32, 2.2, 0, 8.2)} from={-0.6} to={0.6} color={c} />
        <Decal ctx={ctx} o={[0, 1.2, 10.6]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <g transform="translate(0,0)">
            <rect x={-5.06 + 0.1} y={0.1} width={10.12} height={4.9} rx={0.8} fill="rgba(0,0,0,0.3)" />
            <rect x={-5.06} y={0} width={10.12} height={4.9} rx={0.8} fill="#121317" />
            <rect x={-4.86} y={0.2} width={9.72} height={4.5} rx={0.65} fill="#06070a" />
            <text x={-1.2} y={3.25} fontFamily={FONT} fontWeight={300} fontSize={2.2} fill="#ff8a4c" textAnchor="middle">
              10:09
            </text>
            <circle cx={3} cy={2.45} r={1.25} fill="none" stroke="#2f5bea" strokeWidth={0.3} />
            <circle cx={3} cy={2.45} r={1.25} fill="none" stroke="#8fa58a" strokeWidth={0.3} strokeDasharray="5 3" />
          </g>
        </Decal>
      </>
    );
  },
};

const laptopStand: ShapeDef = {
  s: 13,
  oy: 300,
  shadow: 5.6,
  render: (ctx) => {
    const c = ctx.base;
    const rib: V2[] = [[4, 0], [-4, 0], [-4, 4.3], [-3.2, 4.3], [4, 0.9]];
    const silver = '#c9ccd2';
    const slope = Math.atan2(4.55 - 0.95, 8.6);
    const v: [number, number, number] = [0, Math.cos(slope), -Math.sin(slope)];
    return (
      <>
        <Box ctx={ctx} x={-3.4} y={-4} z={0} w={6.8} d={0.8} h={3.4} color={c} />
        <Prism ctx={ctx} axis="x" profile={rib} from={-4.2} to={-3.4} color={c} />
        <Prism ctx={ctx} axis="x" profile={rib} from={3.4} to={4.2} color={c} />
        <Prism ctx={ctx} axis="x" profile={[[-4.5, 4.6], [-6.1, 12.4], [-6.45, 12.3], [-4.85, 4.5]]} from={-5.4} to={5.4} color={silver} lines={false} />
        <Decal ctx={ctx} o={[0, -6.03, 12.1]} u={[1, 0, 0]} v={[0, 0.2, -0.98]}>
          <rect x={-5.0} y={0.25} width={10} height={6.8} rx={0.3} fill="#0d0f14" />
          <rect x={-4.75} y={0.5} width={9.5} height={6.2} rx={0.15} fill={`url(#${ctx.uid}-screen)`} />
          <rect x={-3.6} y={1.6} width={3.4} height={0.35} rx={0.17} fill="rgba(255,255,255,0.75)" />
          <rect x={-3.6} y={2.3} width={5.6} height={0.22} rx={0.11} fill="rgba(255,255,255,0.3)" />
          <rect x={-3.6} y={2.8} width={4.6} height={0.22} rx={0.11} fill="rgba(255,255,255,0.3)" />
          <rect x={-3.6} y={3.8} width={2.2} height={0.6} rx={0.3} fill="#ff5b1f" />
        </Decal>
        <Prism ctx={ctx} axis="x" profile={[[4.6, 0.95], [-4.6, 4.55], [-4.6, 4.9], [4.6, 1.3]]} from={-5.4} to={5.4} color={silver} lines={false} />
        <Decal ctx={ctx} o={[0, -4.2, 4.75]} u={[1, 0, 0]} v={v}>
          <rect x={-4.4} y={0.4} width={8.8} height={3.6} rx={0.2} fill="#2a2c31" />
          <rect x={-1.6} y={5.0} width={3.2} height={2.2} rx={0.2} fill="rgba(0,0,0,0.12)" />
        </Decal>
      </>
    );
  },
};

const city: ShapeDef = {
  s: 11.5,
  oy: 285,
  shadow: 8.6,
  render: (ctx, spec) => {
    const c = ctx.base;
    const rnd = seeded(spec.variant === 1 ? 41 : 11);
    const plinth = luminance(c) > 0.5 ? '#2a2b30' : mix(c, '#000000', 0.55);
    const cells: Array<{ x: number; y: number; h: number; w: number; d: number }> = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const tall = rnd() > 0.8;
        cells.push({
          x: -5.6 + i * 2.9 + rnd() * 0.3,
          y: -5.6 + j * 2.9 + rnd() * 0.3,
          w: 2.0 + rnd() * 0.4,
          d: 2.0 + rnd() * 0.4,
          h: tall ? 7 + rnd() * 5 : 1.5 + rnd() * 4,
        });
      }
    }
    cells.sort((a, b) => a.x + a.y - (b.x + b.y));
    return (
      <>
        <Box ctx={ctx} x={-6.4} y={-6.4} z={0} w={12.8} d={12.8} h={1.2} color={plinth} lines={false} />
        {cells.map((b, i) => (
          <Box key={i} ctx={ctx} x={b.x} y={b.y} z={1.2} w={b.w} d={b.d} h={b.h} color={i === 9 && spec.variant !== 1 ? '#ff5b1f' : c} />
        ))}
      </>
    );
  },
};

const diceTower: ShapeDef = {
  s: 13,
  oy: 290,
  shadow: 5.6,
  render: (ctx) => {
    const c = ctx.base;
    const crenels: V2[] = [[-2.4, -2.4], [1.4, -2.4], [-2.4, 1.4], [1.4, 1.4]];
    const dice: Array<[number, number, number, string]> = [
      [-1.6, 4.3, 0.3, '#f4f3ef'],
      [0.9, 5.2, -0.4, '#c3283b'],
    ];
    return (
      <>
        <Prism ctx={ctx} profile={rect(-2.4, -2.4, 2.4, 2.4)} from={0} to={10.5} color={c} holes={[rect(-1.9, -1.9, 1.9, 1.9)]} floor={9.6} />
        {crenels.map(([x, y], i) => (
          <Box key={i} ctx={ctx} x={x} y={y} z={10.5} w={1} d={1} h={1} color={c} />
        ))}
        <Decal ctx={ctx} o={[0, 2.41, 0]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <path d="M-1.4,0 L-1.4,-2.2 A1.4,1.4 0 0 1 1.4,-2.2 L1.4,0Z" fill="rgba(0,0,0,0.6)" />
          <rect x={-0.25} y={-7.6} width={0.5} height={2} rx={0.25} fill="rgba(0,0,0,0.55)" />
        </Decal>
        <Prism ctx={ctx} profile={rect(-3, 2.4, 3, 7.2)} from={0} to={1.5} color={c} holes={[rect(-2.5, 2.4, 2.5, 6.7)]} floor={0.35} />
        <Clip ctx={ctx} poly={rect(-2.5, 2.4, 2.5, 6.7)} z={1.5}>
        {dice.map(([x, y, rot, col], i) => {
          const pr = polygon(4, 0.7, x, y, Math.PI / 4 + rot);
          return (
            <g key={i}>
              <Prism ctx={ctx} profile={pr} from={0.35} to={1.35} color={col} lines={false} />
              <Decal ctx={ctx} o={[x, y, 1.36]} u={[Math.cos(rot), Math.sin(rot), 0]} v={[-Math.sin(rot), Math.cos(rot), 0]}>
                {[[-0.25, -0.25], [0, 0], [0.25, 0.25]].map(([px, py], k) => (
                  <circle key={k} cx={px} cy={py} r={0.1} fill={col === '#f4f3ef' ? '#1c1d21' : '#ffffff'} />
                ))}
              </Decal>
            </g>
          );
        })}
        </Clip>
      </>
    );
  },
};

const cardHolder: ShapeDef = {
  s: 19,
  oy: 300,
  shadow: 3,
  render: (ctx) => {
    const c = ctx.base;
    return (
      <>
        <Prism ctx={ctx} profile={rect(-3, -0.55, 3, 0.55)} from={0} to={7.6} color={c} holes={[rect(-2.7, -0.3, 2.7, 0.35)]} floor={7.0} />
        <Box ctx={ctx} x={-2.6} y={-0.12} z={7.6} w={5.2} d={0.18} h={1.5} color="#2f5bea" lines={false} />
        <Box ctx={ctx} x={-2.6} y={0.12} z={7.6} w={5.2} d={0.18} h={1.0} color="#e9e8e3" lines={false} />
        <Decal ctx={ctx} o={[0, 0.31, 8.6]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <rect x={-2.1} y={0.25} width={0.9} height={0.6} rx={0.1} fill="#c9a14a" />
        </Decal>
        <Decal ctx={ctx} o={[0, 0.56, 7.6]} u={[1, 0, 0]} v={[0, 0, -1]}>
          <path d="M-1.2,0 A1.2,1.3 0 0 0 1.2,0Z" fill="#e9e8e3" />
          <path d="M-1.2,0 A1.2,1.3 0 0 0 1.2,0" fill="none" stroke="rgba(0,0,0,0.25)" strokeWidth={0.08} />
          <rect x={-2.4} y={5.8} width={1.6} height={0.12} rx={0.06} fill="rgba(0,0,0,0.18)" />
        </Decal>
      </>
    );
  },
};

export const SHAPES: Record<ArtShape, ShapeDef> = {
  phoneStand: phoneStand(false),
  headphoneStand,
  vase,
  lamp: lamp(false),
  controllerStand,
  cableBlock,
  organizer,
  tag,
  planter,
  sculpture,
  hexShelf,
  pencilCup,
  drawers,
  nameplate,
  gear,
  puck,
  laptopStand: laptopStand,
  city,
  diceTower,
  cardHolder,
};

/** Tablet easel shares the stand renderer. */
export const TABLET_STAND = phoneStand(true);
export const COLUMN_LAMP = lamp(true);

export { GroundShadow };
