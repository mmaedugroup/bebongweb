import React, { useCallback, useEffect, useRef, useState } from 'react';

interface ViewportFitProps {
  enabled: boolean;
  children: React.ReactNode;
}

/**
 * Automatically scales child-facing screens on tablet/desktop viewports (>= 640px)
 * so the entire screen fits inside the visible 100dvh area without vertical scrolling,
 * even when browser address/tab bars reduce available height.
 */
export const ViewportFit: React.FC<ViewportFitProps> = ({ enabled, children }) => {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const innerRef = useRef<HTMLDivElement | null>(null);
  const [scale, setScale] = useState(1);

  const recompute = useCallback(() => {
    if (!enabled || typeof window === 'undefined') {
      setScale(1);
      return;
    }
    if (window.innerWidth < 640) {
      setScale(1);
      return;
    }
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;

    const availH = outer.clientHeight;
    const availW = outer.clientWidth;
    const contentH = inner.scrollHeight;
    const contentW = inner.scrollWidth;

    if (availH <= 0 || contentH <= 0) {
      setScale(1);
      return;
    }

    const scaleY = contentH > availH ? (availH - 4) / contentH : 1;
    const scaleX = contentW > availW ? (availW - 4) / contentW : 1;
    const next = Math.max(0.68, Math.min(1, scaleX, scaleY));
    setScale((prev) => (Math.abs(prev - next) < 0.01 ? prev : next));
  }, [enabled]);

  useEffect(() => {
    recompute();
    if (!enabled) return;

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(recompute) : null;
    if (outerRef.current) ro?.observe(outerRef.current);
    if (innerRef.current) ro?.observe(innerRef.current);
    window.addEventListener('resize', recompute);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', recompute);
    };
  }, [enabled, recompute, children]);

  return (
    <div
      ref={outerRef}
      className={`relative h-full w-full overflow-x-hidden ${
        enabled && scale < 1 ? 'overflow-y-hidden' : 'overflow-y-auto'
      }`}
    >
      <div
        ref={innerRef}
        className="w-full origin-top transition-transform duration-150 ease-out"
        style={
          scale < 1
            ? {
                transform: `scale(${scale})`,
                transformOrigin: 'top center',
              }
            : undefined
        }
      >
        {children}
      </div>
    </div>
  );
};
