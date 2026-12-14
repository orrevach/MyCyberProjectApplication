import { memo, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ArtSpec } from '../../commerce/types';
import { makeCtx } from './geometry';
import { COLUMN_LAMP, GroundShadow, SHAPES, TABLET_STAND } from './shapes';

export type ArtView = 'main' | 'detail' | 'macro';

interface Props {
  art: ArtSpec;
  color: string;
  view?: ArtView;
  label?: string;
  className?: string;
}

/** Zoom factor and vertical focus (0 = top of object, 1 = bottom) per view. */
const VIEWS: Record<ArtView, { zoom: number; focus: number }> = {
  main: { zoom: 1, focus: 0.5 },
  detail: { zoom: 1.75, focus: 0.34 },
  macro: { zoom: 3.2, focus: 0.62 },
};

/**
 * Procedural isometric render of a product. Pure SVG: crisp at any size,
 * recolours instantly per filament variant and needs no image hosting.
 * Once real photography exists (e.g. Shopify media), swap this for <img>.
 */
function ProductArtImpl({ art, color, view = 'main', label, className }: Props) {
  const rawId = useId();
  const uid = 'a' + rawId.replace(/[^a-zA-Z0-9]/g, '');
  const def =
    art.shape === 'laptopStand' && art.variant === 1
      ? TABLET_STAND
      : art.shape === 'lamp' && art.variant === 1
        ? COLUMN_LAMP
        : SHAPES[art.shape];

  const fitRef = useRef<SVGGElement>(null);
  const content = useMemo(() => {
    const ctx = makeCtx(color, uid, def.s, 200, def.oy);
    return (
      <>
        {def.backdrop?.(ctx)}
        {def.shadow > 0 && <GroundShadow ctx={ctx} r={def.shadow} />}
        <g ref={fitRef}>{def.render(ctx, art)}</g>
      </>
    );
  }, [art, color, uid, def]);

  // Auto-frame: fit the viewBox to the rendered object's bounding box.
  const [viewBox, setViewBox] = useState('0 0 400 400');
  useLayoutEffect(() => {
    const g = fitRef.current;
    if (!g || typeof g.getBBox !== 'function') return;
    let b: DOMRect;
    try {
      b = g.getBBox();
    } catch {
      return; // not rendered (e.g. display:none) — keep default framing
    }
    if (!b.width || !b.height) return;
    const { zoom, focus } = VIEWS[view];
    const size = (Math.max(b.width, b.height) * 1.3) / zoom;
    const cx = b.x + b.width / 2;
    const cy = view === 'main' ? b.y + b.height / 2 + size * 0.03 : b.y + b.height * focus;
    setViewBox(`${(cx - size / 2).toFixed(1)} ${(cy - size / 2).toFixed(1)} ${size.toFixed(1)} ${size.toFixed(1)}`);
  }, [content, view]);

  return (
    <svg
      className={className}
      viewBox={viewBox}
      role="img"
      aria-label={label}
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={`${uid}-screen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b3a66" />
          <stop offset="0.55" stopColor="#141a2e" />
          <stop offset="1" stopColor="#0a0c14" />
        </linearGradient>
      </defs>
      {content}
    </svg>
  );
}

export const ProductArt = memo(ProductArtImpl);
