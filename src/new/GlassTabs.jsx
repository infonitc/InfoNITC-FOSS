import { useRef, useState, useLayoutEffect, useEffect, useCallback } from "react";

/**
 * GlassTabs — Apple iOS 26 / BitChord Liquid Glass Bubble switcher for sub-tabs.
 * Supports both single-row segmented bars and multi-row wrapped chip groups
 * via 2D GPU-composited translate3d(x, y, 0) + morphing specular bubble physics.
 *
 * Props:
 *   items: [{ id, label, content?, disabled?, onClick?, style?, title?, ariaLabel? }]
 *   activeId: string | null
 *   onChange: (id) => void
 *   variant: "segmented" | "chips"   (default "segmented")
 *   radius: number                   (bubble border-radius, default 999)
 *   containerStyle: object
 *   containerClassName: string
 *   btnStyle: (active, item) => object
 *   T: theme object
 */
export default function GlassTabs({
  items,
  activeId,
  onChange,
  variant = "segmented",
  radius = 999,
  containerStyle = {},
  containerClassName = "",
  btnStyle,
  T,
}) {
  const wrapRef = useRef(null);
  const itemRefs = useRef({});
  const prevIdRef = useRef(activeId);
  const morphTimerRef = useRef(null);

  const [bubble, setBubble] = useState({ x: 0, y: 0, w: 0, h: 0, ready: false, visible: false });
  const [morphing, setMorphing] = useState(false);
  const [pressed, setPressed] = useState(false);

  const measure = useCallback((animateChange = false) => {
    const wrap = wrapRef.current;
    if (!wrap || activeId === null || activeId === undefined) {
      setBubble(b => (b.visible ? { ...b, visible: false } : b));
      return;
    }
    const el = itemRefs.current[activeId];
    if (!el) {
      setBubble(b => (b.visible ? { ...b, visible: false } : b));
      return;
    }
    const next = {
      x: el.offsetLeft,
      y: el.offsetTop,
      w: el.offsetWidth,
      h: el.offsetHeight,
    };

    setBubble(prev => {
      const moved = prev.visible && (
        Math.abs(prev.x - next.x) > 1 ||
        Math.abs(prev.y - next.y) > 1 ||
        Math.abs(prev.w - next.w) > 1
      );
      if (animateChange && moved) {
        setMorphing(false);
        requestAnimationFrame(() => {
          setMorphing(true);
          if (morphTimerRef.current) clearTimeout(morphTimerRef.current);
          morphTimerRef.current = setTimeout(() => setMorphing(false), 420);
        });
      }
      return {
        ...next,
        ready: prev.visible ? true : prev.ready,
        visible: true,
      };
    });
  }, [activeId]);

  // Enable smooth transitions only after initial placement so bubble never flies in from (0,0)
  useLayoutEffect(() => {
    const changed = prevIdRef.current !== activeId;
    prevIdRef.current = activeId;
    measure(changed);
    const raf = requestAnimationFrame(() => {
      setBubble(prev => (prev.visible && !prev.ready ? { ...prev, ready: true } : prev));
    });
    return () => cancelAnimationFrame(raf);
  }, [activeId, items.length, measure]);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    let raf = 0;
    const onResize = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure(false);
      });
    };
    let ro = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(onResize);
      ro.observe(wrap);
    }
    window.addEventListener("resize", onResize);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener("resize", onResize);
      if (raf) cancelAnimationFrame(raf);
      if (morphTimerRef.current) clearTimeout(morphTimerRef.current);
    };
  }, [measure]);

  const isSegmented = variant === "segmented";

  return (
    <div
      ref={wrapRef}
      className={`${isSegmented ? "lg-segmented-track " : ""}${containerClassName}`.trim()}
      style={{
        position: "relative",
        display: "flex",
        gap: isSegmented ? 4 : 7,
        flexWrap: isSegmented ? "nowrap" : "wrap",
        ...(isSegmented ? { padding: 4, borderRadius: radius === 999 ? 999 : radius + 4 } : {}),
        ...containerStyle,
      }}
    >
      {/* Floating Liquid Glass Bubble */}
      {bubble.visible && (
        <div
          aria-hidden="true"
          className={`lg-bubble${bubble.ready ? " lg-bubble-animated" : ""}${morphing ? " lg-bubble-morph" : ""}${pressed ? " lg-bubble-pressed" : ""}`}
          style={{
            width: bubble.w,
            height: bubble.h,
            borderRadius: radius,
            transform: `translate3d(${bubble.x}px, ${bubble.y}px, 0)`,
          }}
        />
      )}

      {items.map((item) => {
        const active = item.id === activeId;
        const customBtn = btnStyle ? btnStyle(active, item) : {};
        return (
          <button
            key={item.id}
            type="button"
            ref={el => {
              if (el) itemRefs.current[item.id] = el;
              else delete itemRefs.current[item.id];
            }}
            disabled={item.disabled}
            title={item.title}
            aria-label={item.ariaLabel}
            aria-pressed={active}
            onPointerDown={() => setPressed(true)}
            onPointerUp={() => setPressed(false)}
            onPointerLeave={() => setPressed(false)}
            onPointerCancel={() => setPressed(false)}
            onClick={() => {
              if (item.onClick) item.onClick();
              else if (onChange) onChange(item.id);
            }}
            className={!isSegmented && !active ? "lg-chip" : ""}
            style={{
              position: "relative",
              zIndex: 1,
              borderRadius: radius,
              border: isSegmented
                ? "1px solid transparent"
                : active
                  ? "1px solid transparent"
                  : undefined,
              background: isSegmented
                ? "transparent"
                : active
                  ? "transparent"
                  : T.light,
              color: active ? "#ffffff" : (isSegmented ? T.muted : T.text),
              cursor: item.disabled ? "default" : "pointer",
              touchAction: "manipulation",
              ...customBtn,
              ...(item.style || {}),
            }}
          >
            {item.content !== undefined ? item.content : item.label}
          </button>
        );
      })}
    </div>
  );
}
