import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { loadData, saveData, loginAdmin, logoutAdmin, changeAdminPassword, onAuthChanged, loadSecrets } from "../firebase.js";
import { DEFAULT_DATA, DEFAULT_CONTACTS, DEFAULT_DINING, DAYS, MESS_GROUPS } from "../defaultData.js";
import FoodDiningSection from "./FoodDining.jsx";
import ContactsSection   from "./Contacts.jsx";
import { useDragReorder } from "../useDrag.js";
import ExamSchedule from "./ExamSchedule.jsx";
import ClubsSection from "./Clubs.jsx";
import SpinWheel from "./SpinWheel.jsx";
import AcademicCalendar from "./AcademicCalendar.jsx";
import NutritionPopup from "./NutritionPopup.jsx";
import { getRotationalNutrition, getEMessNutrition } from "../nutritionData.js";
import LostFound from "./LostFound.jsx";
import AnnouncementManager, { AnnouncementBanner } from "./Announcement.jsx";
import { Icon } from "./Icons.jsx";
import NewUITour, { TOUR_STORAGE_KEY } from "./NewUITour.jsx";
import GlassTabs from "./GlassTabs.jsx";

const COLOR_THEMES = [
  {
    id: "crimson", label: "Crimson", swatch: "#fa233b",
    darkNavy: "#ff375f", darkBlue: "#ff6482",
    lightNavy: "#e01831", lightBlue: "#fa233b",
    darkBadgeBg: "rgba(250,35,59,0.16)",  darkBadgeBd: "rgba(255,55,95,0.36)",  darkBadgeTx: "#ff6482",
    lightBadgeBg: "rgba(250,35,59,0.10)", lightBadgeBd: "rgba(250,35,59,0.24)", lightBadgeTx: "#d6132c",
    wordmarkGrad: "linear-gradient(135deg,#ff5e7a,#fa233b)",
    logoStop1: "#ff6482", logoStop2: "#fa233b", logoBgEnd: "#350b16", logoShadow: "rgba(250,35,59,0.28)",
  },
  {
    id: "cobalt", label: "Cobalt", swatch: "#0a84ff",
    darkNavy: "#3898ff", darkBlue: "#64d2ff",
    lightNavy: "#0066dc", lightBlue: "#0a84ff",
    darkBadgeBg: "rgba(10,132,255,0.16)",  darkBadgeBd: "rgba(56,152,255,0.36)", darkBadgeTx: "#64b5ff",
    lightBadgeBg: "rgba(10,132,255,0.10)", lightBadgeBd: "rgba(10,132,255,0.25)", lightBadgeTx: "#005ecb",
    wordmarkGrad: "linear-gradient(135deg,#64d2ff,#0a84ff)",
    logoStop1: "#64d2ff", logoStop2: "#0a84ff", logoBgEnd: "#0b1e3b", logoShadow: "rgba(10,132,255,0.28)",
  },
  {
    id: "emerald", label: "Emerald", swatch: "#10b981",
    darkNavy: "#34d399", darkBlue: "#63e6be",
    lightNavy: "#047857", lightBlue: "#10b981",
    darkBadgeBg: "rgba(16,185,129,0.16)",  darkBadgeBd: "rgba(52,211,153,0.36)", darkBadgeTx: "#6ee7b7",
    lightBadgeBg: "rgba(16,185,129,0.11)", lightBadgeBd: "rgba(16,185,129,0.26)", lightBadgeTx: "#047857",
    wordmarkGrad: "linear-gradient(135deg,#34d399,#10b981)",
    logoStop1: "#63e6be", logoStop2: "#10b981", logoBgEnd: "#072b20", logoShadow: "rgba(16,185,129,0.28)",
  },
  {
    id: "amethyst", label: "Amethyst", swatch: "#a855f7",
    darkNavy: "#bf5af2", darkBlue: "#da8fff",
    lightNavy: "#7e22ce", lightBlue: "#a855f7",
    darkBadgeBg: "rgba(168,85,247,0.16)",  darkBadgeBd: "rgba(191,90,242,0.36)", darkBadgeTx: "#d8b4fe",
    lightBadgeBg: "rgba(147,51,234,0.10)", lightBadgeBd: "rgba(147,51,234,0.25)", lightBadgeTx: "#7e22ce",
    wordmarkGrad: "linear-gradient(135deg,#d8b4fe,#a855f7)",
    logoStop1: "#da8fff", logoStop2: "#9333ea", logoBgEnd: "#250c3b", logoShadow: "rgba(168,85,247,0.28)",
  },
  {
    id: "amber", label: "Amber", swatch: "#f59e0b",
    darkNavy: "#ffb340", darkBlue: "#ffd60a",
    lightNavy: "#b45309", lightBlue: "#d97706",
    darkBadgeBg: "rgba(245,158,11,0.16)",  darkBadgeBd: "rgba(255,179,64,0.36)", darkBadgeTx: "#fcd34d",
    lightBadgeBg: "rgba(217,119,6,0.11)",  lightBadgeBd: "rgba(217,119,6,0.26)",  lightBadgeTx: "#b45309",
    wordmarkGrad: "linear-gradient(135deg,#ffd60a,#f59e0b)",
    logoStop1: "#ffd60a", logoStop2: "#f59e0b", logoBgEnd: "#331e08", logoShadow: "rgba(245,158,11,0.28)",
  },
  {
    id: "graphite", label: "Graphite", swatch: "#8e8e93",
    darkNavy: "#e5e5ea", darkBlue: "#aeaeb2",
    lightNavy: "#2c2c2e", lightBlue: "#636366",
    darkBadgeBg: "rgba(255,255,255,0.11)", darkBadgeBd: "rgba(255,255,255,0.22)", darkBadgeTx: "#e5e5ea",
    lightBadgeBg: "rgba(44,44,46,0.08)",   lightBadgeBd: "rgba(44,44,46,0.18)",    lightBadgeTx: "#2c2c2e",
    wordmarkGrad: "linear-gradient(135deg,#d1d1d6,#8e8e93)",
    logoStop1: "#e5e5ea", logoStop2: "#8e8e93", logoBgEnd: "#242428", logoShadow: "rgba(142,142,147,0.28)",
  },
];

function makeTheme(dark, colorId = "crimson") {
  const ct = COLOR_THEMES.find(c => c.id === colorId) || COLOR_THEMES[0];
  return {
    isDark: dark,
    colorId: ct.id,
    bg: "var(--lg-bg-base)",
    surface: "var(--lg-surface)",
    surface2: "var(--lg-surface-2)",
    border: "var(--lg-border)",
    text: "var(--lg-text)",
    muted: "var(--lg-muted)",
    navy: dark ? ct.darkNavy : ct.lightNavy,
    blue: dark ? ct.darkBlue : ct.lightBlue,
    light: "var(--lg-light)",
    inputBg: "var(--lg-input-bg)",
    headerGrad: "var(--lg-header-bg)",
    navBg: "var(--lg-nav-bg)",
    mutedCard: "var(--lg-muted-card)",
    accentGrad: "var(--lg-accent-grad)",
    wordmarkGrad: ct.wordmarkGrad,
    logoStop1: ct.logoStop1,
    logoStop2: ct.logoStop2,
    logoBgEnd: ct.logoBgEnd,
    logoShadow: ct.logoShadow,
    badgeAccentBg: dark ? ct.darkBadgeBg : ct.lightBadgeBg,
    badgeAccentBd: dark ? ct.darkBadgeBd : ct.lightBadgeBd,
    badgeAccentTx: dark ? ct.darkBadgeTx : ct.lightBadgeTx,
    badgeBlueBg:   dark ? ct.darkBadgeBg : ct.lightBadgeBg,
    badgeBlueBd:   dark ? ct.darkBadgeBd : ct.lightBadgeBd,
    badgeBlueTx:   dark ? ct.darkBadgeTx : ct.lightBadgeTx,
    badgeGreenBg:  dark ? "rgba(48,209,88,0.16)"   : "rgba(52,199,89,0.12)",
    badgeGreenBd:  dark ? "rgba(48,209,88,0.34)"   : "rgba(52,199,89,0.28)",
    badgeGreenTx:  dark ? "#30d158"                : "#1f7a38",
    badgeAmberBg:  dark ? "rgba(255,159,10,0.16)"  : "rgba(255,149,0,0.13)",
    badgeAmberBd:  dark ? "rgba(255,159,10,0.36)"  : "rgba(255,149,0,0.32)",
    badgeAmberTx:  dark ? "#ffd60a"                : "#9a5400",
    badgeRedBg:    dark ? "rgba(255,69,58,0.18)"   : "rgba(255,59,48,0.11)",
    badgeRedBd:    dark ? "rgba(255,69,58,0.36)"   : "rgba(255,59,48,0.28)",
    badgeRedTx:    dark ? "#ff6961"                : "#c81e1e",
  };
}

const TAG_COLORS = {
  Academic: "#fa233b", Event: "#ff9f0a", Hostel: "#30d158", General: "#636366",
  Holiday:  "#ff453a", Exam:  "#bf5af2", Technical: "#fa233b", Cultural: "#ff9f0a",
  Social:   "#30d158", Arts:  "#ac8e68", Literary: "#bf5af2", Sports: "#32ade6",
};
const MEALS       = ["breakfast","lunch","eveningTea","dinner"];
const MEAL_LABELS = {breakfast:"Breakfast",lunch:"Lunch",eveningTea:"Evening Tea / Snacks",dinner:"Dinner"};

function useWidth() {
  const [w,setW] = useState(()=>window.innerWidth);
  useEffect(()=>{const fn=()=>setW(window.innerWidth);window.addEventListener("resize",fn);return()=>window.removeEventListener("resize",fn);},[]);
  return w;
}
function useDarkMode() {
  const [dark,setDark] = useState(()=>{
    const s=localStorage.getItem("nitc_dark");
    if(s!==null)return s==="true";
    return true;
  });
  const toggle = ()=>setDark(d=>{const n=!d;localStorage.setItem("nitc_dark",String(n));return n;});
  return [dark,toggle];
}
function useGlassSettings() {
  const [colorTheme, setColorThemeState] = useState(() => {
    const s = localStorage.getItem("nitc_color_theme");
    return COLOR_THEMES.some(c => c.id === s) ? s : "crimson";
  });
  const [profile, setProfileState] = useState(() => {
    const s = localStorage.getItem("nitc_glass_profile");
    return (s === "clear" || s === "balanced" || s === "frosted") ? s : "frosted";
  });
  const [animations, setAnimationsState] = useState(() => {
    const s = localStorage.getItem("nitc_animations");
    if (s !== null) return s === "true";
    return true;
  });
  const [reduceBlur, setReduceBlurState] = useState(() => localStorage.getItem("nitc_reduce_blur") === "true");
  const [oled, setOledState] = useState(() => localStorage.getItem("nitc_oled") === "true");

  const setColorTheme = (c) => {
    localStorage.setItem("nitc_color_theme", c);
    setColorThemeState(c);
  };
  const setProfile = (p) => {
    localStorage.setItem("nitc_glass_profile", p);
    setProfileState(p);
  };
  const toggleAnimations = () => {
    setAnimationsState(v => {
      const next = !v;
      localStorage.setItem("nitc_animations", String(next));
      return next;
    });
  };
  const toggleReduceBlur = () => {
    setReduceBlurState(v => {
      const next = !v;
      localStorage.setItem("nitc_reduce_blur", String(next));
      return next;
    });
  };
  const toggleOled = () => {
    setOledState(v => {
      const next = !v;
      localStorage.setItem("nitc_oled", String(next));
      return next;
    });
  };
  return {
    colorTheme, setColorTheme,
    profile, setProfile,
    animations, toggleAnimations,
    reduceBlur, toggleReduceBlur,
    oled, toggleOled,
  };
}
function useOnlineStatus() {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on  = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online",  on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online",  on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

function useMessPref() {
  const getDefault = () => {
    try {
      const saved = JSON.parse(localStorage.getItem("nitc_mess_pref")||"null");
      if (saved) {
        const now = new Date();
        const key = `${now.getFullYear()}-${now.getMonth()}`;
        if (saved.monthKey === key) return { group: saved.group, mess: saved.mess };
      }
    } catch {}
    return null;
  };

  const [pref, setPref] = useState(getDefault);

  const save = (group, mess) => {
    const now = new Date();
    const monthKey = `${now.getFullYear()}-${now.getMonth()}`;
    const val = { group, mess, monthKey };
    localStorage.setItem("nitc_mess_pref", JSON.stringify(val));
    setPref({ group, mess });
  };

  const clear = () => {
    localStorage.removeItem("nitc_mess_pref");
    setPref(null);
  };

  return [pref, save, clear];
}
function useSwipe(onSwipeLeft, onSwipeRight) {
  const touchStartX = useRef(null);
  const touchStartY = useRef(null);

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      if (dx < 0) onSwipeLeft();
      else        onSwipeRight();
    }
    touchStartX.current = null;
    touchStartY.current = null;
  };

  return { onTouchStart, onTouchEnd };
}

function FeedbackButton() {
  const FORM_LINK = "https://docs.google.com/forms/d/e/1FAIpQLSe6pacpeXI7btFxQOGEuAVERRgLI_zHYIJex3Tbrsf3vNXVXw/viewform?usp=publish-editor";
  return (
    <a
      href={FORM_LINK}
      target="_blank"
      rel="noopener noreferrer"
      title="Give Feedback"
      aria-label="Give Feedback"
      className="lg-fab"
      style={{
        position: "fixed",
        bottom: 24,
        right: 20,
        zIndex: 500,
        background: "var(--lg-accent-grad)",
        color: "#fff",
        borderRadius: 50,
        width: 52,
        height: 52,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textDecoration: "none",
      }}
    >
      <Icon name="message" size={22} strokeWidth={2} />
    </a>
  );
}
function ThavalimButton({ show }) {
  if (!show) return null;
  return (
    <a
      href="https://thavalam.vercel.app"
      target="_blank"
      rel="noopener noreferrer"
      title="Campus Map – Thavalam"
      aria-label="Campus Map – Thavalam"
      className="lg-fab"
      style={{
        position:"fixed", bottom:84, right:20, zIndex:500,
        background:"linear-gradient(135deg, rgba(48,209,88,0.92), rgba(22,163,74,0.94))",
        color:"#fff", borderRadius:50,
        width:52, height:52, display:"flex", alignItems:"center",
        justifyContent:"center",
        textDecoration:"none",
      }}
    >
      <Icon name="map" size={21} strokeWidth={2} />
    </a>
  );
}
function InstallButton({ T }) {
  const [prompt,       setPrompt]       = useState(() => window.__deferredInstallPrompt || null);
  const [showGuide,    setShowGuide]    = useState(false);
  const [isStandalone, setIsStandalone] = useState(
    () => window.matchMedia("(display-mode: standalone)").matches
       || window.navigator.standalone === true
  );

  useEffect(() => {
    if (window.__deferredInstallPrompt) {
      setPrompt(window.__deferredInstallPrompt);
    }

    const promptHandler = (e) => {
      e.preventDefault();
      window.__deferredInstallPrompt = e;
      setPrompt(e);
    };
    const readyHandler = () => {
      if (window.__deferredInstallPrompt) {
        setPrompt(window.__deferredInstallPrompt);
      }
    };
    const installedHandler = () => {
      window.__deferredInstallPrompt = null;
      setPrompt(null);
      setShowGuide(false);
      setIsStandalone(true);
    };

    window.addEventListener("beforeinstallprompt", promptHandler);
    window.addEventListener("nitc-install-ready", readyHandler);
    window.addEventListener("appinstalled", installedHandler);
    window.addEventListener("nitc-app-installed", installedHandler);

    const mq = window.matchMedia("(display-mode: standalone)");
    const mqHandler = (e) => setIsStandalone(e.matches);
    if (mq.addEventListener) mq.addEventListener("change", mqHandler);
    else if (mq.addListener) mq.addListener(mqHandler);

    return () => {
      window.removeEventListener("beforeinstallprompt", promptHandler);
      window.removeEventListener("nitc-install-ready", readyHandler);
      window.removeEventListener("appinstalled", installedHandler);
      window.removeEventListener("nitc-app-installed", installedHandler);
      if (mq.removeEventListener) mq.removeEventListener("change", mqHandler);
      else if (mq.removeListener) mq.removeListener(mqHandler);
    };
  }, []);

  // Lock body scroll & support Escape key when guide modal is open
  useEffect(() => {
    if (!showGuide) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setShowGuide(false); };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [showGuide]);

  if (isStandalone) return null;

  const ua        = navigator.userAgent.toLowerCase();
  const isIOS     = /iphone|ipad|ipod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isSamsung = /samsungbrowser/.test(ua);
  const isFirefox = /firefox/.test(ua);
  const isMobileUA = /android|iphone|ipad|ipod|mobile/.test(ua) || isIOS;

  const getGuide = () => {
    if (isIOS) return [
      <>Tap the <strong>Share</strong> button in Safari's toolbar</>,
      <>Scroll down and tap <strong>"Add to Home Screen"</strong></>,
      <>Tap <strong>"Add"</strong> in the top-right corner</>,
    ];
    if (isSamsung) return [
      <>Tap the <strong>menu button</strong> at the bottom</>,
      <>Tap <strong>"Add page to"</strong> → <strong>"Home screen"</strong></>,
      <>Tap <strong>"Add"</strong> to confirm</>,
    ];
    if (isFirefox && isMobileUA) return [
      <>Tap the <strong>menu button</strong> in the address bar</>,
      <>Tap <strong>"Install"</strong> or <strong>"Add to Home Screen"</strong></>,
      <>Tap <strong>"Add"</strong> to confirm</>,
    ];
    if (!isMobileUA) return [
      <>Click the <strong>Install icon</strong> on the right side of the address bar (or open the browser menu)</>,
      <>Select <strong>"Install InfoNITC"</strong> or <strong>"Save and Share → Install"</strong></>,
      <>Click <strong>"Install"</strong> to launch it as an app</>,
    ];
    return [
      <>Tap the <strong>menu button</strong> at the top right</>,
      <>Tap <strong>"Add to Home screen"</strong> or <strong>"Install app"</strong></>,
      <>Tap <strong>"Add"</strong> or <strong>"Install"</strong></>,
    ];
  };

  const handleClick = async () => {
    const deferred = prompt || window.__deferredInstallPrompt;
    if (deferred) {
      try {
        await deferred.prompt();
        const choice = await deferred.userChoice;
        window.__deferredInstallPrompt = null;
        setPrompt(null);
        if (choice?.outcome === "accepted") {
          setIsStandalone(true);
        }
      } catch {
        window.__deferredInstallPrompt = null;
        setPrompt(null);
        setShowGuide(true);
      }
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        onClick={handleClick}
        title="Install InfoNITC"
        aria-label="Install InfoNITC"
        className="lg-chip-active"
        style={{
          borderRadius: 999,
          width: 36,
          height: 36,
          cursor: "pointer",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          touchAction: "manipulation",
          flexShrink: 0,
        }}
      >
        <Icon name="download" size={16} strokeWidth={2.1} />
      </button>

      {showGuide && createPortal(
        <div onClick={() => setShowGuide(false)} className="lg-modal-backdrop" style={{
          position: "fixed", inset: 0,
          zIndex: 9999, overflowY: "auto", padding: 16,
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <div onClick={e => e.stopPropagation()} className="lg-modal" style={{
            padding: 24,
            width: "100%", maxWidth: 360,
            margin: "auto", position: "relative",
          }}>
            <button onClick={() => setShowGuide(false)} aria-label="Close" className="lg-glass-btn" style={{
              position: "absolute", top: 14, right: 14,
              borderRadius: "50%", width: 30, height: 30,
              display: "flex", alignItems: "center", justifyContent: "center",
              cursor: "pointer", color: T.text,
            }}>
              <Icon name="close" size={14} />
            </button>
            <div style={{ textAlign: "center", marginBottom: 20 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 15, margin: "0 auto 10px",
                background: T.badgeAccentBg, border: `1px solid ${T.badgeAccentBd}`,
                color: T.navy, display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                <Icon name="smartphone" size={24} />
              </div>
              <div style={{ fontSize: 18, fontWeight: 800, color: T.text, letterSpacing: "-0.02em" }}>
                Install InfoNITC
              </div>
              <div style={{ fontSize: 12.5, color: T.muted, marginTop: 4 }}>
                Add to your Home Screen for instant offline access
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {getGuide().map((step, i) => (
                <div key={i} className="lg-panel" style={{
                  display: "flex", alignItems: "flex-start", gap: 12,
                  padding: "11px 14px", borderRadius: 14,
                }}>
                  <span style={{
                    width: 22, height: 22, borderRadius: 999, flexShrink: 0,
                    background: T.badgeAccentBg, color: T.navy,
                    fontSize: 12, fontWeight: 800,
                    display: "flex", alignItems: "center", justifyContent: "center", marginTop: 1,
                  }}>
                    {i + 1}
                  </span>
                  <div style={{ fontSize: 13.5, color: T.text, lineHeight: 1.55 }}>
                    {step}
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowGuide(false)} className="lg-chip-active" style={{
              width: "100%", borderRadius: 14, padding: 12, fontSize: 14,
              fontWeight: 700, cursor: "pointer", marginTop: 20,
            }}>
              Got it
            </button>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

function Logo({size=40, T}){
  const stop1  = T?.logoStop1  || "#ff6482";
  const stop2  = T?.logoStop2  || "#fa233b";
  const bgEnd  = T?.logoBgEnd  || "#350b16";
  const shadow = T?.logoShadow || "rgba(250,35,59,0.28)";
  const uid    = T?.colorId    || "crimson";
  return(
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" style={{filter:`drop-shadow(0 5px 14px ${shadow})`,flexShrink:0}}>
      <defs>
        <linearGradient id={`bcBg_${uid}`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#26262c"/>
          <stop offset="55%" stopColor="#141418"/>
          <stop offset="100%" stopColor={bgEnd}/>
        </linearGradient>
        <linearGradient id={`bcAccent_${uid}`} x1="10" y1="10" x2="18" y2="38" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={stop1}/>
          <stop offset="100%" stopColor={stop2}/>
        </linearGradient>
        <linearGradient id={`bcRim_${uid}`} x1="0" y1="0" x2="0" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.42)"/>
          <stop offset="100%" stopColor="rgba(255,255,255,0.06)"/>
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#bcBg_${uid})`}/>
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="12.25" stroke={`url(#bcRim_${uid})`} strokeWidth="1.5"/>
      <circle cx="14" cy="13.2" r="3.5" fill={`url(#bcAccent_${uid})`}/>
      <rect x="11.4" y="19" width="5.2" height="17" rx="2.6" fill={`url(#bcAccent_${uid})`}/>
      <path d="M21.8 36V19h4.4l7.2 11.4V19h4.4v17h-4.4l-7.2-11.4V36h-4.4z" fill="#f5f5f7"/>
    </svg>
  );
}

function DarkToggle({dark,toggle}){
  return(
    <button data-tour="dark-toggle" onClick={toggle} title={dark?"Switch to Light Mode":"Switch to Dark Mode"} aria-label={dark?"Switch to Light Mode":"Switch to Dark Mode"}
      className="lg-glass-btn"
      style={{borderRadius:999,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",
        cursor:"pointer",flexShrink:0,touchAction:"manipulation"}}>
      <Icon name={dark?"sun":"moon"} size={16} strokeWidth={1.9} />
    </button>
  );
}

function ToggleRow({ label, sub, value, onClick, T }) {
  return (
    <button onClick={onClick}
      style={{
        width: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
        gap: 10, background: T.light, border: `1px solid ${T.border}`, borderRadius: 13,
        padding: "9px 11px", color: T.text, textAlign: "left", cursor: "pointer",
      }}>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 12.5, fontWeight: 600, color: T.text }}>{label}</div>
        {sub && <div style={{ fontSize: 10.5, color: T.muted, marginTop: 1 }}>{sub}</div>}
      </div>
      <span style={{
        width: 38, height: 22, borderRadius: 999, padding: 2, flexShrink: 0,
        background: value ? "var(--lg-accent-solid)" : "rgba(142,142,147,0.34)",
        display: "flex", alignItems: "center",
        justifyContent: value ? "flex-end" : "flex-start",
        transition: "background 0.22s var(--spring)",
      }}>
        <span style={{
          width: 18, height: 18, borderRadius: "50%", background: "#fff",
          boxShadow: "0 2px 5px rgba(0,0,0,0.32)",
        }}/>
      </span>
    </button>
  );
}

function GlassStudioToggle({ colorTheme, setColorTheme, profile, setProfile, animations, toggleAnimations, reduceBlur, toggleReduceBlur, oled, toggleOled, dark, onSwitchUI, onReplayTour, T }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <button
        data-tour="studio"
        onClick={() => setOpen(o => !o)}
        title="Appearance & Motion"
        aria-label="Appearance & Motion"
        className="lg-glass-btn"
        style={{
          borderRadius: 999, width: 36, height: 36,
          display: "flex", alignItems: "center", justifyContent: "center",
          cursor: "pointer", flexShrink: 0, touchAction: "manipulation",
          color: open ? T.navy : T.text,
          borderColor: open ? T.navy : undefined,
        }}
      >
        <Icon name="sliders" size={16} strokeWidth={1.9} />
      </button>

      {open && (
        <div className="lg-dropdown" style={{
          position: "absolute", top: "calc(100% + 10px)", right: 0, zIndex: 350,
          width: 276, maxWidth: "calc(100vw - 24px)", maxHeight: "82dvh", overflowY: "auto",
          borderRadius: 22, padding: 14,
        }}>
          {/* Interface Version Switcher (NITC_new <-> Classic) */}
          {onSwitchUI && (
            <>
              <div style={{ fontSize: 11, fontWeight: 800, color: T.muted, textTransform: "uppercase", letterSpacing: 0.9, marginBottom: 8, paddingLeft: 2 }}>
                Interface Style
              </div>
              <div style={{
                display: "grid", gridTemplateColumns: "1fr 1fr", gap: 4,
                background: T.light, borderRadius: 12, padding: 3, marginBottom: 14,
                border: `1px solid ${T.border}`,
              }}>
                <button
                  type="button"
                  className="lg-chip-active"
                  style={{
                    border: "none", borderRadius: 9, padding: "7px 6px",
                    fontSize: 11.5, fontWeight: 700, cursor: "default",
                    color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                  }}>
                  <Icon name="sparkles" size={12} />
                  <span>New UI</span>
                </button>
                <button
                  type="button"
                  onClick={() => { setOpen(false); onSwitchUI("classic"); }}
                  style={{
                    border: "none", borderRadius: 9, padding: "7px 6px",
                    fontSize: 11.5, fontWeight: 700, cursor: "pointer",
                    background: "transparent", color: T.text,
                    display: "flex", alignItems: "center", justifyContent: "center", gap: 5,
                  }}>
                  <Icon name="history" size={12} />
                  <span>Classic</span>
                </button>
              </div>
            </>
          )}

          {/* 6-Option Color Theme Selector */}
          <div style={{ fontSize: 11, fontWeight: 800, color: T.muted, textTransform: "uppercase", letterSpacing: 0.9, marginBottom: 8, paddingLeft: 2 }}>
            Color Theme
          </div>
          <div style={{
            display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6,
            marginBottom: 14,
          }}>
            {COLOR_THEMES.map(ct => {
              const active = colorTheme === ct.id;
              return (
                <button
                  key={ct.id}
                  onClick={() => setColorTheme(ct.id)}
                  style={{
                    display: "flex", alignItems: "center", gap: 6,
                    padding: "7px 8px", borderRadius: 12, cursor: "pointer",
                    background: active ? T.badgeAccentBg : T.light,
                    border: `1.5px solid ${active ? ct.swatch : T.border}`,
                    color: active ? T.text : T.muted,
                    fontSize: 11, fontWeight: active ? 700 : 600,
                    boxShadow: active ? `0 4px 12px -3px ${ct.swatch}66` : "inset 0 1px 0 var(--lg-rim-top)",
                  }}
                >
                  <span style={{
                    width: 13, height: 13, borderRadius: "50%", flexShrink: 0,
                    background: ct.swatch,
                    boxShadow: `inset 0 1px 1px rgba(255,255,255,0.45), 0 0 0 1.5px rgba(255,255,255,0.22)`,
                  }}/>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{ct.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: 11, fontWeight: 800, color: T.muted, textTransform: "uppercase", letterSpacing: 0.9, marginBottom: 8, paddingLeft: 2 }}>
            Liquid Glass Surface
          </div>
          <GlassTabs
            variant="segmented"
            radius={9}
            activeId={profile}
            onChange={setProfile}
            T={T}
            containerStyle={{
              display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4,
              background: T.light, borderRadius: 12, padding: 3, marginBottom: 12,
              boxShadow: "none",
            }}
            btnStyle={(active) => ({
              padding: "6px 4px",
              fontSize: 11.5, fontWeight: 700,
              color: active ? "#fff" : T.text,
            })}
            items={[
              { id: "clear", label: "Clear" },
              { id: "balanced", label: "Balanced" },
              { id: "frosted", label: "Frosted" },
            ]}
          />

          <div style={{ fontSize: 11, fontWeight: 800, color: T.muted, textTransform: "uppercase", letterSpacing: 0.9, marginBottom: 8, paddingLeft: 2 }}>
            Motion &amp; Performance
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
            <ToggleRow
              label="Animations"
              sub="Tab slides, jelly press & touch glow"
              value={animations}
              onClick={toggleAnimations}
              T={T}
            />
            <ToggleRow
              label="Reduce Dynamic Blur"
              sub="Solid surfaces for battery saving"
              value={reduceBlur}
              onClick={toggleReduceBlur}
              T={T}
            />
            {dark && (
              <ToggleRow
                label="OLED Pure Black"
                sub="True #000000 dark backdrop"
                value={oled}
                onClick={toggleOled}
                T={T}
              />
            )}
          </div>

          {onReplayTour && (
            <button
              type="button"
              onClick={() => { setOpen(false); onReplayTour(); }}
              style={{
                width: "100%", marginTop: 10, padding: "8px 11px",
                borderRadius: 12, background: "transparent",
                border: `1px dashed ${T.border}`, color: T.muted,
                fontSize: 12, fontWeight: 600, cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
              }}
            >
              <Icon name="sparkles" size={13} style={{ color: T.navy }} />
              <span>Replay Quick Tour</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}

const IC={
  mess:      <Icon name="mess" size={16}/>,
  bus:       <Icon name="bus" size={16}/>,
  notice:    <Icon name="notice" size={16}/>,
  contact:   <Icon name="contact" size={16}/>,
  club:      <Icon name="club" size={16}/>,
  calendar:  <Icon name="calendar" size={16}/>,
  food:      <Icon name="food" size={16}/>,
  exam:      <Icon name="exam" size={16}/>,
  shield:    <Icon name="shield" size={15}/>,
  edit:      <Icon name="edit" size={14}/>,
  del:       <Icon name="del" size={14}/>,
  plus:      <Icon name="plus" size={14}/>,
  logout:    <Icon name="logout" size={15}/>,
  check:     <Icon name="check" size={14}/>,
  close:     <Icon name="close" size={13}/>,
  key:       <Icon name="key" size={14}/>,
  eye:       <Icon name="eye" size={16}/>,
  eyeOff:    <Icon name="eyeOff" size={16}/>,
  save:      <Icon name="save" size={14}/>,
  spin:      <Icon name="spin" size={15}/>,
  hmenu:     <Icon name="hmenu" size={18}/>,
  lostfound: <Icon name="lostfound" size={16}/>,
  chevDown:  <Icon name="chevDown" size={14}/>,
};

const Tag=({label})=>(
  <span style={{display:"inline-block",background:TAG_COLORS[label]||"#636366",color:"#fff",
    fontSize:10,fontWeight:700,letterSpacing:.7,padding:"3px 9px",borderRadius:999,textTransform:"uppercase",whiteSpace:"nowrap",
    boxShadow:"inset 0 1px 0 rgba(255,255,255,0.28)"}}>
    {label}
  </span>
);
function Btn({onClick,variant="primary",style={},disabled=false,children,T}){
  const base={border:"none",borderRadius:12,padding:"9px 15px",fontSize:13,fontWeight:600,
    display:"inline-flex",alignItems:"center",gap:6,
    opacity:disabled?.5:1,cursor:disabled?"default":"pointer",touchAction:"manipulation",minHeight:38,flexShrink:0};
  const v={
    primary:{background:"var(--lg-accent-grad)",color:"#fff",border:"1px solid rgba(255,255,255,0.24)",boxShadow:"inset 0 1px 0 rgba(255,255,255,0.34), 0 6px 18px -4px var(--lg-accent-glow)"},
    secondary:{background:T.light,color:T.text,border:`1px solid ${T.border}`,boxShadow:"inset 0 1px 0 var(--lg-rim-top)"},
    danger:{background:"none",color:"#ff453a",padding:"5px 7px",minHeight:"auto"},
    ghost:{background:"none",color:T.navy,padding:"5px 7px",minHeight:"auto"},
  };
  return <button onClick={onClick} disabled={disabled} style={{...base,...v[variant],...style}}>{children}</button>;
}
const Inp=({style={},T,...p})=>(
  <input style={{width:"100%",border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 13px",
    fontSize:15,boxSizing:"border-box",background:T.inputBg,color:T.text,fontFamily:"inherit",
    WebkitAppearance:"none",backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)",...style}} {...p}/>
);
const Txa=({style={},T,...p})=>(
  <textarea style={{width:"100%",border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 13px",
    fontSize:15,boxSizing:"border-box",background:T.inputBg,color:T.text,
    resize:"vertical",fontFamily:"inherit",backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)",...style}} {...p}/>
);
const Sel=({children,style={},T,...p})=>(
  <select style={{width:"100%",border:`1px solid ${T.border}`,borderRadius:12,padding:"10px 13px",
    fontSize:15,boxSizing:"border-box",background:T.inputBg,color:T.text,
    fontFamily:"inherit",WebkitAppearance:"none",appearance:"none",backdropFilter:"blur(12px)",WebkitBackdropFilter:"blur(12px)",...style}} {...p}>{children}</select>
);
function PwInp({value,onChange,placeholder,T}){
  const [show,setShow]=useState(false);
  return(
    <div style={{position:"relative"}}>
      <Inp T={T} type={show?"text":"password"} value={value} onChange={onChange} placeholder={placeholder} style={{paddingRight:42}}/>
      <button type="button" onClick={()=>setShow(s=>!s)}
        style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",
          background:"none",border:"none",color:T.muted,cursor:"pointer",display:"flex",padding:4,touchAction:"manipulation"}}>
        {show?IC.eyeOff:IC.eye}
      </button>
    </div>
  );
}
const Fld=({label,children,T})=>(
  <div style={{marginBottom:10}}>
    {label&&<div style={{fontSize:11,fontWeight:700,color:T.muted,marginBottom:5,letterSpacing:.6,textTransform:"uppercase"}}>{label}</div>}
    {children}
  </div>
);
const FC=({title,onCancel,onSave,children,T})=>(
  <div className="lg-panel" style={{padding:18,marginBottom:16}}>
    {title&&<div style={{fontWeight:800,color:T.navy,marginBottom:12,fontSize:14}}>{title}</div>}
    {children}
    <div style={{display:"flex",gap:8,marginTop:10,flexWrap:"wrap"}}>
      <Btn onClick={onSave} T={T}>{IC.save} Save</Btn>
      <Btn onClick={onCancel} variant="secondary" T={T}>{IC.close} Cancel</Btn>
    </div>
  </div>
);
const SH=({title,subtitle,T})=>(
  <div style={{marginBottom:20}}>
    <h2 style={{fontSize:24,fontWeight:800,color:T.text,margin:0,marginBottom:4,letterSpacing:"-0.03em"}}>{title}</h2>
    <p style={{fontSize:13,color:T.muted,margin:0}}>{subtitle}</p>
  </div>
);
const Ov=({onClose,children,T})=>createPortal(
  <div onClick={onClose} className="lg-modal-backdrop" style={{position:"fixed",inset:0,
    display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,
    padding:16,overflowY:"auto"}}>
    <div onClick={e=>e.stopPropagation()} className="lg-modal" style={{
      padding:24,width:"100%",maxWidth:360,margin:"auto"}}>
      {children}
    </div>
  </div>,
  document.body
);

function parseTime(str){
  const clean=str.replace(/\(S\)/g,"").trim();
  const [time,mer]=clean.split(" ");
  let [h,m]=time.split(":").map(Number);
  if(mer==="PM"&&h!==12)h+=12;
  if(mer==="AM"&&h===12)h=0;
  return h*60+m;
}
function getBusStatus(timings){
  const now=new Date();
  const nowMins=now.getHours()*60+now.getMinutes();
  const parsed=timings.map(t=>parseTime(t));
  let nextIdx=-1;
  for(let i=0;i<parsed.length;i++){if(parsed[i]>=nowMins){nextIdx=i;break;}}
  return{parsed,nowMins,nextIdx};
}

export default function NewApp({
  data, setData, saving, saveMsg, isAdmin, setIsAdmin, appLoading, section, setSection: setSectionProp, onSwitchUI,
}){
  const [slideDir,     setSlideDir]     = useState("none");
  const [showLogin,    setShowLogin]    = useState(false);
  const [showPwChange, setShowPwCh]     = useState(false);
  const [showTour,     setShowTour]     = useState(false);
  const [mobileMenu,   setMobileMenu]   = useState(false);
  const [showNavDropdown, setShowNavDropdown] = useState(false);
  const [scrolled,     setScrolled]     = useState(false);
  const [navPressed,   setNavPressed]   = useState(false);
  const [dark,         toggleDark]      = useDarkMode();
  const {
    colorTheme, setColorTheme,
    profile: glassProfile, setProfile: setGlassProfile,
    animations, toggleAnimations,
    reduceBlur, toggleReduceBlur,
    oled, toggleOled,
  } = useGlassSettings();
  const T   = useMemo(()=>makeTheme(dark, colorTheme),[dark, colorTheme]);
  const w   = useWidth();
  const mob = w<640;
  const xs  = w<420;
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (appLoading) return;
    try {
      if (localStorage.getItem(TOUR_STORAGE_KEY) !== "done") {
        const timer = setTimeout(() => setShowTour(true), 360);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, [appLoading]);

  const navScrollRef = useRef(null);
  const navDropRef   = useRef(null);
  const tabRefs = useRef({});
  const [pillStyle, setPillStyle] = useState({ x: 0, width: 0, ready: false });

  useEffect(()=>{
    const root = document.documentElement;
    root.dataset.ui = "new";
    root.dataset.theme = dark ? "dark" : "light";
    root.dataset.color = colorTheme;
    root.dataset.glass = glassProfile;
    root.dataset.reduceBlur = reduceBlur ? "true" : "false";
    root.dataset.animations = animations ? "on" : "off";
    root.dataset.oled = oled ? "true" : "false";
    document.body.style.background = "";
    document.body.style.color = "";
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", dark ? (oled ? "#000000" : "#09090b") : "#f5f5f7");
  }, [dark, colorTheme, glassProfile, reduceBlur, animations, oled]);

  // Close section dropdown on outside click or Escape (immune to header backdrop-filter containing block)
  useEffect(() => {
    if (!showNavDropdown) return;
    const onPointerDown = (e) => {
      if (navDropRef.current && !navDropRef.current.contains(e.target)) {
        setShowNavDropdown(false);
      }
    };
    const onKey = (e) => { if (e.key === "Escape") setShowNavDropdown(false); };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [showNavDropdown]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        setScrolled(window.scrollY > 10);
        raf = 0;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!animations) return;
    let raf = 0;
    let lastEvent = null;
    const update = () => {
      raf = 0;
      if (!lastEvent) return;
      const card = lastEvent.target?.closest?.(".lg-card");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--gx", `${lastEvent.clientX - rect.left}px`);
      card.style.setProperty("--gy", `${lastEvent.clientY - rect.top}px`);
    };
    const onMove = (e) => {
      lastEvent = e;
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [animations]);



  const handleLogout=async()=>{await logoutAdmin();setIsAdmin(false);};

  const DEFAULT_NAV = [
    {id:"mess",     label:"Mess Menu",    icon:IC.mess},
    {id:"buses",    label:"Bus Schedule", icon:IC.bus},
    {id:"food",     label:"Food & Dining",icon:IC.food},
    {id:"lostfound",label:"Lost & Found", icon:IC.lostfound},
    {id:"notices",  label:"Notices",      icon:IC.notice},
    {id:"contacts", label:"Contacts",     icon:IC.contact},
    {id:"clubs",    label:"Clubs",        icon:IC.club},
    {id:"calendar", label:"Calendar",     icon:IC.calendar},
    {id:"exams",    label:"Exam Schedule",icon:IC.exam},
  ];

  const savedOrder = data?.navOrder;
  const nav = savedOrder
    ? savedOrder.map(id => DEFAULT_NAV.find(n => n.id===id)).filter(Boolean)
        .concat(DEFAULT_NAV.filter(n => !savedOrder.includes(n.id)))
    : DEFAULT_NAV;

  const setNav = (newNav) => {
    setData({ ...data, navOrder: newNav.map(n => n.id) });
  };
  const resetNav = () => {
    setData({ ...data, navOrder: DEFAULT_NAV.map(n => n.id) });
  };

  const [messPref, saveMessPref, clearMessPref] = useMessPref();
  const [reorderMode, setReorderMode] = useState(false);
  const dragNavIdx = useRef(null);
  const dragNavOver = useRef(null);

  const handleNavDragStart = (i) => { dragNavIdx.current = i; };
  const handleNavDragEnter = (i) => { dragNavOver.current = i; };
  const handleNavDragEnd   = () => {
    if (dragNavIdx.current===null || dragNavOver.current===null) return;
    if (dragNavIdx.current===dragNavOver.current) return;
    const copy = [...nav];
    const [moved] = copy.splice(dragNavIdx.current, 1);
    copy.splice(dragNavOver.current, 0, moved);
    setNav(copy);
    dragNavIdx.current = null;
    dragNavOver.current = null;
  };
  const navIds = nav.map(n => n.id);

  const selectSection = useCallback((nextId) => {
    if (nextId === section) {
      window.scrollTo({ top: 0, behavior: animations ? "smooth" : "auto" });
      return;
    }
    const currIdx = navIds.indexOf(section);
    const nextIdx = navIds.indexOf(nextId);
    setSlideDir(nextIdx > currIdx ? "right" : "left");
    setSectionProp(nextId);
  }, [section, navIds, animations, setSectionProp]);

  const navOrderKey = navIds.join(",");
  useEffect(() => {
    if (appLoading) return;
    const el = tabRefs.current[section];
    if (!el) return;
    setPillStyle({ x: el.offsetLeft, width: el.offsetWidth, ready: true });
    if (el.scrollIntoView) {
      el.scrollIntoView({ behavior: animations ? "smooth" : "auto", inline: "center", block: "nearest" });
    }
  }, [section, w, appLoading, navOrderKey, reorderMode, animations]);

  const goNext = () => {
    const idx = navIds.indexOf(section);
    if (idx < navIds.length - 1) selectSection(navIds[idx + 1]);
  };
  const goPrev = () => {
    const idx = navIds.indexOf(section);
    if (idx > 0) selectSection(navIds[idx - 1]);
  };

  const swipeHandlers = useSwipe(goNext, goPrev);

  if(appLoading) return(
    <>
      <div className="lg-ambient" aria-hidden="true">
        <div className="lg-orb lg-orb-1"/>
        <div className="lg-orb lg-orb-2"/>
        <div className="lg-orb lg-orb-3"/>
      </div>
      <div className="lg-app" style={{minHeight:"100dvh",display:"flex",alignItems:"center",justifyContent:"center",
        flexDirection:"column",gap:16}}>
        <div className="lg-card" style={{padding:"30px 40px",display:"flex",flexDirection:"column",alignItems:"center",gap:14}}>
          <Logo size={56} T={T}/>
          <div style={{color:T.text,fontWeight:800,fontSize:20,letterSpacing:"-0.03em"}}>
            Info<span style={{color:T.navy}}>NITC</span>
          </div>
          <div style={{color:T.muted,fontSize:13,display:"flex",alignItems:"center",gap:8}}>{IC.spin} Loading campus data…</div>
        </div>
      </div>
    </>
  );

  const props={data,setData,isAdmin,T,isMobile:mob,isSmall:xs};
  const viewAnimClass = slideDir === "right" ? "lg-slide-right" : slideDir === "left" ? "lg-slide-left" : "lg-view-enter";

  return(
    <>
      <div className="lg-ambient" aria-hidden="true">
        <div className="lg-orb lg-orb-1"/>
        <div className="lg-orb lg-orb-2"/>
        <div className="lg-orb lg-orb-3"/>
      </div>

      <div className="lg-app">

        <header className={`lg-header${scrolled ? " lg-scrolled" : ""}`}>
          {!isOnline && (
            <div style={{
              background: T.badgeAmberBg,
              borderBottom: `1px solid ${T.badgeAmberBd}`,
              padding: "8px 16px", textAlign: "center",
              fontSize: 12, fontWeight: 600, color: T.badgeAmberTx,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
            }}>
              <Icon name="wifiOff" size={14} />
              <span>You are offline — showing last saved data. Some features may be unavailable.</span>
            </div>
          )}

          <div style={{maxWidth:960,margin:"0 auto",padding:`0 ${mob?"12px":"20px"}`,
            display:"flex",justifyContent:"space-between",alignItems:"center",height:mob?56:64}}>
            <div style={{display:"flex",alignItems:"center",gap:10}}>
              <Logo size={mob?34:40} T={T}/>
              <div>
                <div style={{display:"flex",alignItems:"baseline",gap:1}}>
                  <span style={{fontSize:mob?18:21,fontWeight:800,color:T.text,letterSpacing:"-0.03em"}}>Info</span>
                  <span className="lg-wordmark-accent" style={{fontSize:mob?18:21,fontWeight:800,
                    letterSpacing:"-0.03em"}}>NITC</span>
                </div>
                {!xs&&<div style={{fontSize:9.5,color:T.muted,letterSpacing:1.1,textTransform:"uppercase",marginTop:-1,fontWeight:600}}>NIT Calicut · Campus Portal</div>}
              </div>
            </div>

            <div style={{display:"flex",alignItems:"center",gap:6}}>
              {saving&&<div style={{display:"flex",alignItems:"center",fontSize:12,color:T.muted}}>{IC.spin}</div>}
              {saveMsg&&(
                <span style={{
                  fontSize:11,fontWeight:700,
                  color: saveMsg.includes("Saved") ? T.badgeGreenTx : T.badgeRedTx,
                  display:"inline-flex",alignItems:"center",gap:4,
                }}>
                  <Icon name={saveMsg.includes("Saved")?"check":"alert"} size={12}/>
                  {saveMsg}
                </span>
              )}
              <InstallButton T={T}/>
              <DarkToggle dark={dark} toggle={toggleDark}/>
              <GlassStudioToggle
                colorTheme={colorTheme}
                setColorTheme={setColorTheme}
                profile={glassProfile}
                setProfile={setGlassProfile}
                animations={animations}
                toggleAnimations={toggleAnimations}
                reduceBlur={reduceBlur}
                toggleReduceBlur={toggleReduceBlur}
                oled={oled}
                toggleOled={toggleOled}
                dark={dark}
                onSwitchUI={onSwitchUI}
                onReplayTour={() => setShowTour(true)}
                T={T}
              />
              {isAdmin?(<>
                {!mob&&<button onClick={()=>setShowPwCh(true)}
                  className="lg-glass-btn"
                  style={{color:T.badgeAmberTx,borderRadius:999,padding:"7px 12px",fontSize:12,fontWeight:700,
                    display:"flex",alignItems:"center",gap:5,cursor:"pointer",touchAction:"manipulation"}}>
                  {IC.key} Password
                </button>}
                <button onClick={handleLogout}
                  className="lg-glass-btn"
                  style={{padding:"7px 12px",borderRadius:999,fontSize:12,fontWeight:700,
                    display:"flex",alignItems:"center",gap:5,cursor:"pointer",touchAction:"manipulation"}}>
                  {IC.logout}{!xs&&<span> Logout</span>}
                </button>
                {mob&&<button onClick={()=>setMobileMenu(o=>!o)}
                  className="lg-glass-btn"
                  style={{borderRadius:999,width:36,height:36,display:"flex",alignItems:"center",justifyContent:"center",
                    cursor:"pointer",touchAction:"manipulation"}}>
                  {IC.hmenu}
                </button>}
              </>):(
                <button onClick={()=>setShowLogin(true)}
                  className="lg-glass-btn"
                  style={{padding:xs?"7px 10px":"7px 13px",borderRadius:999,display:"flex",alignItems:"center",
                    gap:6,fontSize:12.5,fontWeight:700,cursor:"pointer",touchAction:"manipulation"}}>
                  {IC.shield}{!xs&&<span> Admin</span>}
                </button>
              )}
            </div>
          </div>

          {mobileMenu&&isAdmin&&(
            <div style={{background:T.surface2,borderTop:`1px solid ${T.border}`,padding:"10px 14px"}}>
              <button onClick={()=>{setShowPwCh(true);setMobileMenu(false);}}
                className="lg-glass-btn"
                style={{color:T.badgeAmberTx,
                  borderRadius:12,padding:"10px 14px",fontSize:14,fontWeight:700,width:"100%",
                  display:"flex",alignItems:"center",gap:8,cursor:"pointer",touchAction:"manipulation"}}>
                {IC.key} Change Password
              </button>
            </div>
          )}

          {isAdmin&&(
            <div style={{background:T.badgeAmberBg,borderTop:`1px solid ${T.badgeAmberBd}`,padding:"6px 16px",
              fontSize:11,fontWeight:700,color:T.badgeAmberTx,
              display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:6}}>
              <span style={{display:"flex",alignItems:"center",gap:5}}>{IC.shield} Admin Mode — edits save to Firebase instantly</span>
              <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                <button
                  onClick={()=>setReorderMode(r=>!r)}
                  style={{background:T.surface,border:`1px solid ${T.badgeAmberBd}`,
                    color:T.badgeAmberTx,borderRadius:999,padding:"3px 10px",fontSize:11,fontWeight:700,
                    cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
                  <Icon name={reorderMode?"check":"reorder"} size={12}/>
                  {reorderMode ? "Done Reordering" : "Reorder Tabs"}
                </button>
                {reorderMode && (
                  <button onClick={resetNav}
                    style={{background:T.surface,border:`1px solid ${T.badgeAmberBd}`,
                      color:T.badgeAmberTx,borderRadius:999,padding:"3px 10px",fontSize:11,fontWeight:700,
                      cursor:"pointer"}}>
                    Reset
                  </button>
                )}
                <button
                  onClick={()=>setData({...data, showThavalam:!data.showThavalam})}
                  style={{background:T.surface,border:`1px solid ${T.badgeAmberBd}`,
                    color:T.badgeAmberTx,borderRadius:999,padding:"3px 10px",fontSize:11,fontWeight:700,
                    cursor:"pointer",display:"flex",alignItems:"center",gap:5}}>
                  <Icon name="map" size={12}/>
                  Thavalam: {data.showThavalam ? "ON" : "OFF"}
                </button>
              </div>
            </div>
          )}

          <div className="lg-nav-strip">
            <div style={{maxWidth:960,margin:"0 auto",display:"flex",alignItems:"center",
              padding:`0 ${mob?"6px":"12px"}`,gap:5}}>
              <div ref={navScrollRef} data-tour="nav-bar" className="nav-scroll"
                style={{display:"flex",overflowX:"auto",flex:1,minWidth:0,position:"relative",padding:"5px 2px",gap:2}}>
                {!reorderMode && pillStyle.ready && (
                  <div
                    className={`lg-nav-indicator${navPressed ? " lg-nav-lifting" : ""}`}
                    style={{
                      width: pillStyle.width,
                      transform: `translate3d(${pillStyle.x}px, 0, 0) scale(${navPressed ? 1.035 : 1})`,
                    }}
                  />
                )}
                {nav.map((n,navI) => {
                  const isActive = section === n.id;
                  return (
                    <button
                      key={n.id}
                      ref={el => { tabRefs.current[n.id] = el; }}
                      onClick={() => { if(!reorderMode){ selectSection(n.id); setMobileMenu(false); } }}
                      onPointerDown={() => setNavPressed(true)}
                      onPointerUp={() => setNavPressed(false)}
                      onPointerLeave={() => setNavPressed(false)}
                      draggable={reorderMode}
                      onDragStart={() => handleNavDragStart(navI)}
                      onDragEnter={() => handleNavDragEnter(navI)}
                      onDragEnd={handleNavDragEnd}
                      onDragOver={e => e.preventDefault()}
                      style={{
                        position: "relative",
                        zIndex: 1,
                        padding: mob ? "7px 12px" : "8px 14px",
                        color: isActive ? (dark ? "#ffffff" : T.text) : T.muted,
                        fontSize: mob ? 11.5 : 12.5,
                        display: "flex", alignItems: "center", gap: 6,
                        fontWeight: isActive ? 700 : 600,
                        whiteSpace: "nowrap",
                        borderRadius: 999,
                        border: reorderMode ? `1px dashed ${T.border}` : "1px solid transparent",
                        touchAction: "manipulation", flexShrink: 0,
                        cursor: reorderMode ? "grab" : "pointer",
                        opacity: reorderMode ? .88 : 1,
                        background: reorderMode ? T.light : "transparent",
                      }}>
                      <span style={{display:"flex",color:isActive ? T.navy : "inherit"}}>{n.icon}</span>
                      <span>{n.label}</span>
                    </button>
                  );
                })}
              </div>

              <div ref={navDropRef} style={{ position: "relative", flexShrink: 0 }}>
              <button
                data-tour="nav-dropdown"
                onClick={() => setShowNavDropdown(s => !s)}
                aria-label="All sections"
                className="lg-glass-btn"
                style={{
                  borderRadius: 999,
                  width: mob ? 34 : 36,
                  height: mob ? 34 : 36,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", flexShrink: 0, touchAction: "manipulation",
                  color: showNavDropdown ? T.navy : T.text,
                  borderColor: showNavDropdown ? T.navy : undefined,
                }}>
                <span style={{ display:"flex", transform: showNavDropdown ? "rotate(180deg)" : "none", transition:"transform .28s var(--spring)" }}>
                  {IC.chevDown}
                </span>
              </button>

            {showNavDropdown && (
              <div className="lg-dropdown" style={{
                position:"absolute", top:"calc(100% + 10px)", right: 0, zIndex:300,
                borderRadius: 20,
                minWidth: 232, maxWidth: 280, overflow:"hidden",
                padding: 6,
              }}>
                {nav.map(n => (
                  <button key={n.id}
                    onClick={() => { selectSection(n.id); setShowNavDropdown(false); setMobileMenu(false); }}
                    style={{ width:"100%", display:"flex", alignItems:"center", gap:10,
                      padding:"10px 14px", border:"none", borderRadius: 13,
                      background: section===n.id ? T.badgeAccentBg : "transparent",
                      color: section===n.id ? T.navy : T.text,
                      fontSize:13.5, fontWeight: section===n.id ? 700 : 500,
                      cursor:"pointer", textAlign:"left", marginBottom: 2 }}>
                    <span style={{ color: section===n.id ? T.navy : T.muted, display:"flex" }}>{n.icon}</span>
                    <span style={{ flex: 1 }}>{n.label}</span>
                    {section===n.id && <Icon name="check" size={14} />}
                  </button>
                ))}
              </div>
            )}
              </div>
            </div>
          </div>
        </header>

        <AnnouncementBanner data={data} section={section} T={T} isMobile={mob}/>

        <main
          style={{maxWidth:960,margin:"0 auto",padding:mob?"16px 12px 92px":"26px 20px 92px"}}
          {...(mob ? swipeHandlers : {})}
        >
          <div key={section} className={viewAnimClass}>
            {section==="mess"      && <MessSection {...props} messPref={messPref} saveMessPref={saveMessPref} clearMessPref={clearMessPref}/>}
            {section==="buses"     && <BusSection      {...props}/>}
            {section==="food"      && <FoodDiningSection {...props}/>}
            {section==="lostfound" && <LostFound {...props}/>}
            {section==="notices"   && <NoticesSection  {...props}/>}
            {section==="contacts"  && <ContactsSection {...props}/>}
            {section==="clubs"     && <ClubsSection    {...props}/>}
            {section==="calendar"  && <AcademicCalendar {...props}/>}
            {section==="exams"     && <ExamSchedule     {...props}/>}
          </div>
        </main>

        {showLogin && <LoginModal T={T} onClose={()=>setShowLogin(false)} onLogin={(secrets)=>{
          setIsAdmin(true);
          setShowLogin(false);
          if (secrets?.clubPins) {
            setData({...data, clubPins: secrets.clubPins});
          }
        }}/>}
        {showPwChange && <PwChangeModal T={T} onClose={()=>setShowPwCh(false)}/>}
        {section === "food" && (
          <SpinWheel places={data?.dining || []} T={T} showThavalam={data?.showThavalam} />
        )}
        <ThavalimButton show={data?.showThavalam} />
        <FeedbackButton />
        <NewUITour
          open={showTour}
          onClose={() => setShowTour(false)}
          T={T}
          colorThemes={COLOR_THEMES}
          colorTheme={colorTheme}
          setColorTheme={setColorTheme}
          dark={dark}
          toggleDark={toggleDark}
        />
      </div>
    </>
  );
}

function LoginModal({onClose,onLogin,T}){
  const [email,setEmail]=useState("");
  const [pw,setPw]=useState("");const [err,setErr]=useState("");const [loading,setLoading]=useState(false);
  const attempt=async()=>{
    if(!pw)return;setLoading(true);setErr("");
    try{
      await loginAdmin(email,pw);
      onLogin();
    }
    catch(e){setErr(e.code==="auth/invalid-credential"?"Incorrect email or password.":"Login failed.");}
    finally{setLoading(false);}
  };
  return(
    <Ov onClose={onClose} T={T}>
      <div style={{textAlign:"center",marginBottom:20}}>
        <div style={{display:"flex",justifyContent:"center"}}><Logo size={48} T={T}/></div>
        <div style={{marginTop:12,fontSize:19,fontWeight:800,color:T.text,letterSpacing:"-0.02em"}}>Admin Login</div>
        <div style={{fontSize:13,color:T.muted,marginTop:3}}>Sign in with your admin account</div>
      </div>
      <Fld label="Email" T={T}><Inp T={T} value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="Enter admin email"/></Fld>
      <Fld label="Password" T={T}><PwInp T={T} value={pw} onChange={e=>setPw(e.target.value)} placeholder="Your password"/></Fld>
      {err&&<div style={{color:"#ff453a",fontSize:13,marginBottom:8,textAlign:"center"}}>{err}</div>}
      <Btn onClick={attempt} disabled={loading} T={T} style={{width:"100%",justifyContent:"center",padding:12,marginBottom:8,marginTop:4}}>
        {loading?IC.spin:IC.shield} {loading?"Signing in…":"Sign In"}
      </Btn>
      <Btn onClick={onClose} variant="secondary" T={T} style={{width:"100%",justifyContent:"center"}}>Cancel</Btn>
    </Ov>
  );
}
function PwChangeModal({onClose,T}){
  const [c,setC]=useState("");const [n,setN]=useState("");const [cf,setCf]=useState("");
  const [err,setErr]=useState("");const [ok,setOk]=useState(false);const [loading,setLoading]=useState(false);
  const handle=async()=>{
    setErr("");
    if(!c||!n||!cf)return setErr("Fill in all fields.");
    if(n.length<8)return setErr("New password must be ≥ 8 characters.");
    if(n!==cf)return setErr("Passwords don't match.");
    setLoading(true);
    try{await changeAdminPassword(c,n);setOk(true);setTimeout(onClose,2000);}
    catch(e){setErr(e.code?.includes("credential")?"Current password incorrect.":"Failed. Try again.");}
    finally{setLoading(false);}
  };
  return(
    <Ov onClose={onClose} T={T}>
      <div style={{textAlign:"center",marginBottom:20}}>
        <div style={{
          width: 48, height: 48, borderRadius: 15, margin: "0 auto 10px",
          background: T.badgeAccentBg, border: `1px solid ${T.badgeAccentBd}`,
          color: T.navy, display: "flex", alignItems: "center", justifyContent: "center",
        }}>
          <Icon name="key" size={22} />
        </div>
        <div style={{fontSize:19,fontWeight:800,color:T.text,letterSpacing:"-0.02em"}}>Change Password</div>
        <div style={{fontSize:13,color:T.muted,marginTop:3}}>Updates your Firebase admin password</div>
      </div>
      {ok?(
        <div style={{textAlign:"center",padding:"20px 0"}}>
          <div style={{color:"#30d158",marginBottom:10,display:"flex",justifyContent:"center"}}>
            <Icon name="checkCircle" size={42} />
          </div>
          <div style={{color:"#30d158",fontWeight:700,fontSize:15}}>Password changed!</div>
        </div>
      ):(<>
        <Fld label="Current Password" T={T}><PwInp T={T} value={c} onChange={e=>setC(e.target.value)} placeholder="Current password"/></Fld>
        <Fld label="New Password" T={T}><PwInp T={T} value={n} onChange={e=>setN(e.target.value)} placeholder="Min 8 characters"/></Fld>
        <Fld label="Confirm New Password" T={T}><PwInp T={T} value={cf} onChange={e=>setCf(e.target.value)} placeholder="Repeat new password"/></Fld>
        {err&&<div style={{color:"#ff453a",fontSize:13,marginBottom:8}}>{err}</div>}
        <Btn onClick={handle} disabled={loading} T={T} style={{width:"100%",justifyContent:"center",padding:12,marginBottom:8,marginTop:4}}>
          {loading?IC.spin:IC.key} {loading?"Changing…":"Change Password"}
        </Btn>
        <Btn onClick={onClose} variant="secondary" T={T} style={{width:"100%",justifyContent:"center"}}>Cancel</Btn>
      </>)}
    </Ov>
  );
}

function MessSection({data,setData,isAdmin,T,isMobile,messPref,saveMessPref,clearMessPref}){
  const todayIdx=new Date().getDay()===0?6:new Date().getDay()-1;
  const [aDay,setADay]=useState(DAYS[todayIdx]);
  const [aGrp,setAGrp]=useState(messPref?.group||"Boys (A–G, PG2)");
  const [aMess,setAMess]=useState(messPref?.mess||"Mess A");
  const [ed,setEd]=useState(null);const [ev,setEv]=useState("");
  const [nutrition,     setNutrition]     = useState(null);
  const [nutritionMeal, setNutritionMeal] = useState(null);
  const save=()=>{
    const nd={...data,messMenu:{...data.messMenu,[ed.mess]:{...data.messMenu[ed.mess],
      [ed.day]:{...data.messMenu[ed.mess][ed.day],[ed.meal]:ev}}}};
    setData(nd);setEd(null);
  };
  const dm=data.messMenu[aMess]?.[aDay];
  const dl=dm?._dayKey||"";
  const chip=(a,sm)=>({
    borderRadius: sm ? 12 : 999,
    padding: sm ? "6px 12px" : "7px 15px",
    fontSize: sm ? 11.5 : 12,
    fontWeight: 700,
    cursor: "pointer",
    touchAction: "manipulation",
    whiteSpace: "nowrap",
    background: a ? undefined : T.light,
    color: a ? "#fff" : T.text,
  });

  const getNutrition = (meal) => {
    const isEMess = aMess === "Mess E (Pure Veg)";
    if (isEMess) {
      return getEMessNutrition(aDay, meal);
    } else {
      return getRotationalNutrition(dl, meal);
    }
  };
  return(
    <div>
      <SH title="Mess Menu" subtitle="Official NITC 2025–26 · 7-day rotational cycle" T={T}/>
      <GlassTabs
        variant="chips"
        radius={999}
        activeId={aGrp}
        onChange={(g) => { setAGrp(g); setAMess(MESS_GROUPS[g][0]); }}
        T={T}
        containerStyle={{ gap: 7, marginBottom: 10 }}
        btnStyle={() => ({
          padding: "7px 15px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
        })}
        items={Object.keys(MESS_GROUPS).map(g => ({ id: g, label: g }))}
      />
      <GlassTabs
        key={aGrp}
        variant="chips"
        radius={12}
        activeId={aMess}
        onChange={setAMess}
        T={T}
        containerStyle={{ gap: 6, marginBottom: 14 }}
        btnStyle={() => ({
          padding: "6px 12px", fontSize: 11.5, fontWeight: 700, whiteSpace: "nowrap",
        })}
        items={MESS_GROUPS[aGrp].filter(m => data.messMenu[m]).map(m => ({
          id: m,
          label: m.replace("Mess ", ""),
        }))}
      />
      <GlassTabs
        variant="segmented"
        radius={10}
        activeId={aDay}
        onChange={setADay}
        T={T}
        containerStyle={{ marginBottom: 14, width: "100%", padding: 4, borderRadius: 14 }}
        btnStyle={() => ({
          padding: "8px 0", fontSize: 11, fontWeight: 700,
          textTransform: "uppercase", letterSpacing: 0.7, flex: 1, minWidth: 0,
        })}
        items={DAYS.map(d => ({ id: d, label: d.slice(0, 3) }))}
      />
      {dl&&(
        <div style={{fontSize:12,color:T.muted,marginBottom:10,paddingLeft:2,display:"flex",alignItems:"center",gap:6}}>
          <Icon name="clipboard" size={14} style={{color:T.navy}} />
          <span><strong style={{color:T.text}}>{dl}</strong> · {aMess} · {aDay}</span>
        </div>
      )}

      <div className="lg-panel" style={{
        padding:"12px 15px",marginBottom:14,display:"flex",alignItems:"center",
        justifyContent:"space-between",flexWrap:"wrap",gap:10}}>
        <div>
          <div style={{fontSize:12.5,fontWeight:700,color:T.text,marginBottom:2,display:"flex",alignItems:"center",gap:6}}>
            <Icon name="pin" size={14} style={{color:T.navy}} />
            <span>My Mess This Month</span>
          </div>
          <div style={{fontSize:12,color:T.muted}}>
            {messPref
              ? <span>Set to <strong style={{color:T.navy}}>{messPref.mess}</strong> — auto-selected on every visit this month</span>
              : "Set your mess to auto-select it every time you visit"}
          </div>
        </div>
        <div style={{display:"flex",gap:6}}>
          <button
            onClick={()=>{ saveMessPref(aGrp,aMess); }}
            className="lg-chip-active"
            style={{borderRadius:999,padding:"7px 14px",fontSize:12,fontWeight:700,cursor:"pointer",whiteSpace:"nowrap",display:"inline-flex",alignItems:"center",gap:5}}>
            {messPref?.mess===aMess && <Icon name="check" size={12} />}
            <span>{messPref?.mess===aMess ? "Saved" : "Set as My Mess"}</span>
          </button>
          {messPref && (
            <button onClick={clearMessPref}
              className="lg-glass-btn"
              style={{borderRadius:999,padding:"7px 12px",fontSize:12,fontWeight:600,cursor:"pointer",color:T.muted}}>
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="lg-panel" style={{
        padding:"10px 15px",fontSize:12,color:T.text,marginBottom:14,lineHeight:1.65}}>
        <strong style={{color:T.navy}}>Every day: </strong>
        <span style={{color:T.muted}}>Tea, Coffee, Milk, Cornflakes, Fruit, Boiled Egg, Bread, Jams, Butter, Green Gram/Peanuts</span>
      </div>

      <div className="lg-stagger">
        {dm&&MEALS.map(meal=>(
          <div key={meal} className="lg-card" style={{padding:"15px 17px",marginBottom:11}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <span style={{fontWeight:800,fontSize:11,color:T.navy,textTransform:"uppercase",letterSpacing:.9}}>{MEAL_LABELS[meal]}</span>
              <div style={{display:"flex",gap:6,alignItems:"center"}}>
                <button
                  onClick={()=>{
                    const n = getNutrition(meal);
                    setNutrition(n);
                    setNutritionMeal(meal);
                  }}
                  className="lg-glass-btn"
                  style={{borderRadius:999,padding:"5px 11px",fontSize:11.5,fontWeight:700,color:T.text,
                    cursor:"pointer",whiteSpace:"nowrap",display:"flex",alignItems:"center",gap:5}}>
                  <Icon name="activity" size={13} style={{color:T.navy}} />
                  <span>Nutrition</span>
                </button>
                {isAdmin&&ed?.mess!==aMess&&<Btn variant="ghost" T={T} onClick={()=>{setEd({mess:aMess,day:aDay,meal});setEv(dm[meal]||"");}}>{IC.edit}</Btn>}
              </div>
            </div>
            {ed?.mess===aMess&&ed?.day===aDay&&ed?.meal===meal?(
              <div>
                <Txa T={T} value={ev} onChange={e=>setEv(e.target.value)} style={{height:74,marginBottom:8}}/>
                <div style={{display:"flex",gap:6}}>
                  <Btn T={T} onClick={save}>{IC.check} Save</Btn>
                  <Btn T={T} onClick={()=>setEd(null)} variant="secondary">{IC.close} Cancel</Btn>
                </div>
              </div>
            ):(
              <div style={{fontSize:14,color:T.text,lineHeight:1.75,whiteSpace:"pre-line"}}>{dm[meal]||"—"}</div>
            )}
          </div>
        ))}
      </div>
      {nutrition && nutritionMeal && (
        <NutritionPopup
          nutrition={nutrition}
          mealLabel={MEAL_LABELS[nutritionMeal]}
          dayKey={dl || aDay}
          T={T}
          onClose={()=>{ setNutrition(null); setNutritionMeal(null); }}
        />
      )}
    </div>
  );
}

function BusSection({data,setData,isAdmin,T,isMobile}){
  const [showAdd,   setSA]      = useState(false);
  const [editing,   setEd]      = useState(null);
  const [form,      setForm]    = useState({route:"",stops:"",timings:""});
  const [expanded,  setExpanded]= useState(null);
  const fv=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const parse=s=>s.split(",").map(t=>t.trim()).filter(Boolean);
  const [tick,setTick]=useState(0);
  useEffect(()=>{const id=setInterval(()=>setTick(t=>t+1),30000);return()=>clearInterval(id);},[]);

  const del=i=>{const b=[...data.buses];b.splice(i,1);setData({...data,buses:b});};
  const add=()=>{setData({...data,buses:[...data.buses,{...form,timings:parse(form.timings)}]});setSA(false);setForm({route:"",stops:"",timings:""});};
  const saveEd=i=>{const b=[...data.buses];b[i]={...form,timings:parse(form.timings)};setData({...data,buses:b});setEd(null);};

  const dayOfWeek=new Date().getDay();
  const isWeekend=dayOfWeek===0||dayOfWeek===6;

  const grouped = {};
  data.buses.forEach((bus, i) => {
    const baseRoute = bus.route.replace(/\s*\(Bus\s*\d+\)\s*$/i,"").replace(/\s*\(A\/C Bus\)\s*$/i," (A/C)").trim();
    if (!grouped[baseRoute]) grouped[baseRoute] = { stops: bus.stops, buses: [] };
    grouped[baseRoute].buses.push({ ...bus, _i: i });
  });

  const getMergedTimings = (buses) => {
    const all = buses.flatMap(b => b.timings);
    return all.sort((a, b) => parseTime(a) - parseTime(b));
  };

  return(
    <div>
      <SH title="Bus Schedule" subtitle="Official NITC campus bus timings · (S) = via SOMS" T={T}/>

      {isWeekend&&(
        <div className="lg-panel" style={{background:T.badgeAmberBg,border:`1px solid ${T.badgeAmberBd}`,
          padding:"13px 16px",marginBottom:16,display:"flex",alignItems:"center",gap:12}}>
          <div style={{
            width:36,height:36,borderRadius:11,flexShrink:0,
            background:"rgba(255,159,10,0.18)",color:T.badgeAmberTx,
            display:"flex",alignItems:"center",justifyContent:"center",
          }}>
            <Icon name="ban" size={19}/>
          </div>
          <div>
            <div style={{fontWeight:700,fontSize:14,color:T.badgeAmberTx}}>No Bus Service Today</div>
            <div style={{fontSize:12.5,color:T.badgeAmberTx,opacity:.85,marginTop:2}}>Campus bus services are not available on Saturdays and Sundays.</div>
          </div>
        </div>
      )}
      {!isWeekend&&(
        <div className="lg-panel" style={{
          padding:"9px 14px",marginBottom:16,fontSize:12,color:T.muted,
          display:"flex",alignItems:"center",gap:8}}>
          <Icon name="info" size={15} style={{color:T.navy}} />
          <span>Bus services are <strong style={{color:T.text}}>not available on Saturdays &amp; Sundays</strong>.</span>
        </div>
      )}

      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16,flexWrap:"wrap"}}>
        <div style={{display:"flex",gap:12,fontSize:11.5,color:T.muted,flexWrap:"wrap"}}>
          <span style={{display:"flex",alignItems:"center",gap:5}}>
            <span style={{width:10,height:10,borderRadius:3,background:T.badgeAccentBg,border:`1px solid ${T.badgeAccentBd}`,display:"inline-block"}}/>Next bus
          </span>
          <span style={{display:"flex",alignItems:"center",gap:5}}>
            <span style={{width:10,height:10,borderRadius:3,background:T.light,border:`1px solid ${T.border}`,display:"inline-block"}}/>Upcoming
          </span>
          <span style={{display:"flex",alignItems:"center",gap:5}}>
            <span style={{width:10,height:10,borderRadius:3,background:T.mutedCard,border:`1px solid ${T.border}`,opacity:.55,display:"inline-block"}}/>Passed
          </span>
        </div>
        {isAdmin&&<Btn onClick={()=>{setSA(true);setForm({route:"",stops:"",timings:""});}} T={T}>{IC.plus} Add Route</Btn>}
      </div>

      {showAdd&&(
        <FC title="New Bus Route" onCancel={()=>setSA(false)} onSave={add} T={T}>
          <Fld label="Route Name" T={T}><Inp T={T} placeholder="MBH → East Campus (Bus 1)" value={form.route} onChange={fv("route")}/></Fld>
          <Fld label="Stops" T={T}><Inp T={T} placeholder="MBH → Main Gate → East Campus" value={form.stops} onChange={fv("stops")}/></Fld>
          <Fld label="Timings (comma-separated)" T={T}><Inp T={T} placeholder="7:20 AM, 8:00 AM" value={form.timings} onChange={fv("timings")}/></Fld>
        </FC>
      )}

      <div className="lg-stagger">
        {Object.entries(grouped).map(([baseRoute, group]) => {
          const isOpen = expanded === baseRoute;
          const mergedTimings = getMergedTimings(group.buses);
          const {parsed, nowMins, nextIdx} = getBusStatus(mergedTimings);
          const upcomingCount = mergedTimings.filter((_,j) => parsed[j] >= nowMins).length;

          return (
            <div key={baseRoute} className="lg-card" style={{
              marginBottom:11, overflow:"hidden",
              borderColor: isOpen ? T.badgeAccentBd : undefined,
            }}>
              <div
                onClick={() => setExpanded(isOpen ? null : baseRoute)}
                style={{
                  padding:"15px 17px", cursor:"pointer",
                  display:"flex", alignItems:"center", justifyContent:"space-between",
                  gap:10,
                }}>
                <div style={{flex:1, minWidth:0}}>
                  <div style={{fontWeight:700, fontSize:14.5, color:T.text, marginBottom:3}}>
                    {baseRoute}
                  </div>
                  <div style={{fontSize:12, color:T.muted, lineHeight:1.45}}>{group.stops}</div>
                </div>
                <div style={{display:"flex", alignItems:"center", gap:8, flexShrink:0}}>
                  {!isWeekend && upcomingCount > 0 && !isOpen && (
                    <span style={{background:T.badgeAccentBg, border:`1px solid ${T.badgeAccentBd}`, color:T.badgeAccentTx,
                      fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:999}}>
                      {upcomingCount} upcoming
                    </span>
                  )}
                  {!isWeekend && upcomingCount === 0 && !isOpen && (
                    <span style={{fontSize:11, color:T.muted}}>No more today</span>
                  )}
                  <span style={{
                    color:T.navy, display:"flex",
                    transform: isOpen ? "rotate(180deg)" : "rotate(0deg)",
                    transition:"transform .3s var(--spring)",
                  }}><Icon name="chevDown" size={16}/></span>
                </div>
              </div>

              {isOpen && (
                <div className="lg-expand-in" style={{
                  background:T.surface2,
                  borderTop:`1px solid ${T.border}`,
                  padding:"14px 17px",
                }}>
                  {isAdmin && (
                    <div style={{marginBottom:12, display:"flex", flexDirection:"column", gap:6}}>
                      {group.buses.map(bus => (
                        <div key={bus._i}>
                          {editing===bus._i ? (
                            <FC title="" onCancel={()=>setEd(null)} onSave={()=>saveEd(bus._i)} T={T}>
                              <Fld label="Route" T={T}><Inp T={T} value={form.route} onChange={fv("route")}/></Fld>
                              <Fld label="Stops" T={T}><Inp T={T} value={form.stops} onChange={fv("stops")}/></Fld>
                              <Fld label="Timings" T={T}><Inp T={T} value={form.timings} onChange={fv("timings")}/></Fld>
                            </FC>
                          ) : (
                            <div style={{display:"flex", alignItems:"center", justifyContent:"space-between",
                              background:T.surface, borderRadius:10, padding:"7px 11px",
                              border:`1px solid ${T.border}`}}>
                              <span style={{fontSize:12, color:T.muted}}>{bus.route}</span>
                              <div style={{display:"flex", gap:4}}>
                                <Btn variant="ghost" T={T} onClick={()=>{setEd(bus._i);setForm({route:bus.route,stops:bus.stops,timings:bus.timings.join(", ")});}}>{IC.edit}</Btn>
                                <Btn variant="danger" T={T} onClick={()=>del(bus._i)}>{IC.del}</Btn>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{display:"flex", gap:6, flexWrap:"wrap", fontVariantNumeric:"tabular-nums"}}>
                    {mergedTimings.map((t,j)=>{
                      const isSoms=t.includes("(S)");
                      const isPast=parsed[j]<nowMins;
                      const isNext=j===nextIdx;
                      let bg,bc,col;
                      if(isPast){
                        bg=T.mutedCard; bc=T.border; col=T.muted;
                      } else if(isNext){
                        bg="var(--lg-accent-grad)"; bc="rgba(255,255,255,0.28)"; col="#ffffff";
                      } else {
                        bg=isSoms?T.badgeAmberBg:T.light;
                        bc=isSoms?T.badgeAmberBd:T.border;
                        col=isSoms?T.badgeAmberTx:T.text;
                      }
                      return(
                        <span key={j} style={{background:bg,border:`1px solid ${bc}`,
                          borderRadius:9,padding:"5px 11px",fontSize:12,fontWeight:700,color:col,
                          whiteSpace:"nowrap",opacity:isPast?.45:1,
                          boxShadow:isNext?"0 4px 14px -2px var(--lg-accent-glow)":"inset 0 1px 0 var(--lg-rim-top)",
                          transition:"all .25s var(--spring)"}}>
                          {t}
                        </span>
                      );
                    })}
                  </div>
                  {nextIdx===-1&&!isWeekend&&(
                    <div style={{fontSize:12,color:T.muted,marginTop:10,display:"flex",alignItems:"center",gap:6}}>
                      <Icon name="stop" size={14}/>
                      <span>No more buses today on this route.</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NoticesSection({data,setData,isAdmin,T}){
  const [showAdd,setSA]=useState(false);const [editing,setEd]=useState(null);
  const [form,setForm]=useState({title:"",body:"",date:"",tag:"General"});
  const fv=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const TAGS=["Academic","Event","Hostel","General"];
  const del=id=>setData({...data,notices:data.notices.filter(n=>n.id!==id)});
  const add=()=>{setData({...data,notices:[{id:Date.now(),...form},...data.notices]});setSA(false);setForm({title:"",body:"",date:"",tag:"General"});};
  const saveEd=()=>{setData({...data,notices:data.notices.map(n=>n.id===editing?{...n,...form}:n)});setEd(null);};
  return(
    <div>
      <SH title="Notices & Announcements" subtitle="Latest updates from NIT Calicut administration" T={T}/>
      {isAdmin && (
        <AnnouncementManager
          data={data} setData={setData} T={T} isMobile={false}
          sections={[
            {id:"mess",label:"Mess Menu"},
            {id:"buses",label:"Bus Schedule"},
            {id:"food",label:"Food & Dining"},
            {id:"lostfound",label:"Lost & Found"},
            {id:"notices",label:"Notices"},
            {id:"contacts",label:"Contacts"},
            {id:"clubs",label:"Clubs"},
            {id:"calendar",label:"Calendar"},
            {id:"exams",label:"Exam Schedule"},
          ]}
        />
      )}
      {isAdmin&&<Btn onClick={()=>{setSA(true);setForm({title:"",body:"",date:"",tag:"General"});setEd(null);}} T={T} style={{marginBottom:16}}>{IC.plus} Add Notice</Btn>}
      {(showAdd||editing!==null)&&(
        <FC title={showAdd?"New Notice":"Edit Notice"} onCancel={()=>{setSA(false);setEd(null);}} onSave={showAdd?add:saveEd} T={T}>
          <Fld label="Title" T={T}><Inp T={T} placeholder="Notice title" value={form.title} onChange={fv("title")}/></Fld>
          <Fld label="Body" T={T}><Txa T={T} placeholder="Content…" value={form.body} onChange={fv("body")} style={{height:80}}/></Fld>
          <Fld label="Date" T={T}><Inp T={T} type="date" value={form.date} onChange={fv("date")}/></Fld>
          <Fld label="Category" T={T}><Sel T={T} value={form.tag} onChange={fv("tag")}>{TAGS.map(t=><option key={t}>{t}</option>)}</Sel></Fld>
        </FC>
      )}
      <div className="lg-stagger">
        {data.notices.map(n=>(
          <div key={n.id} className="lg-card" style={{padding:"15px 17px",marginBottom:12}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8,flexWrap:"wrap"}}>
              <Tag label={n.tag}/><span style={{fontSize:12,color:T.muted}}>{n.date}</span>
              {isAdmin&&<div style={{display:"flex",gap:4,marginLeft:"auto"}}>
                <Btn variant="ghost" T={T} onClick={()=>{setEd(n.id);setForm({title:n.title,body:n.body,date:n.date,tag:n.tag});setSA(false);}}>{IC.edit}</Btn>
                <Btn variant="danger" T={T} onClick={()=>del(n.id)}>{IC.del}</Btn>
              </div>}
            </div>
            <div style={{fontWeight:700,fontSize:15.5,color:T.text,marginBottom:5}}>{n.title}</div>
            <div style={{fontSize:13.5,color:T.muted,lineHeight:1.65}}>{n.body}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
