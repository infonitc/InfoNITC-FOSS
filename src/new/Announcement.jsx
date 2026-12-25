import { useState } from "react";
import { Icon } from "./Icons.jsx";

function emptyForm() {
  const now = new Date();
  const inAWeek = new Date(now.getTime() + 7*24*60*60*1000);
  return {
    title: "", message: "",
    startDate: now.toISOString().slice(0,10),
    endDate: inAWeek.toISOString().slice(0,10),
    showOn: "all",
  };
}

export function AnnouncementBanner({ data, section, T, isMobile }) {
  const announcements = data?.announcements || [];
  const today = new Date().toISOString().slice(0,10);

  const active = announcements.filter(a =>
    a.startDate <= today && a.endDate >= today &&
    (a.showOn === "all" || a.showOn === section)
  );

  const [dismissed, setDismissed] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem("nitc_dismissed_announcements") || "[]"); }
    catch { return []; }
  });

  const visible = active.filter(a => !dismissed.includes(a.id));
  const current = visible[0];

  const dismiss = (id) => {
    const updated = [...dismissed, id];
    setDismissed(updated);
    try { sessionStorage.setItem("nitc_dismissed_announcements", JSON.stringify(updated)); } catch {}
  };

  if (!current) return null;

  return (
    <div style={{
      background: T.badgeAccentBg,
      backdropFilter: "blur(var(--lg-blur)) saturate(var(--lg-sat))",
      WebkitBackdropFilter: "blur(var(--lg-blur)) saturate(var(--lg-sat))",
      borderBottom: `1px solid ${T.badgeAccentBd}`,
      padding: isMobile ? "9px 12px" : "10px 20px",
    }}>
      <div style={{ maxWidth: 960, margin: "0 auto", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ color: T.navy, flexShrink:0, display:"flex" }}><Icon name="notice" size={15}/></span>
        <div style={{ flex:1, minWidth:0 }}>
          <span style={{ fontWeight:700, fontSize: isMobile ? 12.5 : 13, color: T.text }}>
            {current.title}
          </span>
          {current.message && (
            <span style={{ fontSize: isMobile ? 12 : 12.5, color: T.muted, marginLeft:7 }}>
              {current.message}
            </span>
          )}
        </div>
        <button onClick={() => dismiss(current.id)}
          aria-label="Dismiss announcement"
          className="lg-glass-btn"
          style={{ borderRadius:"50%",
            width:26, height:26, color: T.text, cursor:"pointer", flexShrink:0,
            display:"flex", alignItems:"center", justifyContent:"center" }}>
          <Icon name="close" size={12}/>
        </button>
      </div>
    </div>
  );
}

export default function AnnouncementManager({ data, setData, T, isMobile, sections }) {
  const announcements = data?.announcements || [];
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm());
  const [err, setErr] = useState("");

  const today = new Date().toISOString().slice(0,10);
  const fv = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = () => {
    setErr("");
    if (!form.title.trim()) return setErr("Title is required.");
    if (!form.startDate || !form.endDate) return setErr("Start and end dates are required.");
    if (form.endDate < form.startDate) return setErr("End date must be after start date.");

    if (editing) {
      const updated = announcements.map(a => a.id === editing ? { ...a, ...form } : a);
      setData({ ...data, announcements: updated });
    } else {
      const newAnn = { id: "ann_" + Date.now(), ...form };
      setData({ ...data, announcements: [newAnn, ...announcements] });
    }
    setShowAdd(false); setEditing(null); setForm(emptyForm()); setErr("");
  };

  const startEdit = (a) => {
    setEditing(a.id);
    setForm({ title:a.title, message:a.message, startDate:a.startDate, endDate:a.endDate, showOn:a.showOn });
    setShowAdd(true);
  };

  const del = (id) => {
    setData({ ...data, announcements: announcements.filter(a => a.id !== id) });
  };

  const inputS = {
    width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit", marginBottom:10, display:"block",
  };
  const labelS = { fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
    textTransform:"uppercase", letterSpacing:.5, display:"block" };

  const isLive = (a) => a.startDate <= today && a.endDate >= today;
  const isFuture = (a) => a.startDate > today;

  const statusOf = (a) =>
    isLive(a) ? { label:"Live now", color: T.badgeGreenTx, bg: T.badgeGreenBg }
    : isFuture(a) ? { label:"Scheduled", color: T.badgeAccentTx, bg: T.badgeAccentBg }
    : { label:"Ended", color: T.muted, bg: T.light };

  const sorted = [...announcements].sort((a,b) => b.startDate.localeCompare(a.startDate));

  return (
    <div className="lg-panel" style={{ padding:16, marginBottom:20 }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontWeight:800, fontSize:15, color:T.text, display:"flex", alignItems:"center", gap:7 }}>
          <Icon name="notice" size={15} style={{color:T.navy}}/> Announcements
        </div>
        <button onClick={() => { setShowAdd(s => !s); setEditing(null); setForm(emptyForm()); setErr(""); }}
          className="lg-chip-active"
          style={{ borderRadius:999, padding:"7px 14px", fontSize:12, fontWeight:700, cursor:"pointer",
            display:"flex", alignItems:"center", gap:5 }}>
          <Icon name="plus" size={13}/> New Announcement
        </button>
      </div>

      {showAdd && (
        <div className="lg-card lg-expand-in" style={{ padding:16, marginBottom:16 }}>
          <div style={{ fontWeight:700, color:T.navy, marginBottom:12, fontSize:14 }}>
            {editing ? "Edit Announcement" : "New Announcement"}
          </div>

          <label style={labelS}>Title *</label>
          <input style={inputS} placeholder="e.g. Mess timings changed for exam week"
            value={form.title} onChange={fv("title")}/>

          <label style={labelS}>Message (optional)</label>
          <textarea style={{ ...inputS, height:60, resize:"vertical" }}
            placeholder="Any additional detail…" value={form.message} onChange={fv("message")}/>

          <div style={{ display:"flex", gap:10 }}>
            <div style={{ flex:1 }}>
              <label style={labelS}>Active From</label>
              <input style={inputS} type="date" value={form.startDate} onChange={fv("startDate")}/>
            </div>
            <div style={{ flex:1 }}>
              <label style={labelS}>Active Until</label>
              <input style={inputS} type="date" value={form.endDate} onChange={fv("endDate")}/>
            </div>
          </div>

          <label style={labelS}>Show On</label>
          <select style={inputS} value={form.showOn} onChange={fv("showOn")}>
            <option value="all">All sections (landing page default)</option>
            {sections.map(s => (
              <option key={s.id} value={s.id}>{s.label} only</option>
            ))}
          </select>

          {err && <div style={{ color:"#ff453a", fontSize:13, marginBottom:8 }}>{err}</div>}

          <div style={{ display:"flex", gap:8 }}>
            <button onClick={save} className="lg-chip-active"
              style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:700, cursor:"pointer" }}>
              {editing ? "Save Changes" : "Create Announcement"}
            </button>
            <button onClick={() => { setShowAdd(false); setEditing(null); }}
              className="lg-glass-btn"
              style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {sorted.length === 0 ? (
        <div style={{ textAlign:"center", padding:"24px 0", color:T.muted, fontSize:13 }}>
          No announcements yet.
        </div>
      ) : (
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {sorted.map(a => {
            const st = statusOf(a);
            const sectionLabel = a.showOn === "all" ? "All sections" :
              sections.find(s => s.id === a.showOn)?.label || a.showOn;
            return (
              <div key={a.id} className="lg-card" style={{
                padding:"11px 14px", display:"flex", alignItems:"flex-start", gap:10 }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:3, flexWrap:"wrap" }}>
                    <span style={{ fontWeight:700, fontSize:13.5, color:T.text }}>{a.title}</span>
                    <span style={{ background:st.bg, color:st.color, fontSize:10, fontWeight:700,
                      padding:"2px 8px", borderRadius:999, textTransform:"uppercase", letterSpacing:.4 }}>
                      {st.label}
                    </span>
                  </div>
                  {a.message && <div style={{ fontSize:12.5, color:T.muted, marginBottom:4 }}>{a.message}</div>}
                  <div style={{ fontSize:11, color:T.muted }}>
                    {a.startDate} → {a.endDate} · {sectionLabel}
                  </div>
                </div>
                <div style={{ display:"flex", gap:4, flexShrink:0 }}>
                  <button onClick={() => startEdit(a)}
                    style={{ background:"none", border:"none", color:T.navy, cursor:"pointer", padding:"3px 5px", display:"flex" }}>
                    <Icon name="edit" size={14}/>
                  </button>
                  <button onClick={() => del(a.id)}
                    style={{ background:"none", border:"none", color:"#ff453a", cursor:"pointer", padding:"3px 5px", display:"flex" }}>
                    <Icon name="del" size={14}/>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
