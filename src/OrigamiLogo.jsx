import { useState, useEffect } from "react";

const SPLASH_THEMES = {
  crimson:  { stop1: "#ff6482", stop2: "#fa233b", bgEnd: "#2a0d16", glow: "rgba(250,35,59,0.34)" },
  cobalt:   { stop1: "#64d2ff", stop2: "#0a84ff", bgEnd: "#0b1e3b", glow: "rgba(10,132,255,0.34)" },
  emerald:  { stop1: "#63e6be", stop2: "#10b981", bgEnd: "#072b20", glow: "rgba(16,185,129,0.32)" },
  amethyst: { stop1: "#da8fff", stop2: "#9333ea", bgEnd: "#250c3b", glow: "rgba(168,85,247,0.34)" },
  amber:    { stop1: "#ffd60a", stop2: "#f59e0b", bgEnd: "#331e08", glow: "rgba(245,158,11,0.32)" },
  graphite: { stop1: "#e5e5ea", stop2: "#8e8e93", bgEnd: "#242428", glow: "rgba(174,174,178,0.28)" },
  classic:  { stop1: "#60a5fa", stop2: "#1a5cbf", bgEnd: "#071b4a", glow: "rgba(59,130,246,0.34)" },
};

/**
 * OrigamiLogo — 100% static final Origami Notice icon for headers, modals, and loading screens.
 * Zero background animation loops; adapts smoothly to Classic UI and all 6 New UI color themes.
 */
export function OrigamiLogo({ size = 40, T, classic = false }) {
  const palette = classic
    ? SPLASH_THEMES.classic
    : {
        stop1: T?.logoStop1 || SPLASH_THEMES.crimson.stop1,
        stop2: T?.logoStop2 || SPLASH_THEMES.crimson.stop2,
        bgEnd: T?.logoBgEnd || SPLASH_THEMES.crimson.bgEnd,
        glow:  T?.logoShadow || SPLASH_THEMES.crimson.glow,
      };
  const uid = classic ? "classic" : (T?.colorId || "crimson");

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 96 96"
      fill="none"
      aria-label="InfoNITC"
      style={{ filter: `drop-shadow(0 5px 14px ${palette.glow})`, flexShrink: 0, display: "block" }}
    >
      <defs>
        <linearGradient id={`onBg_${uid}`} x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={classic ? "#123275" : "#222229"} />
          <stop offset="56%" stopColor={classic ? "#071c4a" : "#121217"} />
          <stop offset="100%" stopColor={palette.bgEnd} />
        </linearGradient>
        <linearGradient id={`onCard_${uid}`} x1="21" y1="16" x2="75" y2="80" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e8e8ee" />
        </linearGradient>
        <linearGradient id={`onEar_${uid}`} x1="55" y1="16" x2="75" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.stop1} />
          <stop offset="100%" stopColor={palette.stop2} />
        </linearGradient>
        <linearGradient id={`onRim_${uid}`} x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.42)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
        </linearGradient>
      </defs>
      <rect width="96" height="96" rx="22" fill={`url(#onBg_${uid})`} />
      <rect x="1" y="1" width="94" height="94" rx="21" stroke={`url(#onRim_${uid})`} strokeWidth="2" />
      <path
        d="M30 16H55L75 36V71C75 75.97 70.97 80 66 80H30C25.03 80 21 75.97 21 71V25C21 20.03 25.03 16 30 16Z"
        fill={`url(#onCard_${uid})`}
      />
      <path
        d="M31 70V41H39.4L56.6 61.8V41H65V70H56.6L39.4 49.2V70H31Z"
        fill={classic ? "#06163a" : "#111116"}
      />
      <path
        d="M55 16L75 36H59.2C56.88 36 55 34.12 55 31.8V16Z"
        fill={`url(#onEar_${uid})`}
      />
    </svg>
  );
}

/**
 * LaunchSplash — Plays the Origami Notice unfold animation at Cinematic timing (2.0s)
 * followed by a Cinematic Zoom-In Blend directly into the website content, then unmounts cleanly.
 */
export function LaunchSplash({ uiVersion, onBlendStart, onDone }) {
  const [phase, setPhase] = useState("intro"); // "intro" | "blending"

  // Read persisted user preferences so splash matches the exact look on open
  const isNew = uiVersion === "new";
  let isDark = true;
  let colorId = "crimson";
  let oled = false;
  try {
    const dk = localStorage.getItem("nitc_dark");
    isDark = dk !== null ? dk === "true" : (isNew ? true : window.matchMedia("(prefers-color-scheme: dark)").matches);
    colorId = localStorage.getItem("nitc_color_theme") || "crimson";
    oled = isNew && localStorage.getItem("nitc_oled") === "true";
  } catch {}

  const palette = isNew
    ? (SPLASH_THEMES[colorId] || SPLASH_THEMES.crimson)
    : SPLASH_THEMES.classic;

  const canvasBg = isNew
    ? (isDark ? (oled ? "#000000" : "#09090b") : "#f5f5f7")
    : (isDark ? "#0b0f1c" : "#002366");

  const titleColor = (isNew && !isDark) ? "#1d1d1f" : "#f5f5f7";
  const subColor   = (isNew && !isDark) ? "rgba(60,60,67,0.62)" : "rgba(235,235,245,0.55)";

  useEffect(() => {
    // Cinematic timing: ~1.55s Origami unfold + 0.72s Cinematic Zoom-In Blend = ~2.27s total
    const tBlend = setTimeout(() => {
      setPhase("blending");
      if (onBlendStart) onBlendStart();
    }, 1550);

    const tDone = setTimeout(() => {
      if (onDone) onDone();
    }, 2280);

    return () => {
      clearTimeout(tBlend);
      clearTimeout(tDone);
    };
  }, [onBlendStart, onDone]);

  return (
    <div
      className={`on-splash${phase === "blending" ? " on-splash-zoom-out" : ""}`}
      style={{ background: canvasBg }}
      aria-hidden="true"
    >
      {/* Ambient radial light behind icon */}
      <div
        className="on-splash-aura"
        style={{
          background: `radial-gradient(circle, ${palette.glow} 0%, transparent 66%)`,
        }}
      />

      {/* Animated Origami Notice SVG (116x116) */}
      <div className="on-splash-icon-wrap">
        <svg width="116" height="116" viewBox="0 0 96 96" fill="none" style={{ overflow: "visible", display: "block" }}>
          <defs>
            <linearGradient id="onSpBg" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={isNew ? "#24242b" : "#123275"} />
              <stop offset="56%" stopColor={isNew ? "#121217" : "#071c4a"} />
              <stop offset="100%" stopColor={palette.bgEnd} />
            </linearGradient>
            <linearGradient id="onSpCard" x1="21" y1="16" x2="75" y2="80" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="100%" stopColor="#e8e8ee" />
            </linearGradient>
            <linearGradient id="onSpEar" x1="55" y1="16" x2="75" y2="36" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={palette.stop1} />
              <stop offset="100%" stopColor={palette.stop2} />
            </linearGradient>
            <linearGradient id="onSpRim" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="rgba(255,255,255,0.44)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0.08)" />
            </linearGradient>
            <linearGradient id="onSpWipe" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="rgba(255,255,255,0)" />
              <stop offset="50%" stopColor="rgba(255,255,255,0.52)" />
              <stop offset="100%" stopColor="rgba(255,255,255,0)" />
            </linearGradient>
            <clipPath id="onSpClip">
              <rect width="96" height="96" rx="22" />
            </clipPath>
          </defs>

          {/* Squircle frame */}
          <rect className="on-anim-badge" width="96" height="96" rx="22" fill="url(#onSpBg)" />
          <rect className="on-anim-badge" x="1" y="1" width="94" height="94" rx="21" stroke="url(#onSpRim)" strokeWidth="2" />

          {/* Center seam spark */}
          <line className="on-anim-seam" x1="48" y1="16" x2="48" y2="80" stroke={palette.stop1} strokeWidth="2.4" strokeLinecap="round" />

          {/* Unfolding left half of card */}
          <path
            className="on-anim-left"
            d="M30 16H48.5V80H30C25.03 80 21 75.97 21 71V25C21 20.03 25.03 16 30 16Z"
            fill="url(#onSpCard)"
          />

          {/* Unfolding right half of card */}
          <path
            className="on-anim-right"
            d="M47.5 16H55L75 36V71C75 75.97 70.97 80 66 80H47.5V16Z"
            fill="url(#onSpCard)"
          />

          {/* Bold negative-space N cutout */}
          <path
            className="on-anim-n"
            d="M31 70V41H39.4L56.6 61.8V41H65V70H56.6L39.4 49.2V70H31Z"
            fill={isNew ? "#111116" : "#06163a"}
          />

          {/* Top-right accent dog-ear fold */}
          <path
            className="on-anim-ear"
            d="M55 16L75 36H59.2C56.88 36 55 34.12 55 31.8V16Z"
            fill="url(#onSpEar)"
          />

          {/* Single specular chrome wipe across the finished icon */}
          <g clipPath="url(#onSpClip)">
            <rect
              className="on-anim-wipe"
              x="-50"
              y="-10"
              width="34"
              height="120"
              fill="url(#onSpWipe)"
              transform="skewX(-22)"
            />
          </g>
        </svg>
      </div>

      {/* Wordmark */}
      <div className="on-splash-brand">
        <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: "-0.035em", color: titleColor }}>
          Info
          <span
            style={{
              display: "inline-block",
              backgroundImage: `linear-gradient(135deg, ${palette.stop1}, ${palette.stop2})`,
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
              WebkitTextFillColor: "transparent",
            }}
          >
            NITC
          </span>
        </div>
        <div style={{ fontSize: 10.5, fontWeight: 700, letterSpacing: "0.18em", textTransform: "uppercase", color: subColor, marginTop: 4 }}>
          NIT CALICUT · CAMPUS PORTAL
        </div>
      </div>
    </div>
  );
}

/**
 * updateDynamicFavicon — Live-updates the browser tab favicon (<link rel="icon">)
 * with an inline Origami Notice SVG matching the active color theme (or Classic blue).
 */
export function updateDynamicFavicon(themeId = "crimson") {
  if (typeof document === "undefined") return;
  const classic = themeId === "classic";
  const palette = SPLASH_THEMES[themeId] || SPLASH_THEMES.crimson;
  const bg0 = classic ? "#123275" : "#222229";
  const bg1 = classic ? "#071c4a" : "#121217";
  const nFill = classic ? "#06163a" : "#111116";

  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" fill="none">` +
    `<defs>` +
    `<linearGradient id="bg" x1="0" y1="0" x2="96" y2="96" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0%" stop-color="${bg0}"/>` +
    `<stop offset="56%" stop-color="${bg1}"/>` +
    `<stop offset="100%" stop-color="${palette.bgEnd}"/>` +
    `</linearGradient>` +
    `<linearGradient id="card" x1="21" y1="16" x2="75" y2="80" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0%" stop-color="#ffffff"/>` +
    `<stop offset="100%" stop-color="#e8e8ee"/>` +
    `</linearGradient>` +
    `<linearGradient id="ear" x1="55" y1="16" x2="75" y2="36" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0%" stop-color="${palette.stop1}"/>` +
    `<stop offset="100%" stop-color="${palette.stop2}"/>` +
    `</linearGradient>` +
    `<linearGradient id="rim" x1="0" y1="0" x2="0" y2="96" gradientUnits="userSpaceOnUse">` +
    `<stop offset="0%" stop-color="rgba(255,255,255,0.42)"/>` +
    `<stop offset="100%" stop-color="rgba(255,255,255,0.08)"/>` +
    `</linearGradient>` +
    `</defs>` +
    `<rect width="96" height="96" rx="22" fill="url(#bg)"/>` +
    `<rect x="1" y="1" width="94" height="94" rx="21" stroke="url(#rim)" stroke-width="2"/>` +
    `<path d="M30 16H55L75 36V71C75 75.97 70.97 80 66 80H30C25.03 80 21 75.97 21 71V25C21 20.03 25.03 16 30 16Z" fill="url(#card)"/>` +
    `<path d="M31 70V41H39.4L56.6 61.8V41H65V70H56.6L39.4 49.2V70H31Z" fill="${nFill}"/>` +
    `<path d="M55 16L75 36H59.2C56.88 36 55 34.12 55 31.8V16Z" fill="url(#ear)"/>` +
    `</svg>`;

  const href = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  let link = document.querySelector('link[rel="icon"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }
  link.type = "image/svg+xml";
  link.href = href;
}
