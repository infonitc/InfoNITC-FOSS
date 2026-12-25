import { useState } from "react";
import { Icon } from "./Icons.jsx";
import GlassTabs from "./GlassTabs.jsx";

const TAG_COLORS = {
  Technical:"#fa233b", Cultural:"#ff9f0a", Literary:"#bf5af2",
  Social:"#30d158", Arts:"#ac8e68", Sports:"#32ade6",
};

function emptyEvent() {
  return { id:"", title:"", date:"", time:"", venue:"", desc:"", fee:"Free", eligibility:"", rewards:"", regLink:"" };
}

function EventForm({ form, setForm, onSave, onCancel, T }) {
  const fv = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const inputS = {
    width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit",
    marginBottom:8, display:"block",
  };
  const labelS = {
    fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
    letterSpacing:.5, textTransform:"uppercase", display:"block",
  };

  return (
    <div className="lg-panel lg-expand-in" style={{ padding:18, marginBottom:16 }}>
      <div style={{ fontWeight:800, color:T.navy, marginBottom:12, fontSize:14 }}>
        {form.id ? "Edit Event" : "New Event"}
      </div>
      <label style={labelS}>Event Title *</label>
      <input style={inputS} placeholder="e.g. Debutante 2025" value={form.title} onChange={fv("title")}/>
      <label style={labelS}>Date</label>
      <input style={inputS} type="date" value={form.date} onChange={fv("date")}/>
      <label style={labelS}>Time</label>
      <input style={inputS} placeholder="e.g. 6:00 PM – 9:00 PM" value={form.time} onChange={fv("time")}/>
      <label style={labelS}>Venue</label>
      <input style={inputS} placeholder="e.g. NITC Auditorium" value={form.venue} onChange={fv("venue")}/>
      <label style={labelS}>Description</label>
      <textarea style={{...inputS, height:80, resize:"vertical"}} placeholder="About this event…" value={form.desc} onChange={fv("desc")}/>
      <label style={labelS}>Registration Fee</label>
      <div style={{ display:"flex", gap:8, marginBottom:8 }}>
        {["Free","Paid"].map(opt => (
          <button key={opt} type="button"
            onClick={() => setForm(p => ({ ...p, fee: opt }))}
            className={form.fee===opt ? "lg-chip-active" : "lg-glass-btn"}
            style={{ flex:1, padding:"8px", borderRadius:11,
              cursor:"pointer", fontWeight:700, fontSize:13,
              color:form.fee===opt ? "#fff" : T.muted,
              display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
            <Icon name={opt==="Free"?"ticket":"tag"} size={14}/>
            <span>{opt}</span>
          </button>
        ))}
      </div>
      {form.fee === "Paid" && (
        <>
          <label style={labelS}>Fee Amount / Details</label>
          <input style={inputS} placeholder="e.g. ₹50 per team" value={form.feeDetails||""} onChange={fv("feeDetails")}/>
        </>
      )}
      <label style={labelS}>Eligibility</label>
      <input style={inputS} placeholder="e.g. All B.Tech students" value={form.eligibility} onChange={fv("eligibility")}/>
      <label style={labelS}>Rewards / Prizes</label>
      <input style={inputS} placeholder="e.g. ₹5000 cash prize + certificate" value={form.rewards} onChange={fv("rewards")}/>
      <label style={labelS}>Registration Link</label>
      <input style={inputS} placeholder="https://forms.gle/..." value={form.regLink} onChange={fv("regLink")}/>
      <div style={{ display:"flex", gap:8, marginTop:8 }}>
        <button onClick={onSave} className="lg-chip-active"
          style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:700,
            display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
          <Icon name="save" size={14}/> Save
        </button>
        <button onClick={onCancel} className="lg-glass-btn"
          style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function ClubDetail({ club, data, setData, isAdmin, isClubAdmin, T, onBack }) {
  const [tab,      setTab]      = useState("upcoming");
  const [showAdd,  setShowAdd]  = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(emptyEvent());
  const [expanded, setExpanded] = useState({});

  const canEdit = isAdmin || isClubAdmin;

  const allEvents = (data.clubEvents || {})[club.name] || [];
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = allEvents.filter(e => !e.date || e.date >= today)
    .sort((a,b) => (a.date||"").localeCompare(b.date||""));
  const past = allEvents.filter(e => e.date && e.date < today)
    .sort((a,b) => b.date.localeCompare(a.date));
  const displayed = tab === "upcoming" ? upcoming : past;

  const updateEvents = (newEvents) => {
    const ce = { ...(data.clubEvents || {}), [club.name]: newEvents };
    setData({ ...data, clubEvents: ce });
  };

  const add = () => {
    if (!form.title.trim()) return;
    updateEvents([...allEvents, { ...form, id: "ev_" + Date.now() }]);
    setShowAdd(false); setForm(emptyEvent());
  };

  const saveEdit = () => {
    updateEvents(allEvents.map(e => e.id === editing ? { ...e, ...form } : e));
    setEditing(null);
  };

  const del = id => updateEvents(allEvents.filter(e => e.id !== id));

  const toggleExpand = id => setExpanded(ex => ({ ...ex, [id]: !ex[id] }));

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <button onClick={onBack} className="lg-glass-btn"
          style={{ borderRadius:999, color:T.text, cursor:"pointer",
            display:"inline-flex", alignItems:"center", gap:4, fontSize:12.5, fontWeight:700,
            padding:"6px 14px 6px 9px", marginBottom:14, touchAction:"manipulation" }}>
          <Icon name="chevLeft" size={16} style={{color:T.navy}}/> Back to Clubs
        </button>

        <div className="lg-card" style={{ padding:"18px 20px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:8, flexWrap:"wrap" }}>
            <h2 style={{ fontSize:22, fontWeight:800, color:T.text, margin:0, letterSpacing:"-0.025em" }}>
              {club.name}
            </h2>
            <span style={{ background:TAG_COLORS[club.category]||"#636366", color:"#fff",
              fontSize:10, fontWeight:700, padding:"3px 9px", borderRadius:999,
              textTransform:"uppercase", letterSpacing:.6 }}>
              {club.category}
            </span>
            {isClubAdmin && (
              <span style={{ background:T.badgeAmberBg, color:T.badgeAmberTx, fontSize:10,
                fontWeight:700, padding:"3px 9px", borderRadius:999, border:`1px solid ${T.badgeAmberBd}`,
                display:"inline-flex", alignItems:"center", gap:4 }}>
                <Icon name="lock" size={11}/> Club Admin
              </span>
            )}
          </div>
          <p style={{ fontSize:14, color:T.muted, margin:0, lineHeight:1.6 }}>{club.desc}</p>
          {club.contact && (
            <a href={`mailto:${club.contact}`}
              style={{ fontSize:13, color:T.navy, fontWeight:600, marginTop:10, display:"inline-flex", alignItems:"center", gap:6 }}>
              <Icon name="mail" size={14}/> {club.contact}
            </a>
          )}
        </div>
      </div>

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
        marginBottom:14, flexWrap:"wrap", gap:10 }}>
        <div style={{ fontWeight:800, fontSize:17, color:T.text }}>Events</div>
        {canEdit && !showAdd && !editing && (
          <button onClick={() => { setShowAdd(true); setForm(emptyEvent()); setEditing(null); }}
            className="lg-chip-active"
            style={{ borderRadius:12, padding:"8px 15px", fontSize:13, fontWeight:700,
              display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
            <Icon name="plus" size={14}/> Add Event
          </button>
        )}
      </div>

      {(showAdd || editing) && (
        <EventForm
          form={form}
          setForm={setForm}
          T={T}
          onSave={editing ? saveEdit : add}
          onCancel={() => { setShowAdd(false); setEditing(null); setForm(emptyEvent()); }}
        />
      )}

      <GlassTabs
        variant="chips"
        radius={999}
        activeId={tab}
        onChange={setTab}
        T={T}
        containerStyle={{ gap: 7, marginBottom: 16 }}
        btnStyle={() => ({
          padding: "7px 16px", fontSize: 12, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
        })}
        items={[
          {
            id: "upcoming",
            content: (
              <>
                <Icon name="calendar" size={13}/>
                <span>Upcoming</span>
                <span style={{ background: tab==="upcoming" ? "rgba(255,255,255,.25)" : T.border,
                  borderRadius: 999, fontSize: 10, padding: "1px 6px", fontWeight: 700 }}>
                  {upcoming.length}
                </span>
              </>
            ),
          },
          {
            id: "past",
            content: (
              <>
                <Icon name="history" size={13}/>
                <span>Past Events</span>
                <span style={{ background: tab==="past" ? "rgba(255,255,255,.25)" : T.border,
                  borderRadius: 999, fontSize: 10, padding: "1px 6px", fontWeight: 700 }}>
                  {past.length}
                </span>
              </>
            ),
          },
        ]}
      />

      {displayed.length === 0 && (
        <div className="lg-card" style={{ textAlign:"center", padding:"40px 20px", color:T.muted, fontSize:14 }}>
          {tab === "upcoming"
            ? (canEdit ? "No upcoming events. Click 'Add Event' to create one." : "No upcoming events. Check back soon!")
            : "No past events recorded yet."}
        </div>
      )}

      <div className="lg-stagger">
        {displayed.map(ev => {
          const isExpanded = expanded[ev.id];
          const isEditing  = editing === ev.id;

          if (isEditing) return (
            <div key={ev.id}>
              <EventForm
                form={form}
                setForm={setForm}
                T={T}
                onSave={editing ? saveEdit : add}
                onCancel={() => { setShowAdd(false); setEditing(null); setForm(emptyEvent()); }}
              />
            </div>
          );

          return (
            <div key={ev.id} className="lg-card" style={{ marginBottom:12, overflow:"hidden" }}>
              <div style={{ padding:"15px 17px", display:"flex", gap:12, alignItems:"flex-start" }}>
                {ev.date && (
                  <div style={{ flexShrink:0, textAlign:"center", background:T.light,
                    border:`1px solid ${T.border}`, borderRadius:13, padding:"8px 10px", minWidth:50, fontVariantNumeric:"tabular-nums" }}>
                    <div style={{ fontSize:20, fontWeight:800, color:T.navy, lineHeight:1 }}>
                      {new Date(ev.date+"T00:00:00").getDate()}
                    </div>
                    <div style={{ fontSize:10, fontWeight:700, color:T.muted, textTransform:"uppercase" }}>
                      {new Date(ev.date+"T00:00:00").toLocaleDateString("en-IN",{month:"short"})}
                    </div>
                    <div style={{ fontSize:10, color:T.muted }}>
                      {new Date(ev.date+"T00:00:00").getFullYear()}
                    </div>
                  </div>
                )}

                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontWeight:700, fontSize:16, color:T.text, marginBottom:5 }}>{ev.title}</div>
                  <div style={{ display:"flex", gap:11, flexWrap:"wrap", fontSize:12, color:T.muted, marginBottom:6, alignItems:"center" }}>
                    {ev.time   && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="clock" size={12}/> {ev.time}</span>}
                    {ev.venue  && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="mapPin" size={12}/> {ev.venue}</span>}
                    {ev.fee && (
                      <span style={{
                        background: ev.fee==="Free" ? T.badgeGreenBg : T.badgeAmberBg,
                        color: ev.fee==="Free" ? T.badgeGreenTx : T.badgeAmberTx,
                        border:`1px solid ${ev.fee==="Free" ? T.badgeGreenBd : T.badgeAmberBd}`,
                        borderRadius:999, padding:"2px 8px", fontWeight:700, fontSize:11,
                        display:"inline-flex", alignItems:"center", gap:4 }}>
                        <Icon name={ev.fee==="Free" ? "ticket" : "tag"} size={11}/>
                        {ev.fee==="Free" ? "Free" : (ev.feeDetails||"Paid")}
                      </span>
                    )}
                  </div>
                  {ev.desc && (
                    <div style={{ fontSize:13, color:T.muted, lineHeight:1.55,
                      display: isExpanded ? "block" : "-webkit-box",
                      WebkitLineClamp: isExpanded ? "unset" : 2,
                      WebkitBoxOrient:"vertical", overflow:"hidden" }}>
                      {ev.desc}
                    </div>
                  )}
                </div>

                <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0, alignItems:"flex-end" }}>
                  <button onClick={() => toggleExpand(ev.id)} className="lg-glass-btn"
                    style={{ borderRadius:999, padding:"5px 11px",
                      fontSize:11, fontWeight:700, color:T.text, cursor:"pointer", whiteSpace:"nowrap",
                      display:"inline-flex", alignItems:"center", gap:4 }}>
                    <span>{isExpanded ? "Less" : "More"}</span>
                    <span style={{display:"flex",transform:isExpanded?"rotate(180deg)":"none",transition:"transform .26s var(--spring)"}}>
                      <Icon name="chevDown" size={12}/>
                    </span>
                  </button>
                  {canEdit && (
                    <div style={{ display:"flex", gap:4 }}>
                      <button onClick={() => { setEditing(ev.id); setForm({...ev}); setShowAdd(false); }}
                        style={{ background:"none", border:"none", color:T.navy, cursor:"pointer", padding:"4px 5px", display:"flex" }}>
                        <Icon name="edit" size={14}/>
                      </button>
                      <button onClick={() => del(ev.id)}
                        style={{ background:"none", border:"none", color:"#ff453a", cursor:"pointer", padding:"4px 5px", display:"flex" }}>
                        <Icon name="del" size={14}/>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {isExpanded && (
                <div className="lg-expand-in" style={{ borderTop:`1px solid ${T.border}`, padding:"13px 17px",
                  background:T.surface2, display:"flex", flexDirection:"column", gap:8 }}>
                  {ev.eligibility && (
                    <div style={{ fontSize:13 }}>
                      <span style={{ fontWeight:700, color:T.navy }}>Eligibility: </span>
                      <span style={{ color:T.text }}>{ev.eligibility}</span>
                    </div>
                  )}
                  {ev.rewards && (
                    <div style={{ fontSize:13 }}>
                      <span style={{ fontWeight:700, color:T.navy }}>Rewards: </span>
                      <span style={{ color:T.text }}>{ev.rewards}</span>
                    </div>
                  )}
                  {ev.regLink && (
                    <a href={ev.regLink} target="_blank" rel="noopener noreferrer" className="lg-chip-active"
                      style={{ display:"inline-flex", alignItems:"center", gap:6,
                        borderRadius:12, padding:"9px 16px", fontSize:13, fontWeight:700,
                        textDecoration:"none", alignSelf:"flex-start", marginTop:4 }}>
                      <Icon name="link" size={14}/> Register Now
                    </a>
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
