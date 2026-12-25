import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";

const SWIPE_THRESHOLD = 60;

const arrowBtn = (side, disabled) => ({
  position: "absolute", top: "50%", [side]: 14, transform: "translateY(-50%)",
  width: 44, height: 44, borderRadius: "50%",
  border: "1px solid rgba(255,255,255,.26)",
  background: "rgba(255,255,255,.14)", color: "#fff",
  boxShadow: "inset 0 1px 0 rgba(255,255,255,.35), 0 8px 24px rgba(0,0,0,.35)",
  display: disabled ? "none" : "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", zIndex: 2,
  backdropFilter: "blur(16px) saturate(180%)",
  WebkitBackdropFilter: "blur(16px) saturate(180%)",
});

export default function ImageViewer({ images, startIndex = 0, onClose }) {
  const [index, setIndex] = useState(startIndex);
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);

  const touch = useRef({ x: 0, y: 0, active: false, horizontal: false, multi: false });

  const count   = images.length;
  const hasPrev = index > 0;
  const hasNext = index < count - 1;

  const goPrev = () => setIndex(i => Math.max(0, i - 1));
  const goNext = () => setIndex(i => Math.min(count - 1, i + 1));

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "ArrowRight") goNext();
      if (e.key === "Escape")     onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    [index - 1, index + 1].forEach(i => {
      if (images[i]) { const img = new Image(); img.src = images[i]; }
    });
  }, [index]);

  const isPageZoomed = () =>
    window.visualViewport && window.visualViewport.scale > 1.02;

  const onTouchStart = (e) => {
    const t = touch.current;
    if (e.touches.length > 1) { t.multi = true; t.active = false; setDragX(0); setDragging(false); return; }
    t.multi = false;
    t.active = !isPageZoomed();
    t.horizontal = false;
    t.x = e.touches[0].clientX;
    t.y = e.touches[0].clientY;
  };

  const onTouchMove = (e) => {
    const t = touch.current;
    if (!t.active || t.multi || e.touches.length > 1) return;
    const dx = e.touches[0].clientX - t.x;
    const dy = e.touches[0].clientY - t.y;
    if (!t.horizontal) {
      if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) { t.horizontal = true; setDragging(true); }
      else return;
    }
    const blocked = (dx > 0 && !hasPrev) || (dx < 0 && !hasNext);
    setDragX(blocked ? dx * 0.25 : dx);
  };

  const onTouchEnd = (e) => {
    const t = touch.current;
    if (t.active && t.horizontal) {
      const dx = e.changedTouches[0].clientX - t.x;
      if (dx <= -SWIPE_THRESHOLD && hasNext)      goNext();
      else if (dx >= SWIPE_THRESHOLD && hasPrev)  goPrev();
    }
    t.active = false; t.horizontal = false; t.multi = false;
    setDragging(false);
    setDragX(0);
  };

  return createPortal(
    <div
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      onTouchCancel={onTouchEnd}
      style={{
        position: "fixed", inset: 0, zIndex: 10050,
        background: "rgba(3,3,6,.90)",
        backdropFilter: "blur(20px) saturate(160%)",
        WebkitBackdropFilter: "blur(20px) saturate(160%)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "64px 12px 24px", boxSizing: "border-box",
        userSelect: "none", WebkitUserSelect: "none",
        touchAction: "pan-y pinch-zoom",
        animation: "lgFadeIn .22s var(--spring) both",
      }}>

      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        padding: "calc(12px + env(safe-area-inset-top, 0px)) 14px 12px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        pointerEvents: "none", zIndex: 2,
      }}>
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
        <button onClick={onClose} aria-label="Close"
          style={{
            pointerEvents: "auto", width: 40, height: 40, borderRadius: "50%",
            border: "1px solid rgba(255,255,255,.26)",
            background: "rgba(255,255,255,.16)", color: "#fff", cursor: "pointer",
            backdropFilter: "blur(14px)", WebkitBackdropFilter: "blur(14px)",
            boxShadow: "inset 0 1px 0 rgba(255,255,255,.35)",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
          }}>
          ×
        </button>
      </div>

      {count > 1 && (
        <>
          <button onClick={goPrev} aria-label="Previous page" style={arrowBtn("left", !hasPrev)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button onClick={goNext} aria-label="Next page" style={arrowBtn("right", !hasNext)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </>
      )}

      <img
        key={index}
        src={images[index]}
        alt={`Menu page ${index + 1} of ${count}`}
        draggable={false}
        style={{
          maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 14,
          boxShadow: "0 24px 60px rgba(0,0,0,.55)",
          transform: `translateX(${dragX}px)`,
          transition: dragging ? "none" : "transform .26s var(--spring)",
        }}/>
    </div>,
    document.body
  );
}
