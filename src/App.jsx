import { useState, useEffect, useCallback, lazy, Suspense } from "react";
import { loadData, saveData, onAuthChanged } from "./firebase.js";
import { DEFAULT_DATA, DEFAULT_CONTACTS, DEFAULT_DINING } from "./defaultData.js";
import { LaunchSplash } from "./OrigamiLogo.jsx";

const ClassicApp = lazy(() => import("./classic/ClassicApp.jsx"));
const NewApp     = lazy(() => import("./new/NewApp.jsx"));

function SwitchFallback({ uiVersion }) {
  const isNew = uiVersion === "new";
  return (
    <div style={{
      minHeight: "100dvh",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      flexDirection: "column",
      gap: 12,
      background: isNew ? "var(--lg-bg-base, #09090b)" : (
        localStorage.getItem("nitc_dark") === "true" ? "#0f1117" : "#f0f4fb"
      ),
      color: isNew ? "var(--lg-text, #f5f5f7)" : (
        localStorage.getItem("nitc_dark") === "true" ? "#e8eaf2" : "#003087"
      ),
      fontFamily: isNew
        ? "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Inter', sans-serif"
        : "'Inter', sans-serif",
    }}>
      <div style={{ fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" }}>InfoNITC</div>
      <div style={{ fontSize: 13, opacity: 0.65 }}>Loading interface…</div>
    </div>
  );
}

function shouldRunIntroSplash() {
  try {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return false;
    }
    const ui = localStorage.getItem("nitc_ui_version") === "new" ? "new" : "classic";
    if (ui === "new" && localStorage.getItem("nitc_animations") === "false") {
      return false;
    }
  } catch {}
  return true;
}

export default function App() {
  const [uiVersion, setUiVersionState] = useState(() => {
    try {
      return localStorage.getItem("nitc_ui_version") === "new" ? "new" : "classic";
    } catch {
      return "classic";
    }
  });

  // Launch splash state: "intro" -> "blending" -> "done"
  const [splashState, setSplashState] = useState(() =>
    shouldRunIntroSplash() ? "intro" : "done"
  );

  // Shared across both Classic and New UI — switching is instant with zero Firestore re-fetch
  const [section,    setSection]    = useState("mess");
  const [data,       setDataState]  = useState(null);
  const [saving,     setSaving]     = useState(false);
  const [saveMsg,    setSaveMsg]    = useState("");
  const [isAdmin,    setIsAdmin]    = useState(false);
  const [appLoading, setAppLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthChanged(user => setIsAdmin(!!user));
    return unsub;
  }, []);

  useEffect(() => {
    loadData({ ...DEFAULT_DATA, contacts_v2: DEFAULT_CONTACTS, dining: DEFAULT_DINING, showThavalam: false })
      .then(d => {
        setDataState(d);
        setAppLoading(false);
      });
  }, []);

  useEffect(() => {
    document.documentElement.dataset.ui = uiVersion;
  }, [uiVersion]);

  const setData = useCallback(async (nd) => {
    setDataState(nd);
    setSaving(true);
    const ok = await saveData(nd);
    setSaving(false);
    setSaveMsg(ok ? "Saved" : "Failed");
    setTimeout(() => setSaveMsg(""), 2500);
  }, []);

  const switchUI = useCallback((nextVersion) => {
    const v = nextVersion === "new" ? "new" : "classic";
    try { localStorage.setItem("nitc_ui_version", v); } catch {}
    document.documentElement.dataset.ui = v;
    if (v === "new") {
      document.body.style.background = "";
      document.body.style.color = "";
    }
    setUiVersionState(v);
  }, []);

  const handleBlendStart = useCallback(() => setSplashState("blending"), []);
  const handleSplashDone = useCallback(() => setSplashState("done"), []);

  const shared = {
    data,
    setData,
    saving,
    saveMsg,
    isAdmin,
    setIsAdmin,
    appLoading,
    section,
    setSection,
    onSwitchUI: switchUI,
    splashDone: splashState === "done",
  };

  // Cinematic Zoom-In Blend class: only applied during intro/blending; stripped once "done" so sticky/fixed children are never affected
  const stageClass =
    splashState === "intro"
      ? "on-app-stage on-app-stage-hidden"
      : splashState === "blending"
        ? "on-app-stage on-app-stage-zoom-in"
        : "";

  return (
    <>
      {splashState !== "done" && (
        <LaunchSplash
          uiVersion={uiVersion}
          onBlendStart={handleBlendStart}
          onDone={handleSplashDone}
        />
      )}
      <div className={stageClass}>
        <Suspense fallback={<SwitchFallback uiVersion={uiVersion} />}>
          {uiVersion === "new" ? <NewApp {...shared} /> : <ClassicApp {...shared} />}
        </Suspense>
      </div>
    </>
  );
}
