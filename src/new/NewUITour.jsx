import { useState, useEffect, useCallback, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icons.jsx";

export const TOUR_STORAGE_KEY = "nitc_new_ui_tour_v1";

const STEPS = [
  {
    id: "welcome",
    target: null,
    icon: "sparkles",
    title: "Welcome to the New UI",
    body: "A smoother, Apple-inspired Liquid Glass design for InfoNITC. Every tool, mess preference, and offline feature works exactly the same—here's a 15-second walkthrough.",
  },
  {
    id: "studio",
    target: '[data-tour="studio"]',
    icon: "sliders",
    title: "Appearance & Settings Studio",
    body: "Tap here anytime to pick from 6 color themes, adjust glass blur (Clear / Balanced / Frosted), toggle animations or OLED black, or switch back to Classic UI.",
    interactive: "colors",
  },
  {
    id: "darkmode",
    target: '[data-tour="dark-toggle"]',
    icon: "moon",
    title: "Dark Obsidian & Light Alabaster",
    body: "Instantly switch between Dark and Light modes. Every glass surface, badge, and calendar color adapts automatically.",
    interactive: "dark",
  },
  {
    id: "navbar",
    target: '[data-tour="nav-bar"]',
    icon: "reorder",
    title: "Fluid Tabs & Swipe Gestures",
    body: "Glide smoothly between sections, swipe left or right anywhere on mobile, or tap the active tab to jump straight back to the top.",
  },
  {
    id: "dropdown",
    target: '[data-tour="nav-dropdown"]',
    icon: "chevDown",
    title: "Quick Section Jump",
    body: "Tap this button to open all 9 campus sections in a frosted menu—great for jumping straight to Exams, Calendar, or Clubs without scrolling.",
  },
];

function getViewport() {
  const vv = window.visualViewport;
  return {
    w: document.documentElement.clientWidth || (vv ? vv.width : window.innerWidth),
    h: (vv ? vv.height : window.innerHeight) || window.innerHeight,
  };
}

export default function NewUITour({
  open,
  onClose,
  T,
  colorThemes,
  colorTheme,
  setColorTheme,
  dark,
  toggleDark,
}) {
  const [stepIdx, setStepIdx] = useState(0);
  const [rect, setRect] = useState(null);
  const [vp, setVp] = useState(getViewport);

  const step = STEPS[stepIdx] || STEPS[0];
  const isFirst = stepIdx === 0;
  const isLast  = stepIdx === STEPS.length - 1;

  // Reset to step 0 each time tour opens
  useEffect(() => {
    if (open) {
      setStepIdx(0);
      setRect(null);
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  }, [open]);

  const finish = useCallback(() => {
    try { localStorage.setItem(TOUR_STORAGE_KEY, "done"); } catch {}
    onClose();
  }, [onClose]);

  const goNext = useCallback(() => {
    if (isLast) finish();
    else setStepIdx(i => Math.min(STEPS.length - 1, i + 1));
  }, [isLast, finish]);

  const goPrev = useCallback(() => {
    setStepIdx(i => Math.max(0, i - 1));
  }, []);

  // Measure target element rect cleanly
  const measure = useCallback(() => {
    const curVp = getViewport();
    setVp(curVp);
    if (!step.target) {
      setRect(null);
      return;
    }
    const el = document.querySelector(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    const r = el.getBoundingClientRect();
    const pad = step.id === "navbar" ? 4 : 6;
    setRect({
      top: Math.max(4, r.top - pad),
      left: Math.max(4, r.left - pad),
      width: Math.min(curVp.w - 8, r.width + pad * 2),
      height: r.height + pad * 2,
      radius: step.id === "navbar" ? 16 : 999,
    });
  }, [step]);

  useLayoutEffect(() => {
    if (!open) return;
    measure();
    let raf = 0;
    const onResizeOrScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };
    window.addEventListener("resize", onResizeOrScroll);
    window.addEventListener("scroll", onResizeOrScroll, { passive: true });
    const vv = window.visualViewport;
    if (vv) vv.addEventListener("resize", onResizeOrScroll);
    return () => {
      window.removeEventListener("resize", onResizeOrScroll);
      window.removeEventListener("scroll", onResizeOrScroll);
      if (vv) vv.removeEventListener("resize", onResizeOrScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [open, measure]);

  // Keyboard navigation + body scroll lock while tour is active
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") finish();
      else if (e.key === "ArrowRight" || e.key === "Enter") {
        if (e.key === "Enter" && e.target?.dataset?.tourInteractive === "true") return;
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, finish, goNext, goPrev]);

  if (!open) return null;

  const isCompact = vp.w < 380;
  const sideMargin = isCompact ? 12 : 16;
  const cardW = Math.min(350, Math.max(240, vp.w - sideMargin * 2));

  let wrapperStyle;
  let arrowLeft = null;
  let maxCardH;

  if (!rect) {
    // Centered flex shell — avoids `transform: translate(-50%,-50%)` which collides with `.lg-modal` jelly animation
    wrapperStyle = {
      position: "fixed",
      inset: 0,
      zIndex: 10022,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: `calc(16px + env(safe-area-inset-top, 0px)) ${sideMargin}px calc(16px + env(safe-area-inset-bottom, 0px))`,
      pointerEvents: "none",
    };
    maxCardH = "calc(100dvh - 32px)";
  } else {
    const centerX = rect.left + rect.width / 2;
    const clampedLeft = Math.max(sideMargin, Math.min(vp.w - cardW - sideMargin, centerX - cardW / 2));
    const preferredTop = rect.top + rect.height + 14;
    const maxTop = Math.max(12, vp.h - 240);
    const topPos = Math.max(12, Math.min(maxTop, preferredTop));
    arrowLeft = Math.max(22, Math.min(cardW - 22, centerX - clampedLeft));
    wrapperStyle = {
      position: "fixed",
      top: topPos,
      left: clampedLeft,
      width: cardW,
      zIndex: 10022,
      pointerEvents: "none",
      transition: "top 0.34s var(--spring), left 0.34s var(--spring)",
    };
    maxCardH = `${Math.max(180, vp.h - topPos - 14)}px`;
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="New UI Quick Tour"
      style={{ position: "fixed", inset: 0, zIndex: 10020 }}
    >
      {/* Clickable dimmer backdrop */}
      <div
        onClick={finish}
        style={{
          position: "fixed",
          inset: 0,
          background: rect ? "transparent" : "rgba(0, 0, 0, 0.62)",
          backdropFilter: rect ? "none" : "blur(10px)",
          WebkitBackdropFilter: rect ? "none" : "blur(10px)",
          zIndex: 10020,
          transition: "background 0.28s var(--spring)",
        }}
      />

      {/* Glowing Spotlight Cutout Ring */}
      {rect && (
        <div
          className="lg-tour-spotlight"
          style={{
            position: "fixed",
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            borderRadius: rect.radius,
            boxShadow: `0 0 0 9999px rgba(0, 0, 0, 0.64), 0 0 0 2px ${T.navy}, 0 0 24px 2px var(--lg-accent-glow)`,
            pointerEvents: "none",
            zIndex: 10021,
            transition: "top 0.34s var(--spring), left 0.34s var(--spring), width 0.34s var(--spring), height 0.34s var(--spring), border-radius 0.3s var(--spring)",
          }}
        />
      )}

      {/* Positioned Shell (separates layout centering/clamping from .lg-modal animation transform) */}
      <div style={wrapperStyle}>
        <div
          onClick={e => e.stopPropagation()}
          className="lg-modal"
          style={{
            position: "relative",
            width: rect ? "100%" : cardW,
            maxWidth: "100%",
            padding: isCompact ? "16px 15px 14px" : "18px 18px 16px",
            borderRadius: 22,
            pointerEvents: "auto",
            boxSizing: "border-box",
          }}
        >
          {/* Pointer caret aligned to spotlight target */}
          {arrowLeft !== null && (
            <div
              style={{
                position: "absolute",
                top: -7,
                left: arrowLeft - 7,
                width: 14,
                height: 14,
                background: "var(--lg-elevated)",
                borderTop: "1px solid var(--lg-border-strong)",
                borderLeft: "1px solid var(--lg-border-strong)",
                transform: "rotate(45deg)",
                borderRadius: "3px 0 0 0",
                pointerEvents: "none",
              }}
            />
          )}

          {/* Inner scroll-safe area for tiny/landscape mobile viewports */}
          <div style={{ maxHeight: maxCardH, overflowY: "auto" }}>
            {/* Header Row */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: 10,
                  background: T.badgeAccentBg, border: `1px solid ${T.badgeAccentBd}`,
                  color: T.navy, display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}>
                  <Icon name={step.icon === "moon" ? (dark ? "sun" : "moon") : step.icon} size={15} />
                </div>
                <span style={{
                  fontSize: 11, fontWeight: 700, color: T.muted,
                  textTransform: "uppercase", letterSpacing: 0.8,
                  fontVariantNumeric: "tabular-nums",
                }}>
                  Step {stepIdx + 1} of {STEPS.length}
                </span>
              </div>
              <button
                type="button"
                onClick={finish}
                aria-label="Skip tour"
                className="lg-glass-btn"
                style={{
                  width: 26, height: 26, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: T.muted, cursor: "pointer", flexShrink: 0,
                }}
              >
                <Icon name="close" size={12} />
              </button>
            </div>

            {/* Title & Copy */}
            <div key={step.id} className="lg-view-enter">
              <div style={{ fontSize: isCompact ? 15.5 : 16.5, fontWeight: 800, color: T.text, letterSpacing: "-0.02em", marginBottom: 6 }}>
                {step.title}
              </div>
              <div style={{ fontSize: isCompact ? 12.5 : 13, color: T.muted, lineHeight: 1.58, marginBottom: step.interactive ? 12 : 16 }}>
                {step.body}
              </div>

              {/* Live Interactive Color Preview on Step 2 */}
              {step.interactive === "colors" && colorThemes && (
                <div style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  flexWrap: "wrap", gap: 8, padding: "8px 10px", marginBottom: 14,
                  background: T.light, border: `1px solid ${T.border}`, borderRadius: 13,
                }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: T.muted }}>Try a theme:</span>
                  <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap" }}>
                    {colorThemes.map(ct => {
                      const active = colorTheme === ct.id;
                      return (
                        <button
                          key={ct.id}
                          type="button"
                          data-tour-interactive="true"
                          onClick={() => setColorTheme(ct.id)}
                          title={ct.label}
                          aria-label={`Try ${ct.label} theme`}
                          style={{
                            width: 22, height: 22, borderRadius: "50%",
                            background: ct.swatch,
                            border: active ? "2px solid #fff" : "1.5px solid rgba(255,255,255,0.28)",
                            boxShadow: active ? `0 0 0 2px ${ct.swatch}` : "none",
                            cursor: "pointer", padding: 0,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Live Interactive Dark/Light Preview on Step 3 */}
              {step.interactive === "dark" && (
                <div style={{ marginBottom: 14 }}>
                  <button
                    type="button"
                    data-tour-interactive="true"
                    onClick={toggleDark}
                    className="lg-glass-btn"
                    style={{
                      width: "100%", borderRadius: 12, padding: "8px 12px",
                      fontSize: 12, fontWeight: 700, color: T.text,
                      display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
                      cursor: "pointer",
                    }}
                  >
                    <Icon name={dark ? "sun" : "moon"} size={14} style={{ color: T.navy }} />
                    <span>Preview {dark ? "Light Alabaster" : "Dark Obsidian"}</span>
                  </button>
                </div>
              )}
            </div>

            {/* Footer: Progress Dots + Skip / Back / Next */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
              <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
                {STEPS.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Go to step ${i + 1}`}
                    onClick={() => setStepIdx(i)}
                    style={{
                      width: i === stepIdx ? 18 : 6,
                      height: 6,
                      borderRadius: 999,
                      border: "none",
                      padding: 0,
                      cursor: "pointer",
                      background: i === stepIdx ? "var(--lg-accent-solid)" : T.border,
                      transition: "width 0.28s var(--spring), background 0.2s ease",
                    }}
                  />
                ))}
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 6, marginLeft: "auto" }}>
                {isFirst ? (
                  <button
                    type="button"
                    onClick={finish}
                    style={{
                      background: "none", border: "none", color: T.muted,
                      fontSize: 12.5, fontWeight: 600, padding: "7px 10px", cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Skip
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={goPrev}
                    className="lg-glass-btn"
                    style={{
                      borderRadius: 999, padding: "7px 12px",
                      fontSize: 12.5, fontWeight: 600, color: T.text, cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    Back
                  </button>
                )}
                <button
                  type="button"
                  onClick={goNext}
                  className="lg-chip-active"
                  style={{
                    borderRadius: 999, padding: "7px 15px",
                    fontSize: 12.5, fontWeight: 700, cursor: "pointer",
                    display: "inline-flex", alignItems: "center", gap: 4,
                    whiteSpace: "nowrap",
                  }}
                >
                  <span>{isFirst ? "Start Tour" : isLast ? "Done" : "Next"}</span>
                  {!isLast && <Icon name="chevRight" size={13} />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
