import { useState, useEffect, useRef, useCallback } from "react";
import { createPortal } from "react-dom";

const SWIPE_THRESHOLD = 60;
const MIN_SCALE = 1;
const MAX_SCALE = 4;

const arrowBtn = (side, disabled) => ({
  position: "absolute", top: "50%", [side]: 14, transform: "translateY(-50%)",
  width: 44, height: 44, borderRadius: "50%",
  background: "rgba(255,255,255,.14)", color: "#fff",
  display: disabled ? "none" : "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", zIndex: 3,
  border: "1px solid rgba(255,255,255,.26)",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 8px 24px rgba(0,0,0,.35)",
  backdropFilter: "blur(16px) saturate(180%)",
  WebkitBackdropFilter: "blur(16px) saturate(180%)",
});

function getDist(t1, t2) {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

export default function ImageViewer({ images, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragX, setDragX] = useState(0);
  const [interacting, setInteracting] = useState(false);

  const imgRef = useRef(null);
  const lastTapRef = useRef(0);
  const gesture = useRef({
    mode: "none", // "none" | "swipe" | "pan" | "pinch"
    startX: 0,
    startY: 0,
    startOffsetX: 0,
    startOffsetY: 0,
    startDist: 0,
    startScale: 1,
    horizontal: false,
  });

  const count   = images.length;
  const hasPrev = index > 0;
  const hasNext = index < count - 1;

  const resetZoom = useCallback(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setDragX(0);
  }, []);

  const goPrev = useCallback(() => {
    resetZoom();
    setIndex(i => Math.max(0, i - 1));
  }, [resetZoom]);

  const goNext = useCallback(() => {
    resetZoom();
    setIndex(i => Math.min(count - 1, i + 1));
  }, [count, resetZoom]);

  // Clamp pan offset so the zoomed image stays within reachable bounds
  const clampOffset = useCallback((x, y, s) => {
    if (s <= 1.01) return { x: 0, y: 0 };
    const img = imgRef.current;
    const baseW = img ? img.offsetWidth : window.innerWidth * 0.9;
    const baseH = img ? img.offsetHeight : window.innerHeight * 0.8;
    const maxX = Math.max(0, (baseW * s - window.innerWidth + 24) / 2);
    const maxY = Math.max(0, (baseH * s - window.innerHeight + 96) / 2);
    // Allow at least comfortable panning even if image is narrower than viewport
    const limX = Math.max(maxX, (baseW * (s - 1)) / 2);
    const limY = Math.max(maxY, (baseH * (s - 1)) / 2);
    return {
      x: Math.max(-limX, Math.min(limX, x)),
      y: Math.max(-limY, Math.min(limY, y)),
    };
  }, []);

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

  const onTouchStart = (e) => {
    // CRITICAL: prevent React synthetic touch events from bubbling out of the portal to <main> swipeHandlers
    e.stopPropagation();
    const g = gesture.current;

    if (e.touches.length === 2) {
      g.mode = "pinch";
      g.startDist = getDist(e.touches[0], e.touches[1]);
      g.startScale = scale;
      g.startOffsetX = offset.x;
      g.startOffsetY = offset.y;
      setDragX(0);
      setInteracting(true);
      return;
    }

    if (e.touches.length === 1) {
      const t = e.touches[0];
      g.startX = t.clientX;
      g.startY = t.clientY;
      g.startOffsetX = offset.x;
      g.startOffsetY = offset.y;
      g.horizontal = false;

      if (scale > 1.02) {
        g.mode = "pan";
        setInteracting(true);
      } else {
        g.mode = "swipe";
      }
    }
  };

  const onTouchMove = (e) => {
    e.stopPropagation();
    const g = gesture.current;

    if (g.mode === "pinch" && e.touches.length === 2) {
      const dist = getDist(e.touches[0], e.touches[1]);
      if (g.startDist > 0) {
        const nextScale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, g.startScale * (dist / g.startDist)));
        setScale(nextScale);
        setOffset(clampOffset(g.startOffsetX, g.startOffsetY, nextScale));
      }
      return;
    }

    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    const dx = t.clientX - g.startX;
    const dy = t.clientY - g.startY;

    if (g.mode === "pan") {
      setOffset(clampOffset(g.startOffsetX + dx, g.startOffsetY + dy, scale));
      return;
    }

    if (g.mode === "swipe") {
      if (!g.horizontal) {
        if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
          g.horizontal = true;
          setInteracting(true);
        } else {
          return;
        }
      }
      const blocked = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext);
      setDragX(blocked ? dx * 0.25 : dx);
    }
  };

  const onTouchEnd = (e) => {
    e.stopPropagation();
    const g = gesture.current;

    if (g.mode === "pinch") {
      if (e.touches.length === 1 && scale > 1.02) {
        // Smooth handoff from pinch to 1-finger pan
        g.mode = "pan";
        g.startX = e.touches[0].clientX;
        g.startY = e.touches[0].clientY;
        g.startOffsetX = offset.x;
        g.startOffsetY = offset.y;
        return;
      }
      if (scale <= 1.05) {
        resetZoom();
      }
      g.mode = "none";
      setInteracting(false);
      return;
    }

    if (g.mode === "pan") {
      g.mode = "none";
      setInteracting(false);
      return;
    }

    if (g.mode === "swipe") {
      if (g.horizontal) {
        const dx = e.changedTouches[0].clientX - g.startX;
        if (dx <= -SWIPE_THRESHOLD && hasNext)     goNext();
        else if (dx >= SWIPE_THRESHOLD && hasPrev) goPrev();
      } else if (e.changedTouches.length === 1) {
        // Detect double-tap on image to toggle 2.5x zoom
        const now = Date.now();
        if (now - lastTapRef.current < 280 && e.target === imgRef.current) {
          lastTapRef.current = 0;
          if (scale > 1.05) {
            resetZoom();
          } else {
            const nextScale = 2.5;
            const rect = imgRef.current.getBoundingClientRect();
            const tapX = e.changedTouches[0].clientX - (rect.left + rect.width / 2);
            const tapY = e.changedTouches[0].clientY - (rect.top + rect.height / 2);
            setScale(nextScale);
            setOffset(clampOffset(-tapX * (nextScale - 1), -tapY * (nextScale - 1), nextScale));
          }
        } else {
          lastTapRef.current = now;
        }
      }
    }

    g.mode = "none";
    g.horizontal = false;
    setInteracting(false);
    setDragX(0);
  };

  // Desktop double-click zoom toggle
  const onDoubleClick = (e) => {
    e.stopPropagation();
    if (scale > 1.05) {
      resetZoom();
    } else {
      const nextScale = 2.5;
      setScale(nextScale);
      setOffset({ x: 0, y: 0 });
    }
  };

  const isZoomed = scale > 1.05;

  return createPortal(
    <div
      onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      style={{
        position: "fixed", inset: 0, zIndex: 10050,
        background: "rgba(3,3,6,.92)",
        backdropFilter: "blur(20px) saturate(160%)",
        WebkitBackdropFilter: "blur(20px) saturate(160%)",
        animation: "lgFadeIn .22s var(--spring) both",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "64px 12px 24px", boxSizing: "border-box",
        userSelect: "none", WebkitUserSelect: "none",
        touchAction: "none",
        overflow: "hidden",
      }}>

      {/* Top bar: counter + zoom reset + close */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        padding: "calc(12px + env(safe-area-inset-top, 0px)) 14px 12px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        pointerEvents: "none", zIndex: 3,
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
              onClick={(e) => { e.stopPropagation(); resetZoom(); }}
              style={{
                pointerEvents: "auto",
                color: "#fff", fontSize: 12, fontWeight: 700,
                background: "rgba(255,255,255,.18)",
                border: "1px solid rgba(255,255,255,.26)",
                borderRadius: 999, padding: "6px 12px", cursor: "pointer",
              }}>
              {Math.round(scale * 100)}% · Reset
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

      {/* Previous / next arrows (hidden while zoomed so they don't get in the way) */}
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
          maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 14,
          boxShadow: "0 24px 60px rgba(0,0,0,.55)",
          transform: `translate3d(${offset.x + dragX}px, ${offset.y}px, 0) scale(${scale})`,
          transformOrigin: "center center",
          transition: interacting ? "none" : "transform .24s cubic-bezier(0.22, 1, 0.36, 1)",
          willChange: "transform",
          cursor: isZoomed ? "grab" : "zoom-in",
        }}/>
    </div>,
    document.body
  );
}
