import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";

const SWIPE_THRESHOLD = 60;
const MIN_SCALE = 1;
const MAX_SCALE = 5;

const arrowBtn = (side, disabled) => ({
  position: "absolute", top: "50%", [side]: 14, transform: "translateY(-50%)",
  width: 44, height: 44, borderRadius: "50%",
  background: "rgba(255,255,255,.14)", color: "#fff",
  display: disabled ? "none" : "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", zIndex: 4,
  border: "1px solid rgba(255,255,255,.26)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 8px 24px rgba(0,0,0,.35)",
  backdropFilter: "blur(16px) saturate(180%)",
  WebkitBackdropFilter: "blur(16px) saturate(180%)",
});

function getDist(t1, t2) {
  return Math.hypot(t1.clientX - t2.clientX, t1.clientY - t2.clientY);
}

function getMid(t1, t2) {
  return {
    x: (t1.clientX + t2.clientX) / 2,
    y: (t1.clientY + t2.clientY) / 2,
  };
}

export default function ImageViewer({ images, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex);
  const [zoomPct, setZoomPct] = useState(100);

  const viewerRef = useRef(null);
  const imgRef    = useRef(null);

  // Keep live transform in a ref for 60/120fps zero-lag scrubbing & zero stale closures
  const tf = useRef({ scale: 1, x: 0, y: 0, dragX: 0 });
  const lastTapRef = useRef({ time: 0, x: 0, y: 0 });
  const indexRef = useRef(index);
  indexRef.current = index;

  const gesture = useRef({
    mode: "none", // "none" | "swipe" | "pan" | "pinch" | "mouse-pan"
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    startDist: 0,
    startScale: 1,
    pinchImgX: 0,
    pinchImgY: 0,
    horizontal: false,
    moved: false,
  });

  const count   = images.length;
  const hasPrev = index > 0;
  const hasNext = index < count - 1;
  const isZoomed = zoomPct > 105;

  const clampXY = useCallback((x, y, s) => {
    if (s <= 1.01) return { x: 0, y: 0 };
    const img = imgRef.current;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const baseW = img ? img.offsetWidth : vw * 0.9;
    const baseH = img ? img.offsetHeight : vh * 0.8;
    const maxX = Math.max(0, (baseW * s - (vw - 24)) / 2);
    const maxY = Math.max(0, (baseH * s - (vh - 110)) / 2);
    return {
      x: Math.max(-maxX, Math.min(maxX, x)),
      y: Math.max(-maxY, Math.min(maxY, y)),
    };
  }, []);

  const applyTransform = useCallback((animate = false) => {
    const img = imgRef.current;
    if (!img) return;
    const { scale, x, y, dragX } = tf.current;
    img.style.transition = animate
      ? "transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)"
      : "none";
    img.style.transform = `translate3d(${x + dragX}px, ${y}px, 0) scale(${scale})`;
    const pct = Math.round(scale * 100);
    setZoomPct(prev => (prev === pct ? prev : pct));
  }, []);

  const resetZoom = useCallback((animate = true) => {
    tf.current = { scale: 1, x: 0, y: 0, dragX: 0 };
    applyTransform(animate);
  }, [applyTransform]);

  const goPrev = useCallback(() => {
    tf.current = { scale: 1, x: 0, y: 0, dragX: 0 };
    setZoomPct(100);
    setIndex(i => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    tf.current = { scale: 1, x: 0, y: 0, dragX: 0 };
    setZoomPct(100);
    setIndex(i => Math.min(count - 1, i + 1));
  }, [count]);

  const zoomAtPoint = useCallback((clientX, clientY, targetScale) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const s = Math.max(MIN_SCALE, Math.min(MAX_SCALE, targetScale));
    if (s <= 1.02) {
      resetZoom(true);
      return;
    }
    const cur = tf.current;
    const px = clientX - vw / 2;
    const py = clientY - vh / 2;
    const imgX = (px - cur.x) / cur.scale;
    const imgY = (py - cur.y) / cur.scale;
    const clamped = clampXY(px - imgX * s, py - imgY * s, s);
    tf.current = { scale: s, x: clamped.x, y: clamped.y, dragX: 0 };
    applyTransform(true);
  }, [applyTransform, clampXY, resetZoom]);

  // Reset image transform whenever page index changes
  useEffect(() => {
    tf.current = { scale: 1, x: 0, y: 0, dragX: 0 };
    applyTransform(false);
  }, [index, applyTransform]);

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "Escape")     onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goPrev, goNext, onClose]);

  // Lock page scroll behind viewer
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  // Preload neighbour pages
  useEffect(() => {
    [index - 1, index + 1].forEach(i => {
      if (images[i]) { const img = new Image(); img.src = images[i]; }
    });
  }, [index, images]);

  // Native non-passive touch & iOS gesture listeners so the browser NEVER zooms the whole page
  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;

    const onGesture = (e) => {
      // Blocks iOS Safari native page pinch-zoom inside the viewer
      e.preventDefault();
    };

    const onTouchStart = (e) => {
      if (e.target.closest && e.target.closest("button")) return;
      const g = gesture.current;

      if (e.touches.length >= 2) {
        e.preventDefault();
        const mid = getMid(e.touches[0], e.touches[1]);
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        g.mode = "pinch";
        g.moved = true;
        g.startDist = getDist(e.touches[0], e.touches[1]);
        g.startScale = tf.current.scale;
        g.pinchImgX = (mid.x - vw / 2 - tf.current.x) / tf.current.scale;
        g.pinchImgY = (mid.y - vh / 2 - tf.current.y) / tf.current.scale;
        tf.current.dragX = 0;
        applyTransform(false);
        return;
      }

      if (e.touches.length === 1) {
        const t = e.touches[0];
        g.startX = t.clientX;
        g.startY = t.clientY;
        g.startTx = tf.current.x;
        g.startTy = tf.current.y;
        g.horizontal = false;
        g.moved = false;
        g.mode = tf.current.scale > 1.02 ? "pan" : "swipe";
      }
    };

    const onTouchMove = (e) => {
      if (e.target.closest && e.target.closest("button")) return;
      const g = gesture.current;

      if (e.touches.length >= 2) {
        e.preventDefault();
        if (g.mode !== "pinch") {
          const mid = getMid(e.touches[0], e.touches[1]);
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          g.mode = "pinch";
          g.startDist = getDist(e.touches[0], e.touches[1]);
          g.startScale = tf.current.scale;
          g.pinchImgX = (mid.x - vw / 2 - tf.current.x) / tf.current.scale;
          g.pinchImgY = (mid.y - vh / 2 - tf.current.y) / tf.current.scale;
        }
        const dist = getDist(e.touches[0], e.touches[1]);
        const mid  = getMid(e.touches[0], e.touches[1]);
        if (g.startDist > 0) {
          const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, g.startScale * (dist / g.startDist)));
          const vw = window.innerWidth;
          const vh = window.innerHeight;
          const rawX = (mid.x - vw / 2) - g.pinchImgX * nextScale;
          const rawY = (mid.y - vh / 2) - g.pinchImgY * nextScale;
          const clamped = clampXY(rawX, rawY, nextScale);
          tf.current = { scale: nextScale, x: clamped.x, y: clamped.y, dragX: 0 };
          applyTransform(false);
        }
        return;
      }

      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - g.startX;
      const dy = t.clientY - g.startY;
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) g.moved = true;

      if (g.mode === "pan") {
        // Scrubbing around the zoomed menu photo in all directions
        e.preventDefault();
        const clamped = clampXY(g.startTx + dx, g.startTy + dy, tf.current.scale);
        tf.current.x = clamped.x;
        tf.current.y = clamped.y;
        tf.current.dragX = 0;
        applyTransform(false);
        return;
      }

      if (g.mode === "swipe") {
        if (!g.horizontal) {
          if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
            g.horizontal = true;
          } else {
            return;
          }
        }
        e.preventDefault();
        const curIdx = indexRef.current;
        const blocked = (dx > 0 && curIdx <= 0) || (dx < 0 && curIdx >= count - 1);
        tf.current.dragX = blocked ? dx * 0.25 : dx;
        applyTransform(false);
      }
    };

    const onTouchEnd = (e) => {
      if (e.target.closest && e.target.closest("button")) return;
      const g = gesture.current;

      if (g.mode === "pinch") {
        if (e.touches.length === 1 && tf.current.scale > 1.02) {
          // Smoothly hand off to 1-finger panning when one finger lifts
          g.mode = "pan";
          g.startX = e.touches[0].clientX;
          g.startY = e.touches[0].clientY;
          g.startTx = tf.current.x;
          g.startTy = tf.current.y;
          g.moved = true;
          return;
        }
        if (tf.current.scale <= 1.05) {
          resetZoom(true);
        } else {
          const clamped = clampXY(tf.current.x, tf.current.y, tf.current.scale);
          tf.current.x = clamped.x;
          tf.current.y = clamped.y;
          applyTransform(true);
        }
        g.mode = "none";
        return;
      }

      if (g.mode === "pan") {
        if (!g.moved && e.changedTouches.length === 1) {
          // Double-tap while zoomed resets cleanly back to 1x
          const t = e.changedTouches[0];
          const now = Date.now();
          const prev = lastTapRef.current;
          if (now - prev.time < 300 && Math.hypot(t.clientX - prev.x, t.clientY - prev.y) < 36) {
            e.preventDefault();
            lastTapRef.current = { time: 0, x: 0, y: 0 };
            resetZoom(true);
            g.mode = "none";
            return;
          }
          lastTapRef.current = { time: now, x: t.clientX, y: t.clientY };
        }
        g.mode = "none";
        return;
      }

      if (g.mode === "swipe") {
        if (g.horizontal) {
          const dx = e.changedTouches[0].clientX - g.startX;
          const curIdx = indexRef.current;
          if (dx <= -SWIPE_THRESHOLD && curIdx < count - 1) {
            goNext();
          } else if (dx >= SWIPE_THRESHOLD && curIdx > 0) {
            goPrev();
          } else {
            tf.current.dragX = 0;
            applyTransform(true);
          }
        } else if (!g.moved && e.changedTouches.length === 1 && e.target === imgRef.current) {
          // Double-tap on menu image zooms directly into tapped spot at 2.5x
          const t = e.changedTouches[0];
          const now = Date.now();
          const prev = lastTapRef.current;
          if (now - prev.time < 300 && Math.hypot(t.clientX - prev.x, t.clientY - prev.y) < 36) {
            e.preventDefault();
            lastTapRef.current = { time: 0, x: 0, y: 0 };
            zoomAtPoint(t.clientX, t.clientY, 2.5);
          } else {
            lastTapRef.current = { time: now, x: t.clientX, y: t.clientY };
          }
        }
      }

      g.mode = "none";
      g.horizontal = false;
    };

    const onWheel = (e) => {
      e.preventDefault();
      const factor = e.deltaY < 0 ? 1.18 : 1 / 1.18;
      const next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, tf.current.scale * factor));
      zoomAtPoint(e.clientX, e.clientY, next);
    };

    el.addEventListener("gesturestart", onGesture, { passive: false });
    el.addEventListener("gesturechange", onGesture, { passive: false });
    el.addEventListener("gestureend", onGesture, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: false });
    el.addEventListener("touchcancel", onTouchEnd, { passive: false });
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      el.removeEventListener("gesturestart", onGesture);
      el.removeEventListener("gesturechange", onGesture);
      el.removeEventListener("gestureend", onGesture);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("wheel", onWheel);
    };
  }, [applyTransform, clampXY, count, goNext, goPrev, resetZoom, zoomAtPoint]);

  // Desktop mouse drag panning when zoomed
  const onMouseDown = (e) => {
    if (e.button !== 0 || tf.current.scale <= 1.02 || e.target.closest("button")) return;
    e.preventDefault();
    const g = gesture.current;
    g.mode = "mouse-pan";
    g.startX = e.clientX;
    g.startY = e.clientY;
    g.startTx = tf.current.x;
    g.startTy = tf.current.y;
  };

  const onMouseMove = (e) => {
    const g = gesture.current;
    if (g.mode !== "mouse-pan") return;
    const clamped = clampXY(g.startTx + (e.clientX - g.startX), g.startTy + (e.clientY - g.startY), tf.current.scale);
    tf.current.x = clamped.x;
    tf.current.y = clamped.y;
    applyTransform(false);
  };

  const onMouseUp = () => {
    if (gesture.current.mode === "mouse-pan") {
      gesture.current.mode = "none";
    }
  };

  const onDoubleClick = (e) => {
    e.stopPropagation();
    if (tf.current.scale > 1.05) resetZoom(true);
    else zoomAtPoint(e.clientX, e.clientY, 2.5);
  };

  return createPortal(
    <div
      ref={viewerRef}
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget && !isZoomed) onClose();
      }}
      onTouchStart={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      style={{
        position: "fixed", inset: 0, zIndex: 10050,
        background: "rgba(3,3,6,.94)",
        backdropFilter: "blur(20px) saturate(160%)",
        WebkitBackdropFilter: "blur(20px) saturate(160%)",
        animation: "lgFadeIn .22s var(--spring) both",
        display: "flex", alignItems: "center", justifyContent: "center",
        userSelect: "none", WebkitUserSelect: "none",
        touchAction: "none",
        overscrollBehavior: "none",
        overflow: "hidden",
      }}>

      {/* Top bar: counter + zoom reset + close */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        padding: "calc(12px + env(safe-area-inset-top, 0px)) 14px 12px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        pointerEvents: "none", zIndex: 4,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{
            color: "#fff", fontSize: 13, fontWeight: 700,
            background: "rgba(255,255,255,.14)",
          border: "1px solid rgba(255,255,255,.24)",
          backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
            borderRadius: 999, padding: "6px 14px",
            visibility: count > 1 ? "visible" : "hidden",
          }}>
            {index + 1} / {count}
          </div>
          {isZoomed && (
            <button
              onClick={(e) => { e.stopPropagation(); resetZoom(true); }}
              style={{
                pointerEvents: "auto",
                color: "#fff", fontSize: 12, fontWeight: 700,
                background: "rgba(255,255,255,.18)",
                border: "1px solid rgba(255,255,255,.26)",
                borderRadius: 999, padding: "6px 12px", cursor: "pointer",
              }}>
              {zoomPct}% · Reset
            </button>
          )}
        </div>
        <button onClick={(e) => { e.stopPropagation(); onClose(); }} aria-label="Close"
          style={{
            pointerEvents: "auto", width: 40, height: 40, borderRadius: "50%",
            border: "1px solid rgba(255,255,255,.26)",
            background: "rgba(255,255,255,.18)", color: "#fff", cursor: "pointer",
            backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,.35)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
          }}>
          ×
        </button>
      </div>

      {/* Previous / next arrows (hidden while zoomed) */}
      {count > 1 && !isZoomed && (
        <>
          <button onClick={(e) => { e.stopPropagation(); goPrev(); }} aria-label="Previous page" style={arrowBtn("left", !hasPrev)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button onClick={(e) => { e.stopPropagation(); goNext(); }} aria-label="Next page" style={arrowBtn("right", !hasNext)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </>
      )}

      <img
        ref={imgRef}
        key={index}
        src={images[index]}
        alt={`Menu page ${index + 1} of ${count}`}
        draggable={false}
        onDoubleClick={onDoubleClick}
        style={{
          maxWidth: "calc(100% - 24px)",
          maxHeight: "calc(100% - 120px)",
          objectFit: "contain",
          borderRadius: 14,
          boxShadow: "0 24px 60px rgba(0,0,0,.55)",
          transformOrigin: "center center",
          willChange: "transform",
          cursor: isZoomed ? "grab" : "zoom-in",
        }}/>
    </div>,
    document.body
  );
}
