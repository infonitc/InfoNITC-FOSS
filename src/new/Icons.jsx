// Apple SF Symbols–inspired minimalist vector icon kit for InfoNITC
// Zero external dependencies, crisp rounded geometry at every scale

const S = (size = 16, extra = {}) => ({
  width: size,
  height: size,
  flexShrink: 0,
  display: "inline-block",
  verticalAlign: "middle",
  ...extra,
});

const base = (size, props) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: props.strokeWidth || 1.85,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  style: S(size, props.style),
  "aria-hidden": "true",
});

export function Icon({ name, size = 16, style, strokeWidth }) {
  const p = base(size, { style, strokeWidth });
  switch (name) {
    case "mess":
      return (
        <svg {...p}>
          <path d="M4 3v7a3 3 0 0 0 3 3h0a3 3 0 0 0 3-3V3"/>
          <path d="M7 3v18"/>
          <path d="M18 3v18"/>
          <path d="M15 3v6a3 3 0 0 0 3 3"/>
        </svg>
      );
    case "bus":
      return (
        <svg {...p}>
          <rect x="4" y="3" width="16" height="15" rx="3.5"/>
          <path d="M4 11h16"/>
          <path d="M7 18v2.5M17 18v2.5"/>
          <circle cx="8" cy="14.5" r="1" fill="currentColor" stroke="none"/>
          <circle cx="16" cy="14.5" r="1" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "food":
      return (
        <svg {...p}>
          <path d="M3 10h18"/>
          <path d="M5 10v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8"/>
          <path d="M4 10l1.4-5.2A1.5 1.5 0 0 1 6.85 4h10.3a1.5 1.5 0 0 1 1.45 1.1L20 10"/>
          <path d="M9.5 20v-5.5a2.5 2.5 0 0 1 5 0V20"/>
        </svg>
      );
    case "lostfound":
      return (
        <svg {...p}>
          <circle cx="11" cy="11" r="7"/>
          <path d="M20 20l-3.8-3.8"/>
        </svg>
      );
    case "notice":
      return (
        <svg {...p}>
          <path d="M18 8a6 6 0 1 0-12 0c0 6.5-2.5 8.5-2.5 8.5h17S18 14.5 18 8z"/>
          <path d="M13.8 20.5a2 2 0 0 1-3.6 0"/>
        </svg>
      );
    case "contact":
      return (
        <svg {...p}>
          <path d="M21 16.5v3a2 2 0 0 1-2.18 2 19.5 19.5 0 0 1-8.5-3.05 19.2 19.2 0 0 1-5.9-5.9A19.5 19.5 0 0 1 1.38 4.1 2 2 0 0 1 3.36 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L7.35 9.9a15.8 15.8 0 0 0 6.75 6.75l1.27-1.26a2 2 0 0 1 2.11-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 21 16.5z"/>
        </svg>
      );
    case "club":
      return (
        <svg {...p}>
          <path d="M16 20v-1.8a3.8 3.8 0 0 0-3.8-3.8H6.8A3.8 3.8 0 0 0 3 18.2V20"/>
          <circle cx="9.5" cy="7.5" r="3.5"/>
          <path d="M21 20v-1.8a3.8 3.8 0 0 0-2.8-3.65"/>
          <path d="M15.8 4.1a3.5 3.5 0 0 1 0 6.8"/>
        </svg>
      );
    case "calendar":
      return (
        <svg {...p}>
          <rect x="3" y="4.5" width="18" height="16.5" rx="3"/>
          <path d="M8 2.5v4M16 2.5v4M3 9.5h18"/>
        </svg>
      );
    case "exam":
      return (
        <svg {...p}>
          <path d="M14 2.5H6.5A2.5 2.5 0 0 0 4 5v14a2.5 2.5 0 0 0 2.5 2.5h11A2.5 2.5 0 0 0 20 19V8.5L14 2.5z"/>
          <path d="M14 2.5V8.5h6"/>
          <path d="M8 13h8M8 16.5h6M8 9.5h2"/>
        </svg>
      );
    case "sun":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2.5v2M12 19.5v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2.5 12h2M19.5 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>
        </svg>
      );
    case "moon":
      return (
        <svg {...p}>
          <path d="M20.2 14.4A8.2 8.2 0 0 1 9.6 3.8a8.2 8.2 0 1 0 10.6 10.6z"/>
        </svg>
      );
    case "sliders":
      return (
        <svg {...p}>
          <path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3"/>
          <circle cx="4" cy="12" r="2"/>
          <circle cx="12" cy="10" r="2"/>
          <circle cx="20" cy="14" r="2"/>
        </svg>
      );
    case "shield":
      return (
        <svg {...p}>
          <path d="M12 2.5l7.5 3.2v5.8c0 5.1-3.3 8.6-7.5 10-4.2-1.4-7.5-4.9-7.5-10V5.7L12 2.5z"/>
        </svg>
      );
    case "download":
      return (
        <svg {...p}>
          <path d="M12 3.5v11.5M7.5 11l4.5 4.5 4.5-4.5"/>
          <path d="M4 17.5v1.5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1.5"/>
        </svg>
      );
    case "smartphone":
      return (
        <svg {...p}>
          <rect x="6" y="2.5" width="12" height="19" rx="2.8"/>
          <path d="M10.5 18.2h3"/>
        </svg>
      );
    case "message":
      return (
        <svg {...p}>
          <path d="M20 11.5a7.5 7.5 0 0 1-11.2 6.5L4 19.5l1.4-4.2A7.5 7.5 0 1 1 20 11.5z"/>
        </svg>
      );
    case "map":
      return (
        <svg {...p}>
          <path d="M3.5 6.5l5.5-2.5 6 2.5 5.5-2.5v13.5l-5.5 2.5-6-2.5-5.5 2.5V6.5z"/>
          <path d="M9 4v13.5M15 6.5V20"/>
        </svg>
      );
    case "mapPin":
      return (
        <svg {...p}>
          <path d="M20 10c0 6.2-8 11.5-8 11.5S4 16.2 4 10a8 8 0 1 1 16 0z"/>
          <circle cx="12" cy="10" r="2.7"/>
        </svg>
      );
    case "sparkles":
      return (
        <svg {...p}>
          <path d="M12 3l1.7 4.8L18.5 9.5l-4.8 1.7L12 16l-1.7-4.8-4.8-1.7 4.8-1.7L12 3z"/>
          <path d="M19 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2z"/>
        </svg>
      );
    case "shuffle":
      return (
        <svg {...p}>
          <path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/>
        </svg>
      );
    case "wifiOff":
      return (
        <svg {...p}>
          <path d="M2 2l20 20"/>
          <path d="M8.5 16.5a5 5 0 0 1 7 0"/>
          <path d="M5 13a10 10 0 0 1 4.2-2.3M15.4 10.9A10 10 0 0 1 19 13"/>
          <path d="M2 9.5a15 15 0 0 1 5.4-2.8M11.6 6.2A15 15 0 0 1 22 9.5"/>
          <circle cx="12" cy="19.5" r="1" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "pin":
      return (
        <svg {...p}>
          <path d="M15.5 4.5l4 4-3.5 3.5 1 4.5-4.5-1L8.5 19.5 4.5 20l.5-4 4-4-1-4.5 4.5 1 3-4z"/>
        </svg>
      );
    case "clipboard":
      return (
        <svg {...p}>
          <rect x="8" y="2.5" width="8" height="3.5" rx="1.2"/>
          <path d="M16 4.5h2a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6.5a2 2 0 0 1 2-2h2"/>
          <path d="M8.5 11.5h7M8.5 15.5h5"/>
        </svg>
      );
    case "info":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 16v-4.5"/>
          <circle cx="12" cy="8.2" r="0.8" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "alert":
      return (
        <svg {...p}>
          <path d="M10.3 3.9L2.5 17.5a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>
          <path d="M12 9.5v4.5"/>
          <circle cx="12" cy="17.2" r="0.8" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "ban":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9"/>
          <path d="M5.6 5.6l12.8 12.8"/>
        </svg>
      );
    case "stop":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9"/>
          <rect x="9" y="9" width="6" height="6" rx="1.2" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "checkCircle":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9"/>
          <path d="M8.5 12.2l2.3 2.3 4.8-5"/>
        </svg>
      );
    case "clock":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 7.5V12l3 2"/>
        </svg>
      );
    case "history":
      return (
        <svg {...p}>
          <path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/>
          <path d="M3.5 4v4.5H8"/>
          <path d="M12 7.5V12l3 1.8"/>
        </svg>
      );
    case "truck":
      return (
        <svg {...p}>
          <path d="M2.5 6.5h11v9.5h-11z"/>
          <path d="M13.5 9.5h4.2l2.8 3v3.5h-7"/>
          <circle cx="6.8" cy="17.5" r="2"/>
          <circle cx="17.2" cy="17.5" r="2"/>
        </svg>
      );
    case "box":
      return (
        <svg {...p}>
          <path d="M12 3l8.5 4.6v8.8L12 21l-8.5-4.6V7.6L12 3z"/>
          <path d="M3.5 7.6L12 12.2l8.5-4.6M12 12.2V21"/>
        </svg>
      );
    case "building":
      return (
        <svg {...p}>
          <path d="M3 20.5h18"/>
          <path d="M5 20.5V7l7-3.5L19 7v13.5"/>
          <path d="M9 11h1.5M13.5 11H15M9 15h1.5M13.5 15H15"/>
        </svg>
      );
    case "lifebuoy":
      return (
        <svg {...p}>
          <circle cx="12" cy="12" r="9"/>
          <circle cx="12" cy="12" r="3.8"/>
          <path d="M5.6 5.6l3.7 3.7M14.7 14.7l3.7 3.7M18.4 5.6l-3.7 3.7M9.3 14.7l-3.7 3.7"/>
        </svg>
      );
    case "wrench":
      return (
        <svg {...p}>
          <path d="M14.7 6.3a4.5 4.5 0 0 0 5.5 5.5l-9.9 9.9a2 2 0 0 1-2.8-2.8l9.9-9.9a4.5 4.5 0 0 0-2.7-2.7z"/>
        </svg>
      );
    case "car":
      return (
        <svg {...p}>
          <path d="M5 12l1.8-4.5A2 2 0 0 1 8.7 6.2h6.6a2 2 0 0 1 1.9 1.3L19 12"/>
          <rect x="3" y="12" width="18" height="6" rx="2"/>
          <path d="M6 18v1.5M18 18v1.5"/>
          <circle cx="7" cy="15" r="0.9" fill="currentColor" stroke="none"/>
          <circle cx="17" cy="15" r="0.9" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "auto":
      return (
        <svg {...p}>
          <path d="M5 13V8.2A2.7 2.7 0 0 1 7.7 5.5h6.6a3 3 0 0 1 2.8 2L19 13"/>
          <path d="M3.5 13h17v4a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17v-4z"/>
          <path d="M11 5.5V13"/>
          <circle cx="7" cy="18.5" r="1.7"/>
          <circle cx="17" cy="18.5" r="1.7"/>
        </svg>
      );
    case "grad":
      return (
        <svg {...p}>
          <path d="M2.5 9.5L12 4.5l9.5 5-9.5 5-9.5-5z"/>
          <path d="M6.5 11.7v4.6c0 1.4 2.5 2.7 5.5 2.7s5.5-1.3 5.5-2.7v-4.6"/>
          <path d="M21 10v5.5"/>
        </svg>
      );
    case "book":
      return (
        <svg {...p}>
          <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 21.5V5.5z"/>
          <path d="M4 18.5A2.5 2.5 0 0 1 6.5 16H20"/>
        </svg>
      );
    case "mail":
      return (
        <svg {...p}>
          <rect x="3" y="5" width="18" height="14" rx="2.5"/>
          <path d="M3.8 6.5L12 12.8l8.2-6.3"/>
        </svg>
      );
    case "tag":
      return (
        <svg {...p}>
          <path d="M12.3 3H5.5A2.5 2.5 0 0 0 3 5.5v6.8a2.5 2.5 0 0 0 .73 1.77l6.5 6.5a2.2 2.2 0 0 0 3.1 0l6.24-6.24a2.2 2.2 0 0 0 0-3.1l-6.5-6.5A2.5 2.5 0 0 0 12.3 3z"/>
          <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none"/>
        </svg>
      );
    case "ticket":
      return (
        <svg {...p}>
          <path d="M3 8.5A2 2 0 0 1 5 6.5h14a2 2 0 0 1 2 2v1.8a2 2 0 0 0 0 3.4v1.8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-1.8a2 2 0 0 0 0-3.4V8.5z"/>
          <path d="M13.5 6.5v11"/>
        </svg>
      );
    case "flame":
      return (
        <svg {...p}>
          <path d="M12.5 2.8c.7 3.2-1.8 4.9-1.8 7.5a3.3 3.3 0 0 0 5.5 2.4c.5 1 .8 2 .8 3.1a5.5 5.5 0 1 1-11 0c0-4.3 3.5-7.4 6.5-13z"/>
        </svg>
      );
    case "activity":
      return (
        <svg {...p}>
          <path d="M3 12h4l2.5-6.5 5 13 2.5-6.5H21"/>
        </svg>
      );
    case "leaf":
      return (
        <svg {...p}>
          <path d="M19.5 4.5C12 4.5 5.5 8.5 5.5 16.5c0 1.2.3 2.2.8 3 8 0 13.2-6 13.2-15z"/>
          <path d="M5 19.5L13 11.5"/>
        </svg>
      );
    case "droplet":
      return (
        <svg {...p}>
          <path d="M12 3.2S6 10 6 14.3a6 6 0 1 0 12 0C18 10 12 3.2 12 3.2z"/>
        </svg>
      );
    case "grain":
      return (
        <svg {...p}>
          <path d="M12 20V4"/>
          <path d="M12 8c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 13c-2.5 0-4-1.5-4-4 2.5 0 4 1.5 4 4zM12 8c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4zM12 13c2.5 0 4-1.5 4-4-2.5 0-4 1.5-4 4z"/>
        </svg>
      );
    case "zap":
      return (
        <svg {...p}>
          <path d="M13 2.5L4.5 13.5H12l-1 8 8.5-11H12l1-8z"/>
        </svg>
      );
    case "calculator":
      return (
        <svg {...p}>
          <rect x="4.5" y="2.5" width="15" height="19" rx="2.5"/>
          <path d="M8 6.5h8"/>
          <path d="M8.5 11.5h1M11.5 11.5h1M14.5 11.5h1M8.5 14.8h1M11.5 14.8h1M14.5 14.8h1M8.5 18h4M14.5 18h1"/>
        </svg>
      );
    case "chart":
      return (
        <svg {...p}>
          <path d="M4 19.5h16"/>
          <rect x="6" y="11" width="3" height="8.5" rx="1"/>
          <rect x="10.5" y="7" width="3" height="12.5" rx="1"/>
          <rect x="15" y="4" width="3" height="15.5" rx="1"/>
        </svg>
      );
    case "apple":
      return (
        <svg {...p}>
          <path d="M12 6.5c1.8-1.6 4.8-1.2 6 .8 1.5 2.4.7 6.8-1.2 9.6-1 1.4-2.1 2.4-3.3 2.4-1 0-1.4-.6-2.5-.6s-1.5.6-2.5.6c-1.2 0-2.3-1-3.3-2.4-1.9-2.8-2.7-7.2-1.2-9.6 1.2-2 4.2-2.4 6-.8z"/>
          <path d="M12 6.5c0-2 1.2-3.5 3-4"/>
        </svg>
      );
    case "edit":
      return (
        <svg {...p}>
          <path d="M11 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-6"/>
          <path d="M18.5 2.5a2.1 2.1 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
        </svg>
      );
    case "del":
      return (
        <svg {...p}>
          <path d="M3.5 6h17"/>
          <path d="M19 6l-1 13.5a2 2 0 0 1-2 1.8H8a2 2 0 0 1-2-1.8L5 6"/>
          <path d="M10 10.5v6M14 10.5v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
        </svg>
      );
    case "plus":
      return (
        <svg {...p} strokeWidth={2.2}>
          <path d="M12 5v14M5 12h14"/>
        </svg>
      );
    case "logout":
      return (
        <svg {...p}>
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
          <path d="M16 17l5-5-5-5M21 12H9"/>
        </svg>
      );
    case "check":
      return (
        <svg {...p} strokeWidth={2.4}>
          <path d="M20 6.5L9.5 17 4 11.5"/>
        </svg>
      );
    case "close":
      return (
        <svg {...p} strokeWidth={2.2}>
          <path d="M18 6L6 18M6 6l12 12"/>
        </svg>
      );
    case "key":
      return (
        <svg {...p}>
          <circle cx="7.5" cy="15.5" r="4.5"/>
          <path d="M10.8 12.2L20 3M17 6l3 3M14.5 8.5l2.5 2.5"/>
        </svg>
      );
    case "lock":
      return (
        <svg {...p}>
          <rect x="4" y="11" width="16" height="10" rx="2.5"/>
          <path d="M8 11V7.5a4 4 0 1 1 8 0V11"/>
        </svg>
      );
    case "eye":
      return (
        <svg {...p}>
          <path d="M2 12s3.8-7 10-7 10 7 10 7-3.8 7-10 7-10-7-10-7z"/>
          <circle cx="12" cy="12" r="2.8"/>
        </svg>
      );
    case "eyeOff":
      return (
        <svg {...p}>
          <path d="M17.9 17.9A10 10 0 0 1 12 19c-6.2 0-10-7-10-7a18 18 0 0 1 4.6-5.2"/>
          <path d="M9.9 5.2A9.5 9.5 0 0 1 12 5c6.2 0 10 7 10 7a18 18 0 0 1-2.2 3.1"/>
          <path d="M2 2l20 20"/>
        </svg>
      );
    case "save":
      return (
        <svg {...p}>
          <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
          <path d="M17 21v-7.5H7V21M7 3v4.5h8"/>
        </svg>
      );
    case "spin":
      return (
        <svg {...p} strokeWidth={2.2} style={S(size, { animation: "spin .75s linear infinite", ...style })}>
          <path d="M12 2.5v3.5M12 18v3.5M5.3 5.3l2.5 2.5M16.2 16.2l2.5 2.5M2.5 12H6M18 12h3.5M5.3 18.7l2.5-2.5M16.2 7.8l2.5-2.5"/>
        </svg>
      );
    case "hmenu":
      return (
        <svg {...p} strokeWidth={2.1}>
          <path d="M4 7h16M4 12h16M4 17h16"/>
        </svg>
      );
    case "chevDown":
      return (
        <svg {...p} strokeWidth={2.2}>
          <path d="M6 9.5l6 6 6-6"/>
        </svg>
      );
    case "chevLeft":
      return (
        <svg {...p} strokeWidth={2.2}>
          <path d="M15 6l-6 6 6 6"/>
        </svg>
      );
    case "chevRight":
      return (
        <svg {...p} strokeWidth={2.2}>
          <path d="M9 6l6 6-6 6"/>
        </svg>
      );
    case "reorder":
      return (
        <svg {...p}>
          <path d="M7 16l-4-4 4-4M17 8l4 4-4 4M3 12h18"/>
        </svg>
      );
    case "drag":
      return (
        <svg {...p} style={S(size, { opacity: 0.42, ...style })}>
          <path d="M8 7h8M8 12h8M8 17h8"/>
        </svg>
      );
    case "image":
      return (
        <svg {...p}>
          <rect x="3" y="4" width="18" height="16" rx="2.8"/>
          <circle cx="8.5" cy="9.2" r="1.5"/>
          <path d="M21 15.5l-4.8-4.8L6.5 20"/>
        </svg>
      );
    case "link":
      return (
        <svg {...p}>
          <path d="M10 13.5a4.5 4.5 0 0 0 6.8.5l2.7-2.7a4.5 4.5 0 0 0-6.4-6.4l-1.5 1.5"/>
          <path d="M14 10.5a4.5 4.5 0 0 0-6.8-.5L4.5 12.7a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5"/>
        </svg>
      );
    case "menu":
      return (
        <svg {...p}>
          <path d="M4 6h16M4 12h16M4 18h10"/>
        </svg>
      );
    default:
      return null;
  }
}
