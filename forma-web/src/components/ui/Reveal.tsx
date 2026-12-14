import type { CSSProperties, ElementType, ReactNode } from 'react';
import { useReveal } from '../../hooks/useReveal';
import { cx } from '../../lib/format';

/** Fades/slides content in once it enters the viewport. */
export function Reveal({
  children,
  delay = 0,
  as: Tag = 'div',
  className,
}: {
  children: ReactNode;
  delay?: number;
  as?: ElementType;
  className?: string;
}) {
  const { ref, visible } = useReveal<HTMLDivElement>();
  return (
    <Tag ref={ref} className={cx('reveal', visible && 'is-visible', className)} style={{ '--delay': `${delay}s` } as CSSProperties}>
      {children}
    </Tag>
  );
}
