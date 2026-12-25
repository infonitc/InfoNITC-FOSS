import { uploadMenuImage, deleteMenuImage, loadLostFound, saveLostFound } from "../firebase.js";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icons.jsx";
import GlassTabs from "./GlassTabs.jsx";

const CATEGORIES = [
  "Electronics", "ID Cards / Documents", "Stationery", "Clothing & Accessories",
  "Bags", "Keys", "Water Bottles", "Sports Equipment", "Books", "Other",
];

function emptyForm() {
  return {
    itemName:"", category:CATEGORIES[0], date:new Date().toISOString().slice(0,10),
    time:"", venue:"", description:"", contactPhone:"", contactEmail:"",
    imageUrl:"", pin:"",
  };
}

function fmtDate(d) {
  return new Date(d+"T00:00:00").toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" });
}
function fmtTime(t) {
  if (!t) return "";
  const [h,m] = t.split(":").map(Number);
  const mer = h>=12 ? "PM" : "AM";
  const h12 = h%12===0 ? 12 : h%12;
  return `${h12}:${String(m).padStart(2,"0")} ${mer}`;
}

export default function LostFound({ isAdmin, T, isMobile }) {
  const [lfData, setLfData] = useState({ lostItems: [], foundItems: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLostFound().then(d => { setLfData(d); setLoading(false); });
  }, []);

  const lostItems  = lfData.lostItems  || [];
  const foundItems = lfData.foundItems || [];

  const setData = async (updated) => {
    setLfData(updated);
    await saveLostFound(updated);
  };
  const data = lfData;

  const [tab,       setTab]       = useState("lost");
  const [search,    setSearch]    = useState("");
  const [showForm,  setShowForm]  = useState(false);
  const [form,      setForm]      = useState(emptyForm());
  const [uploading, setUploading] = useState(false);
  const [formErr,   setFormErr]   = useState("");
  const [deleteFor, setDeleteFor] = useState(null);
  const [deletePin, setDeletePin] = useState("");
  const [deleteErr, setDeleteErr] = useState("");
  const [viewItem,  setViewItem]  = useState(null);

  const items   = tab === "lost" ? lostItems : foundItems;
  const dataKey = tab === "lost" ? "lostItems" : "foundItems";

  const fv = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const filtered = items
    .filter(it => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (it.itemName||"").toLowerCase().includes(q) ||
             (it.venue||"").toLowerCase().includes(q) ||
             (it.category||"").toLowerCase().includes(q) ||
             (it.description||"").toLowerCase().includes(q);
    })
    .sort((a,b) => {
      const dCmp = (b.date||"").localeCompare(a.date||"");
      if (dCmp !== 0) return dCmp;
      return (b.time||"").localeCompare(a.time||"");
    });

  const groupedByDate = filtered.reduce((acc, it) => {
    const d = it.date || "Unknown date";
    if (!acc[d]) acc[d] = [];
    acc[d].push(it);
    return acc;
  }, {});
  const dateGroups = Object.keys(groupedByDate).sort((a,b) => b.localeCompare(a));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadMenuImage(file, `lostfound_${Date.now()}`);
      setForm(p => ({ ...p, imageUrl: url }));
    } catch (err) {
      setFormErr("Image upload failed. Try again.");
    } finally {
      setUploading(false);
    }
  };

  const submitItem = () => {
    setFormErr("");
    if (!form.itemName.trim())        return setFormErr("Item name is required.");
    if (!form.venue.trim())           return setFormErr(tab==="lost" ? "Where you lost it is required." : "Where you found it is required.");
    if (!form.contactPhone.trim() && !form.contactEmail.trim())
      return setFormErr("Provide at least a phone number or email.");
    if (!form.pin || form.pin.length !== 4 || !/^\d{4}$/.test(form.pin))
      return setFormErr("Set a 4-digit PIN (numbers only) so you can delete this later.");

    const newItem = {
      id: "lf_" + Date.now(),
      itemName: form.itemName.trim(),
      category: form.category,
      date: form.date,
      time: form.time,
      venue: form.venue.trim(),
      description: form.description.trim(),
      contactPhone: form.contactPhone.trim(),
      contactEmail: form.contactEmail.trim(),
      imageUrl: form.imageUrl,
      pin: form.pin,
      postedAt: Date.now(),
    };

    setData({ ...data, [dataKey]: [newItem, ...items] });
    setShowForm(false);
    setForm(emptyForm());
  };

  const confirmDelete = (item) => {
    if (isAdmin) {
      doDelete(item);
      return;
    }
    setDeleteFor(item.id);
    setDeletePin("");
    setDeleteErr("");
  };

  const doDelete = async (item) => {
    if (item.imageUrl) { try { await deleteMenuImage(item.imageUrl); } catch {} }
    setData({ ...data, [dataKey]: items.filter(i => i.id !== item.id) });
    setDeleteFor(null);
    setViewItem(null);
  };

  const attemptPinDelete = (item) => {
    if (String(deletePin).trim() === String(item.pin).trim()) {
      doDelete(item);
    } else {
      setDeleteErr("Incorrect PIN.");
    }
  };

  const inputS = {
    width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit", marginBottom:10, display:"block",
  };
  const labelS = { fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
    textTransform:"uppercase", letterSpacing:.5, display:"block" };

  if (loading) {
    return (
      <div className="lg-card" style={{ textAlign:"center", padding:"50px 20px", color:T.muted, display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
        <Icon name="spin" size={16}/> Loading…
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom:16 }}>
        <h2 style={{ fontSize:24, fontWeight:800, color:T.text, margin:0, marginBottom:4, letterSpacing:"-0.03em" }}>
          Lost &amp; Found
        </h2>
        <p style={{ fontSize:13, color:T.muted, margin:0 }}>
          Report a lost item or browse items found around campus
        </p>
      </div>

      <GlassTabs
        variant="segmented"
        radius={999}
        activeId={tab}
        onChange={(id) => { setTab(id); setShowForm(false); setSearch(""); }}
        T={T}
        containerStyle={{ marginBottom: 18, width: "fit-content" }}
        btnStyle={() => ({
          padding: "8px 18px", fontSize: 13, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
        })}
        items={[
          { id: "lost",  content: <><Icon name="lostfound" size={14}/><span>Lost Items</span></> },
          { id: "found", content: <><Icon name="box" size={14}/><span>Found Items</span></> },
        ]}
      />

      <div style={{ display:"flex", gap:8, marginBottom:18, flexWrap:"wrap" }}>
        <div style={{ position:"relative", flex:1, minWidth:200 }}>
          <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)", color:T.muted, display:"flex", pointerEvents:"none", zIndex:1 }}>
            <Icon name="lostfound" size={16}/>
          </span>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={`Search ${tab === "lost" ? "lost" : "found"} items…`}
            style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:999,
              padding:"10px 14px 10px 38px", fontSize:14, boxSizing:"border-box",
              background:T.inputBg, color:T.text, fontFamily:"inherit",
              backdropFilter:"blur(var(--lg-blur)) saturate(var(--lg-sat))",
              WebkitBackdropFilter:"blur(var(--lg-blur)) saturate(var(--lg-sat))",
              boxShadow:"inset 0 1px 0 var(--lg-rim-top)" }}/>
        </div>
        <button onClick={() => { setShowForm(s=>!s); setForm(emptyForm()); setFormErr(""); }}
          className="lg-chip-active"
          style={{ borderRadius:999, padding:"10px 18px", fontSize:13, fontWeight:700, cursor:"pointer",
            display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" }}>
          <Icon name="plus" size={14}/> Report {tab === "lost" ? "Lost" : "Found"} Item
        </button>
      </div>

      {showForm && (
        <div className="lg-panel lg-expand-in" style={{ padding:18, marginBottom:20 }}>
          <div style={{ fontWeight:800, color:T.navy, marginBottom:14, fontSize:15 }}>
            Report a {tab === "lost" ? "Lost" : "Found"} Item
          </div>

          <label style={labelS}>Item Name *</label>
          <input style={inputS} placeholder="e.g. Samsung Buds" value={form.itemName} onChange={fv("itemName")}/>

          <label style={labelS}>Category</label>
          <select style={inputS} value={form.category} onChange={fv("category")}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>

          <div style={{ display:"flex", gap:10 }}>
            <div style={{ flex:1 }}>
              <label style={labelS}>Date</label>
              <input style={inputS} type="date" value={form.date} onChange={fv("date")}/>
            </div>
            <div style={{ flex:1 }}>
              <label style={labelS}>Time</label>
              <input style={inputS} type="time" value={form.time} onChange={fv("time")}/>
            </div>
          </div>

          <label style={labelS}>{tab === "lost" ? "Where did you lose it? *" : "Where did you find it? *"}</label>
          <input style={inputS} placeholder="e.g. Basketball court, Mega hostel" value={form.venue} onChange={fv("venue")}/>

          <label style={labelS}>Description</label>
          <textarea style={{ ...inputS, height:70, resize:"vertical" }}
            placeholder="Any extra details — color, brand, identifying marks…"
            value={form.description} onChange={fv("description")}/>

          <label style={labelS}>Photo (optional)</label>
          <div style={{ marginBottom:10 }}>
            {form.imageUrl ? (
              <div style={{ position:"relative", width:120, height:120 }}>
                <img src={form.imageUrl} alt="Item" style={{ width:120, height:120, objectFit:"cover", borderRadius:12, border:`1px solid ${T.border}` }}/>
                <button onClick={() => setForm(p => ({...p, imageUrl:""}))}
                  style={{ position:"absolute", top:-8, right:-8, background:"#ff453a", color:"#fff",
                    border:"none", borderRadius:"50%", width:24, height:24, cursor:"pointer",
                    display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <Icon name="close" size={12}/>
                </button>
              </div>
            ) : (
              <label style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6,
                border:`1.5px dashed ${T.border}`, borderRadius:14, padding:"20px",
                cursor:"pointer", color:T.muted, background:T.surface }}>
                {uploading ? <span style={{ fontSize:13 }}>Uploading…</span> : (
                  <>
                    <Icon name="image" size={22}/>
                    <span style={{ fontSize:12 }}>Tap to upload a photo</span>
                  </>
                )}
                <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display:"none" }} disabled={uploading}/>
              </label>
            )}
          </div>

          <div style={{ display:"flex", gap:10 }}>
            <div style={{ flex:1 }}>
              <label style={labelS}>Contact Phone</label>
              <input style={inputS} type="tel" placeholder="e.g. 9876543210" value={form.contactPhone} onChange={fv("contactPhone")}/>
            </div>
            <div style={{ flex:1 }}>
              <label style={labelS}>Contact Email</label>
              <input style={inputS} type="email" placeholder="e.g. name@nitc.ac.in" value={form.contactEmail} onChange={fv("contactEmail")}/>
            </div>
          </div>

          <label style={labelS}>Set a 4-digit PIN *</label>
          <input style={{ ...inputS, letterSpacing:4, fontWeight:700 }} type="text" inputMode="numeric" maxLength={4}
            placeholder="e.g. 1234" value={form.pin}
            onChange={e => setForm(p => ({ ...p, pin: e.target.value.replace(/\D/g,"").slice(0,4) }))}/>
          <div style={{ fontSize:11, color:T.muted, marginBottom:10, marginTop:-4 }}>
            You'll need this PIN to delete your post later. Choose something you'll remember.
          </div>

          {formErr && <div style={{ color:"#ff453a", fontSize:13, marginBottom:10 }}>{formErr}</div>}

          <div style={{ display:"flex", gap:8 }}>
            <button onClick={submitItem} disabled={uploading} className="lg-chip-active"
              style={{ borderRadius:12, padding:"10px 18px", fontSize:13, fontWeight:700, cursor:"pointer", opacity: uploading ? .6 : 1 }}>
              Post {tab === "lost" ? "Lost" : "Found"} Item
            </button>
            <button onClick={() => setShowForm(false)} className="lg-glass-btn"
              style={{ borderRadius:12, padding:"10px 18px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {filtered.length === 0 && (
        <div className="lg-card" style={{ textAlign:"center", padding:"50px 20px", color:T.muted, fontSize:14 }}>
          {search.trim()
            ? "No items match your search."
            : `No ${tab === "lost" ? "lost" : "found"} items reported yet.`}
        </div>
      )}

      {dateGroups.map(dateKey => (
        <div key={dateKey} style={{ marginBottom:20 }}>
          <div style={{ fontSize:11.5, fontWeight:700, color:T.muted, marginBottom:10,
            textTransform:"uppercase", letterSpacing:.7, paddingLeft:2 }}>
            {dateKey === "Unknown date" ? dateKey : fmtDate(dateKey)}
          </div>

          <div className="lg-stagger">
            {groupedByDate[dateKey].map(item => {
              const isPendingDelete = deleteFor === item.id;
              return (
                <div key={item.id} className="lg-card" style={{ padding:15, marginBottom:10 }}>

                  {isPendingDelete ? (
                    <div>
                      <div style={{ fontWeight:700, fontSize:14, color:T.navy, marginBottom:8 }}>
                        Enter your PIN to delete "{item.itemName}"
                      </div>
                      <input
                        type="text" inputMode="numeric" maxLength={4}
                        value={deletePin}
                        onChange={e => { setDeletePin(e.target.value.replace(/\D/g,"").slice(0,4)); setDeleteErr(""); }}
                        placeholder="4-digit PIN"
                        style={{ ...inputS, maxWidth:140, letterSpacing:4, fontWeight:700, marginBottom:8 }}/>
                      {deleteErr && <div style={{ color:"#ff453a", fontSize:12, marginBottom:8 }}>{deleteErr}</div>}
                      <div style={{ display:"flex", gap:8 }}>
                        <button onClick={() => attemptPinDelete(item)}
                          style={{ background:"#ff453a", color:"#fff", border:"none", borderRadius:10,
                            padding:"7px 14px", fontSize:12, fontWeight:700, cursor:"pointer" }}>
                          Confirm Delete
                        </button>
                        <button onClick={() => setDeleteFor(null)} className="lg-glass-btn"
                          style={{ borderRadius:10, padding:"7px 14px", fontSize:12, fontWeight:600, cursor:"pointer" }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display:"flex", gap:12 }}>
                      <div onClick={() => setViewItem(item)} style={{ cursor:"pointer", flexShrink:0 }}>
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.itemName}
                            style={{ width:64, height:64, objectFit:"cover", borderRadius:12, border:`1px solid ${T.border}` }}/>
                        ) : (
                          <div style={{ width:64, height:64, borderRadius:12, background:T.light,
                            border:`1px solid ${T.border}`,
                            display:"flex", alignItems:"center", justifyContent:"center", color:T.muted }}>
                            <Icon name="image" size={22}/>
                          </div>
                        )}
                      </div>

                      <div onClick={() => setViewItem(item)} style={{ flex:1, minWidth:0, cursor:"pointer" }}>
                        <div style={{ fontWeight:700, fontSize:15, color:T.text, marginBottom:4 }}>
                          {item.itemName}
                        </div>
                        <div style={{ display:"flex", gap:11, flexWrap:"wrap", fontSize:12, color:T.muted, marginBottom:6 }}>
                          {item.time  && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="clock" size={12}/> {fmtTime(item.time)}</span>}
                          {item.venue && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="mapPin" size={12}/> {item.venue}</span>}
                        </div>
                        <span style={{ background:T.badgeAccentBg, color:T.badgeAccentTx,
                          border:`1px solid ${T.badgeAccentBd}`,
                          fontSize:10, fontWeight:700, padding:"2px 9px", borderRadius:999, textTransform:"uppercase", letterSpacing:.4 }}>
                          {item.category}
                        </span>
                      </div>

                      <div style={{ display:"flex", flexDirection:"column", gap:6, flexShrink:0, alignItems:"flex-end" }}>
                        <div style={{ display:"flex", gap:5 }}>
                          {item.contactPhone && (
                            <a href={`tel:${item.contactPhone}`} onClick={e => e.stopPropagation()}
                              aria-label="Call"
                              style={{ background:T.badgeGreenBg,
                                border:`1px solid ${T.badgeGreenBd}`,
                                color:T.badgeGreenTx, borderRadius:10,
                                width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center",
                                textDecoration:"none" }}>
                              <Icon name="contact" size={14}/>
                            </a>
                          )}
                          {item.contactEmail && (
                            <a href={`mailto:${item.contactEmail}`} onClick={e => e.stopPropagation()}
                              aria-label="Email"
                              style={{ background:T.badgeAccentBg,
                                border:`1px solid ${T.badgeAccentBd}`,
                                color:T.badgeAccentTx, borderRadius:10,
                                width:32, height:32, display:"flex", alignItems:"center", justifyContent:"center",
                                textDecoration:"none" }}>
                              <Icon name="mail" size={14}/>
                            </a>
                          )}
                        </div>
                        <button onClick={(e) => { e.stopPropagation(); confirmDelete(item); }}
                          style={{ background:"none", border:"none", color:T.muted, cursor:"pointer",
                            fontSize:11, display:"flex", alignItems:"center", gap:3, padding:0 }}>
                          <Icon name={isAdmin ? "del" : "lock"} size={12}/> {isAdmin ? "Delete" : "Remove"}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      {viewItem && createPortal(
        <div onClick={() => setViewItem(null)} className="lg-modal-backdrop" style={{
          position:"fixed", inset:0, zIndex:9999,
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:"16px 14px", boxSizing:"border-box",
        }}>
          <div onClick={e => e.stopPropagation()} className="lg-modal" style={{
            width:"100%", maxWidth:420, maxHeight:"100%",
            overflow:"hidden", display:"flex", flexDirection:"column",
          }}>
            <div style={{ overflowY:"auto", flex:1 }}>
              <div style={{ padding:"16px 18px", display:"flex", justifyContent:"space-between",
                alignItems:"flex-start", borderBottom:`1px solid ${T.border}` }}>
                <div style={{ fontWeight:800, fontSize:17, color:T.text }}>{viewItem.itemName}</div>
                <button onClick={() => setViewItem(null)} className="lg-glass-btn"
                  aria-label="Close"
                  style={{ borderRadius:"50%", width:30, height:30,
                    cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <Icon name="close" size={14}/>
                </button>
              </div>

              {viewItem.imageUrl && (
                <img src={viewItem.imageUrl} alt={viewItem.itemName}
                  style={{ width:"100%", maxHeight:280, objectFit:"cover", display:"block" }}/>
              )}

              <div style={{ padding:18 }}>
                <div style={{ display:"flex", gap:20, marginBottom:14 }}>
                  <div>
                    <div style={{ fontSize:11, color:T.muted, fontWeight:700, textTransform:"uppercase", marginBottom:2 }}>
                      {tab === "lost" ? "Lost at" : "Found at"}
                    </div>
                    <div style={{ fontWeight:700, fontSize:14, color:T.text }}>{viewItem.venue}</div>
                  </div>
                  {viewItem.time && (
                    <div>
                      <div style={{ fontSize:11, color:T.muted, fontWeight:700, textTransform:"uppercase", marginBottom:2 }}>Time</div>
                      <div style={{ fontWeight:700, fontSize:14, color:T.text }}>{fmtTime(viewItem.time)}</div>
                    </div>
                  )}
                </div>

                {viewItem.description && (
                  <div style={{ marginBottom:14 }}>
                    <div style={{ fontSize:11, color:T.muted, fontWeight:700, textTransform:"uppercase", marginBottom:4 }}>Description</div>
                    <div style={{ fontSize:14, color:T.text, lineHeight:1.6 }}>{viewItem.description}</div>
                  </div>
                )}

                <div style={{ display:"flex", gap:8 }}>
                  {viewItem.contactPhone && (
                    <a href={`tel:${viewItem.contactPhone}`}
                      style={{ flex:1, background:T.badgeGreenBg,
                        border:`1px solid ${T.badgeGreenBd}`,
                        color:T.badgeGreenTx, textDecoration:"none",
                        borderRadius:12, padding:"11px", fontSize:13, fontWeight:700, textAlign:"center",
                        display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                      <Icon name="contact" size={14}/> Call
                    </a>
                  )}
                  {viewItem.contactEmail && (
                    <a href={`mailto:${viewItem.contactEmail}`}
                      style={{ flex:1, background:T.badgeAccentBg,
                        border:`1px solid ${T.badgeAccentBd}`,
                        color:T.badgeAccentTx, textDecoration:"none",
                        borderRadius:12, padding:"11px", fontSize:13, fontWeight:700, textAlign:"center",
                        display:"flex", alignItems:"center", justifyContent:"center", gap:6 }}>
                      <Icon name="mail" size={14}/> Email
                    </a>
                  )}
                </div>

                <button onClick={() => { setViewItem(null); confirmDelete(viewItem); }}
                  className="lg-glass-btn"
                  style={{ width:"100%", marginTop:10, color:T.muted, borderRadius:12,
                    padding:"9px", fontSize:12, fontWeight:600, cursor:"pointer",
                    display:"flex", alignItems:"center", justifyContent:"center", gap:5 }}>
                  <Icon name={isAdmin ? "del" : "lock"} size={13}/> {isAdmin ? "Delete this post" : "This is my post — remove it"}
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
