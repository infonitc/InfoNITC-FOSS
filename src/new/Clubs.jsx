import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import ClubDetail from "./ClubDetail.jsx";
import { saveSecrets } from "../firebase.js";
import { Icon } from "./Icons.jsx";
import GlassTabs from "./GlassTabs.jsx";

const TAG_COLORS = {
  Technical:"#fa233b", Cultural:"#ff9f0a", Literary:"#bf5af2",
  Social:"#30d158", Arts:"#ac8e68", Sports:"#32ade6",
};

function ClubAdminLoginModal({ clubs, clubPins, onLogin, onClose, T }) {
  const sortedClubs = [...clubs].sort((a, b) => a.name.localeCompare(b.name));
  const [selectedClub, setSelectedClub] = useState(sortedClubs[0]?.name || "");
  const [pin,  setPin]  = useState("");
  const [err,  setErr]  = useState("");
  const [show, setShow] = useState(false);

  const attempt = () => {
    const correctPin = (clubPins || {})[selectedClub];
    if (!correctPin) return setErr("No pin set for this club yet. Contact the main admin.");
    if (pin === correctPin) { onLogin(selectedClub); }
    else { setErr("Incorrect pin. Try again."); setTimeout(() => setErr(""), 2000); }
  };

  return createPortal(
    <div onClick={onClose} className="lg-modal-backdrop" style={{
      position:"fixed", top:0, left:0, right:0, bottom:0,
      zIndex:9999, overflowY:"auto", padding:16,
      display:"flex", alignItems:"center", justifyContent:"center",
    }}>
      <div onClick={e => e.stopPropagation()} className="lg-modal" style={{
        padding:24, width:"100%", maxWidth:350, margin:"auto",
      }}>
        <div style={{ textAlign:"center", marginBottom:18 }}>
          <div style={{
            width:46, height:46, borderRadius:15, margin:"0 auto 10px",
            background:T.badgeAccentBg, border:`1px solid ${T.badgeAccentBd}`,
            color:T.navy, display:"flex", alignItems:"center", justifyContent:"center",
          }}>
            <Icon name="grad" size={22}/>
          </div>
          <div style={{ fontSize:18, fontWeight:800, color:T.text, letterSpacing:"-0.02em" }}>Club Admin Login</div>
          <div style={{ fontSize:12, color:T.muted, marginTop:2 }}>Select your club and enter your pin</div>
        </div>

        <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
          letterSpacing:.5, textTransform:"uppercase" }}>Your Club</div>
        <select value={selectedClub} onChange={e => setSelectedClub(e.target.value)}
          style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
            padding:"9px 12px", fontSize:14, boxSizing:"border-box",
            background:T.inputBg, color:T.text, fontFamily:"inherit",
            marginBottom:12, display:"block" }}>
          {sortedClubs.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>

        <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
          letterSpacing:.5, textTransform:"uppercase" }}>Pin</div>
        <div style={{ position:"relative", marginBottom:12 }}>
          <input type={show ? "text" : "password"} value={pin}
            onChange={e => setPin(e.target.value)}
            onKeyDown={e => e.key === "Enter" && attempt()}
            placeholder="Enter club pin"
            style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
              padding:"9px 42px 9px 12px", fontSize:14, boxSizing:"border-box",
              background:T.inputBg, color:T.text, fontFamily:"inherit", display:"block" }}/>
          <button type="button" onClick={() => setShow(s => !s)}
            style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
              background:"none", border:"none", color:T.muted, cursor:"pointer",
              display:"flex", padding:4 }}>
            <Icon name={show ? "eyeOff" : "eye"} size={15}/>
          </button>
        </div>

        {err && <div style={{ color:"#ff453a", fontSize:13, marginBottom:10, textAlign:"center" }}>{err}</div>}

        <button onClick={attempt} className="lg-chip-active"
          style={{ width:"100%", borderRadius:12, padding:11, fontSize:14, fontWeight:700,
            cursor:"pointer", marginBottom:8 }}>
          Login
        </button>
        <button onClick={onClose} className="lg-glass-btn"
          style={{ width:"100%", borderRadius:12, padding:11, fontSize:14, fontWeight:600, cursor:"pointer" }}>
          Cancel
        </button>
      </div>
    </div>,
    document.body
  );
}

function SetPinModal({ clubName, currentPin, onSave, onClose, T }) {
  const [pin,  setPin]  = useState(currentPin || "");
  const [show, setShow] = useState(false);

  return createPortal(
    <div onClick={onClose} className="lg-modal-backdrop"
      style={{ position:"fixed", inset:0,
        display:"flex", alignItems:"center", justifyContent:"center", zIndex:9999,
        padding:16, overflowY:"auto" }}>
      <div onClick={e => e.stopPropagation()} className="lg-modal"
        style={{ padding:24, width:"100%", maxWidth:330,
          maxHeight:"90dvh", overflowY:"auto", margin:"auto" }}>
        <div style={{ fontWeight:800, fontSize:17, color:T.text, marginBottom:4 }}>Set Club Pin</div>
        <div style={{ fontSize:13, color:T.muted, marginBottom:16 }}>{clubName}</div>

        <div style={{ position:"relative", marginBottom:12 }}>
          <input type={show ? "text" : "password"} value={pin}
            onChange={e => setPin(e.target.value)}
            placeholder="Enter a pin for this club"
            style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
              padding:"10px 42px 10px 12px", fontSize:15, boxSizing:"border-box",
              background:T.inputBg, color:T.text, fontFamily:"inherit", display:"block" }}/>
          <button type="button" onClick={() => setShow(s => !s)}
            style={{ position:"absolute", right:12, top:"50%", transform:"translateY(-50%)",
              background:"none", border:"none", color:T.muted, cursor:"pointer",
              display:"flex", padding:4 }}>
            <Icon name={show ? "eyeOff" : "eye"} size={15}/>
          </button>
        </div>

        <div style={{ display:"flex", gap:8 }}>
          <button onClick={() => { if(pin.trim()) onSave(pin.trim()); }} className="lg-chip-active"
            style={{ flex:1, borderRadius:12, padding:"10px", fontSize:14, fontWeight:700, cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
            <Icon name="save" size={14}/> Save Pin
          </button>
          <button onClick={onClose} className="lg-glass-btn"
            style={{ flex:1, borderRadius:12, padding:"10px", fontSize:14, fontWeight:600, cursor:"pointer" }}>
            Cancel
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function ClubsSection({ data, setData, isAdmin, T, isMobile }) {
  const [selectedClub,    setSelectedClub]    = useState(null);
  const [secretPins, setSecretPins] = useState({});
  const [view, setView] = useState("clubs");
  const [showAddClub,     setShowAddClub]      = useState(false);
  const [editingClub,     setEditingClub]      = useState(null);
  const [clubForm,        setClubForm]         = useState({ name:"", category:"Technical", desc:"", contact:"" });
  const [showLoginModal,  setShowLoginModal]   = useState(false);
  const [clubAdminOf,     setClubAdminOf]      = useState(null);
  const [setPinFor,       setSetPinFor]        = useState(null);

  useEffect(() => {
    import("../firebase.js").then(({ loadSecrets }) => {
      loadSecrets().then(s => setSecretPins(s.clubPins || {}));
    });
  }, []);

  const clubPins = secretPins;

  const fv = k => e => setClubForm(p => ({ ...p, [k]: e.target.value }));
  const CATS = ["Technical","Cultural","Social","Arts","Literary","Sports"];

  const sortedClubs = [...data.clubs].sort((a, b) => a.name.localeCompare(b.name));
  const today = new Date().toISOString().slice(0, 10);
  const allUpcomingEvents = Object.entries(data.clubEvents || {})
    .flatMap(([clubName, events]) =>
      (events || [])
        .filter(e => !e.date || e.date >= today)
        .map(e => ({ ...e, clubName }))
    )
    .sort((a, b) => (a.date||"9999").localeCompare(b.date||"9999"));

  const del = (clubName) => {
    setData({ ...data, clubs: data.clubs.filter(c => c.name !== clubName) });
  };
  const add     = () => { setData({...data,clubs:[...data.clubs,clubForm]}); setShowAddClub(false); setClubForm({name:"",category:"Technical",desc:"",contact:""}); };
  const saveEdit = (originalName) => {
    const updated = data.clubs.map(c => c.name === originalName ? clubForm : c);
    setData({ ...data, clubs: updated });
    setEditingClub(null);
  };

  const savePin = async (clubName, pin) => {
    const updatedPins = { ...clubPins, [clubName]: pin };
    await saveSecrets({ clubPins: updatedPins });
    setSecretPins(updatedPins);
    setSetPinFor(null);
  };

  const handleClubAdminLogin = (clubName) => {
    setClubAdminOf(clubName);
    setShowLoginModal(false);
    const club = data.clubs.find(c => c.name === clubName);
    if (club) setSelectedClub(club);
  };

  if (selectedClub) {
    const isClubAdmin = clubAdminOf === selectedClub.name;
    return (
      <div className="lg-view-enter">
        {isClubAdmin && (
          <div className="lg-panel" style={{
            background: T.badgeAmberBg,
            border: `1px solid ${T.badgeAmberBd}`,
            padding:"9px 15px", marginBottom:16, display:"flex",
            alignItems:"center", justifyContent:"space-between", gap:10 }}>
            <span style={{ fontSize:12, fontWeight:700, color:T.badgeAmberTx, display:"flex", alignItems:"center", gap:6 }}>
              <Icon name="lock" size={13}/> Logged in as Club Admin — {selectedClub.name}
            </span>
            <button onClick={() => { setClubAdminOf(null); }}
              style={{ background:"none", border:`1px solid ${T.badgeAmberBd}`, color:T.badgeAmberTx,
                borderRadius:999, padding:"4px 11px", fontSize:11, fontWeight:700,
                cursor:"pointer", display:"flex", alignItems:"center", gap:4 }}>
              <Icon name="logout" size={13}/> Logout
            </button>
          </div>
        )}
        <ClubDetail
          club={selectedClub}
          data={data}
          setData={setData}
          isAdmin={isAdmin}
          isClubAdmin={isClubAdmin}
          T={T}
          isMobile={isMobile}
          onBack={() => setSelectedClub(null)}
        />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:24, fontWeight:800, color:T.text, margin:0, marginBottom:4, letterSpacing:"-0.03em" }}>
          Clubs &amp; Events
        </h2>
        <p style={{ fontSize:13, color:T.muted, margin:0 }}>
          Student organisations — tap a club to see their upcoming events
        </p>
      </div>

      <GlassTabs
        variant="chips"
        radius={999}
        activeId={view}
        onChange={setView}
        T={T}
        containerStyle={{ gap: 8, marginBottom: 18 }}
        btnStyle={() => ({
          padding: "8px 18px", fontSize: 13, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
        })}
        items={[
          {
            id: "clubs",
            content: <><Icon name="club" size={14}/><span>Clubs</span></>,
          },
          {
            id: "events",
            content: (
              <>
                <Icon name="calendar" size={14}/>
                <span>All Upcoming Events</span>
                {allUpcomingEvents.length > 0 && (
                  <span style={{
                    background: view==="events" ? "rgba(255,255,255,.25)" : "var(--lg-accent-grad)",
                    color: "#fff", borderRadius: 999, fontSize: 10, padding: "1px 7px", fontWeight: 700,
                  }}>
                    {allUpcomingEvents.length}
                  </span>
                )}
              </>
            ),
          },
        ]}
      />

      <div style={{ display:"flex", gap:8, marginBottom:16, flexWrap:"wrap" }}>
        {isAdmin && (
          <button onClick={() => { setShowAddClub(true); setClubForm({name:"",category:"Technical",desc:"",contact:""}); }}
            className="lg-chip-active"
            style={{ borderRadius:12, padding:"9px 15px", fontSize:13, fontWeight:700,
              display:"inline-flex", alignItems:"center", gap:6, cursor:"pointer" }}>
            <Icon name="plus" size={14}/> Add Club
          </button>
        )}
        {!clubAdminOf && (
          <button onClick={() => setShowLoginModal(true)}
            className="lg-glass-btn"
            style={{ color:T.text, borderRadius:12, padding:"9px 15px", fontSize:13, fontWeight:700,
              display:"inline-flex", alignItems:"center", gap:6, cursor:"pointer" }}>
            <Icon name="lock" size={13} style={{color:T.navy}}/> Club Admin Login
          </button>
        )}
        {clubAdminOf && (
          <div style={{ display:"flex", alignItems:"center", gap:8,
            background: T.badgeAmberBg,
            border:`1px solid ${T.badgeAmberBd}`, borderRadius:12,
            padding:"7px 14px", fontSize:13, fontWeight:700, color: T.badgeAmberTx }}>
            <Icon name="lock" size={13}/> Club Admin: {clubAdminOf}
            <button onClick={() => setClubAdminOf(null)}
              style={{ background:"none", border:"none", color: T.badgeAmberTx,
                cursor:"pointer", fontSize:11, fontWeight:700, padding:0,
                display:"flex", alignItems:"center", gap:3 }}>
              <Icon name="logout" size={13}/> Logout
            </button>
          </div>
        )}
      </div>

      {showAddClub && (
        <div className="lg-panel lg-expand-in" style={{ padding:18, marginBottom:16 }}>
          <div style={{ fontWeight:800, color:T.navy, marginBottom:12, fontSize:14 }}>New Club</div>
          {[["name","Club Name","e.g. Photography Club"],["contact","Contact Email","club@nitc.ac.in"]].map(([k,l,p])=>(
            <div key={k} style={{ marginBottom:8 }}>
              <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>{l}</div>
              <input value={clubForm[k]} onChange={fv(k)} placeholder={p}
                style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
                  padding:"9px 12px", fontSize:14, boxSizing:"border-box",
                  background:T.inputBg, color:T.text, fontFamily:"inherit" }}/>
            </div>
          ))}
          <div style={{ marginBottom:8 }}>
            <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>Category</div>
            <select value={clubForm.category} onChange={fv("category")}
              style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
                padding:"9px 12px", fontSize:14, boxSizing:"border-box",
                background:T.inputBg, color:T.text, fontFamily:"inherit" }}>
              {CATS.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ marginBottom:12 }}>
            <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>Description</div>
            <textarea value={clubForm.desc} onChange={fv("desc")} placeholder="Brief description…" rows={3}
              style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
                padding:"9px 12px", fontSize:14, boxSizing:"border-box",
                background:T.inputBg, color:T.text, fontFamily:"inherit", resize:"vertical" }}/>
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={add} className="lg-chip-active"
              style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:700,
                display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
              <Icon name="save" size={14}/> Save
            </button>
            <button onClick={() => setShowAddClub(false)} className="lg-glass-btn"
              style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {view === "events" && (
        <div className="lg-stagger">
          {allUpcomingEvents.length === 0 && (
            <div className="lg-card" style={{ textAlign:"center", padding:"40px 20px", color:T.muted, fontSize:14 }}>
              No upcoming events across any club right now.
            </div>
          )}
          {allUpcomingEvents.map((ev, i) => (
            <div key={ev.id || i} className="lg-card" style={{ padding:"15px 17px", marginBottom:11 }}>
              <div style={{ display:"flex", gap:13, alignItems:"flex-start" }}>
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
                  <div style={{ fontSize:11, fontWeight:800, color:T.navy,
                    marginBottom:4, textTransform:"uppercase", letterSpacing:.6 }}>
                    {ev.clubName}
                  </div>
                  <div style={{ fontWeight:700, fontSize:15.5, color:T.text, marginBottom:5 }}>
                    {ev.title}
                  </div>
                  <div style={{ display:"flex", gap:11, flexWrap:"wrap", fontSize:12, color:T.muted, marginBottom:5, alignItems:"center" }}>
                    {ev.time  && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="clock" size={12}/> {ev.time}</span>}
                    {ev.venue && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="mapPin" size={12}/> {ev.venue}</span>}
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
                    <div style={{ fontSize:13, color:T.muted, lineHeight:1.5,
                      display:"-webkit-box", WebkitLineClamp:2,
                      WebkitBoxOrient:"vertical", overflow:"hidden" }}>
                      {ev.desc}
                    </div>
                  )}
                  <button onClick={() => {
                      const club = data.clubs.find(c => c.name === ev.clubName);
                      if (club) { setView("clubs"); setSelectedClub(club); }
                    }}
                    style={{ background:"none", border:"none", color:T.navy,
                      fontSize:12, fontWeight:700, cursor:"pointer",
                      padding:0, marginTop:6, display:"inline-flex", alignItems:"center", gap:3 }}>
                    View full details <Icon name="chevRight" size={13}/>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {view === "clubs" && (
        <div className="grid-clubs lg-stagger">
          {sortedClubs.map((cl, i) => {
            const eventCount = ((data.clubEvents || {})[cl.name] || []).length;
            const upcomingCount = ((data.clubEvents || {})[cl.name] || [])
              .filter(e => !e.date || e.date >= new Date().toISOString().slice(0,10)).length;
            const hasPin = !!(clubPins[cl.name]);
            const isThisClubAdmin = clubAdminOf === cl.name;

            if (editingClub === cl.name) return (
              <div key={i} className="lg-card" style={{ padding:16 }}>
                {[["name","Club Name"],["contact","Contact Email"]].map(([k,l])=>(
                  <div key={k} style={{ marginBottom:8 }}>
                    <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>{l}</div>
                    <input value={clubForm[k]} onChange={fv(k)}
                      style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:11,
                        padding:"9px 12px", fontSize:14, boxSizing:"border-box",
                        background:T.inputBg, color:T.text, fontFamily:"inherit" }}/>
                  </div>
                ))}
                <div style={{ marginBottom:8 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>Category</div>
                  <select value={clubForm.category} onChange={fv("category")}
                    style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:11,
                      padding:"9px 12px", fontSize:14, boxSizing:"border-box",
                      background:T.inputBg, color:T.text, fontFamily:"inherit" }}>
                    {CATS.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div style={{ marginBottom:12 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:4, textTransform:"uppercase", letterSpacing:.5 }}>Description</div>
                  <textarea value={clubForm.desc} onChange={fv("desc")} rows={3}
                    style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:11,
                      padding:"9px 12px", fontSize:14, boxSizing:"border-box",
                      background:T.inputBg, color:T.text, fontFamily:"inherit", resize:"vertical" }}/>
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  <button onClick={() => saveEdit(cl.name)} className="lg-chip-active"
                    style={{ borderRadius:10, padding:"8px 14px", fontSize:13, fontWeight:700,
                      display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                    <Icon name="save" size={14}/> Save
                  </button>
                  <button onClick={() => setEditingClub(null)} className="lg-glass-btn"
                    style={{ borderRadius:10, padding:"8px 14px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                    Cancel
                  </button>
                </div>
              </div>
            );

            return (
              <div key={i}
                onClick={() => setSelectedClub(cl)}
                className="lg-card lg-card-press"
                style={{ padding:16,
                  borderColor: isThisClubAdmin ? "#ff9f0a" : undefined,
                  boxShadow: isThisClubAdmin ? "0 0 0 2px rgba(255,159,10,0.55)" : undefined }}>

                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:6 }}>
                  <span style={{ background:TAG_COLORS[cl.category]||"#636366", color:"#fff",
                    fontSize:10, fontWeight:700, padding:"3px 9px", borderRadius:999,
                    textTransform:"uppercase", letterSpacing:.6 }}>
                    {cl.category}
                  </span>
                  <div style={{ display:"flex", gap:4 }} onClick={e => e.stopPropagation()}>
                    {isAdmin && (
                      <button onClick={e => { e.stopPropagation(); setSetPinFor(cl.name); }}
                        title={hasPin ? "Change club pin" : "Set club pin"}
                        style={{
                          background: hasPin ? T.badgeGreenBg : T.light,
                          border: `1px solid ${hasPin ? T.badgeGreenBd : T.border}`,
                          color: hasPin ? T.badgeGreenTx : T.muted,
                          borderRadius:999, padding:"3px 9px", fontSize:10,
                          fontWeight:700, cursor:"pointer",
                          display:"flex", alignItems:"center", gap:3 }}>
                        <Icon name="lock" size={11}/> {hasPin ? "Pin Set" : "Set Pin"}
                      </button>
                    )}
                    {isAdmin && (
                      <>
                        <button onClick={e => { e.stopPropagation(); setEditingClub(cl.name); setClubForm({name:cl.name,category:cl.category,desc:cl.desc,contact:cl.contact}); }}
                          style={{ background:"none", border:"none", color:T.navy, cursor:"pointer", padding:"3px 5px", display:"flex" }}>
                          <Icon name="edit" size={14}/>
                        </button>
                        <button onClick={e => { e.stopPropagation(); del(cl.name); }}
                          style={{ background:"none", border:"none", color:"#ff453a", cursor:"pointer", padding:"3px 5px", display:"flex" }}>
                          <Icon name="del" size={14}/>
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div style={{ fontWeight:700, fontSize:15.5, color:T.text, margin:"7px 0 5px", lineHeight:1.3 }}>{cl.name}</div>
                <div style={{ fontSize:13, color:T.muted, lineHeight:1.5, marginBottom:12,
                  display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>
                  {cl.desc}
                </div>

                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <div style={{ display:"flex", gap:8 }}>
                    {upcomingCount > 0 && (
                      <span style={{ background:T.badgeAccentBg,
                        border:`1px solid ${T.badgeAccentBd}`,
                        color:T.badgeAccentTx, fontSize:11,
                        fontWeight:700, padding:"3px 9px", borderRadius:999,
                        display:"inline-flex", alignItems:"center", gap:4 }}>
                        <Icon name="calendar" size={11}/> {upcomingCount} upcoming
                      </span>
                    )}
                    {eventCount > 0 && upcomingCount === 0 && (
                      <span style={{ background:T.light, color:T.muted, fontSize:11,
                        fontWeight:600, padding:"3px 9px", borderRadius:999 }}>
                        {eventCount} past event{eventCount>1?"s":""}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize:12, color:T.navy, fontWeight:700,
                    display:"flex", alignItems:"center", gap:2 }}>
                    View <Icon name="chevRight" size={14}/>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showLoginModal && (
        <ClubAdminLoginModal
          clubs={data.clubs}
          clubPins={secretPins}
          onLogin={handleClubAdminLogin}
          onClose={() => setShowLoginModal(false)}
          T={T}
        />
      )}
      {setPinFor && (
        <SetPinModal
          clubName={setPinFor}
          currentPin={clubPins[setPinFor] || ""}
          onSave={pin => savePin(setPinFor, pin)}
          onClose={() => setSetPinFor(null)}
          T={T}
        />
      )}
    </div>
  );
}
