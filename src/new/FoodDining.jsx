import { useState, useRef, useEffect } from "react";
import ImageViewer from "./ImageViewer.jsx";
import { uploadMenuImage } from "../firebase.js";
import { useDragReorder } from "../useDrag.js";
import { Icon } from "./Icons.jsx";

const TYPES = ["Restaurant", "Bakery", "Cafe", "Canteen", "Fast Food", "Other"];

const TYPE_COLORS = {
  Restaurant:"#fa233b", Bakery:"#ff9f0a", Cafe:"#ac8e68",
  Canteen:"#30d158", "Fast Food":"#ff6961", Other:"#636366",
};

function emptyForm() {
  return { name:"", type:"Restaurant", delivery:false, phone:"", mapLink:"", description:"", menuImages:[] };
}
function FormBody({ form, setForm, uploading, uploadCount, fileRef, T, onImageUpload }) {
  const fv = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const ft = k => e => setForm(p => ({ ...p, [k]: e.target.checked }));
  const removeImage = (idx) =>
    setForm(p => ({ ...p, menuImages: p.menuImages.filter((_,i) => i!==idx) }));

  const inputStyle = {
    width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit",
    marginBottom:8, display:"block",
  };
  const labelStyle = {
    fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
    letterSpacing:.5, textTransform:"uppercase", display:"block", marginTop:8,
  };

  return (
    <div>
      <label style={labelStyle}>Name *</label>
      <input style={inputStyle} placeholder="e.g. Hotel Saravana Bhavan" value={form.name} onChange={fv("name")}/>
      <label style={labelStyle}>Type</label>
      <select style={inputStyle} value={form.type} onChange={fv("type")}>
        {TYPES.map(t => <option key={t}>{t}</option>)}
      </select>
      <label style={labelStyle}>Description</label>
      <textarea style={{...inputStyle, height:60, resize:"vertical"}} placeholder="Brief description…" value={form.description} onChange={fv("description")}/>
      <label style={labelStyle}>Phone Number</label>
      <input style={inputStyle} placeholder="e.g. 9400000000" value={form.phone} onChange={fv("phone")} type="tel"/>
      <label style={labelStyle}>Google Maps Link</label>
      <input style={inputStyle} placeholder="https://maps.google.com/..." value={form.mapLink} onChange={fv("mapLink")}/>
      <div style={{ display:"flex", alignItems:"center", gap:10, margin:"10px 0" }}>
        <input type="checkbox" id="delivery_toggle" checked={form.delivery} onChange={ft("delivery")}
          style={{ width:18, height:18, cursor:"pointer", accentColor:T.navy }}/>
        <label htmlFor="delivery_toggle" style={{ fontSize:14, color:T.text, cursor:"pointer", fontWeight:600 }}>
          Offers Delivery
        </label>
      </div>
      <label style={labelStyle}>Menu Images</label>
      <div style={{ display:"flex", flexWrap:"wrap", gap:8, marginBottom:8 }}>
        {(form.menuImages||[]).map((url,i) => (
          <div key={i} style={{ position:"relative", width:80, height:80 }}>
            <img src={url} alt="menu" style={{ width:80, height:80, objectFit:"cover", borderRadius:10, border:`1px solid ${T.border}` }}/>
            <button onClick={() => removeImage(i)}
              style={{ position:"absolute", top:-6, right:-6, background:"#ff453a", color:"#fff",
                border:"none", borderRadius:"50%", width:20, height:20, cursor:"pointer",
                display:"flex", alignItems:"center", justifyContent:"center" }}>
              <Icon name="close" size={11}/>
            </button>
          </div>
        ))}
        <button onClick={() => fileRef.current.click()} disabled={uploading}
          style={{ width:80, height:80, border:`1.5px dashed ${T.border}`, borderRadius:10,
            background:T.surface2, color:T.muted, cursor:"pointer", display:"flex",
            flexDirection:"column", alignItems:"center", justifyContent:"center", gap:4, fontSize:11 }}>
          {uploading ? (uploadCount > 1 ? `Uploading ${uploadCount}…` : "Uploading…") : "Add Photos"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple style={{ display:"none" }} onChange={onImageUpload}/>
      </div>
    </div>
  );
}

export default function FoodDiningSection({ data, setData, isAdmin, T, isMobile }) {
  const dining = data.dining || [];
  const [showAdd,   setShowAdd]   = useState(false);
  const [editing,   setEditing]   = useState(null);
  const [form,      setForm]      = useState(emptyForm());
  const [expanded,  setExpanded]  = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const fileRef = useRef();

  const [search,      setSearch]      = useState("");
  const [showSuggest, setShowSuggest] = useState(false);
  const [highlightId, setHighlightId] = useState(null);
  const [viewer,      setViewer]      = useState(null);
  const searchWrapRef = useRef(null);
  const inputRef      = useRef(null);
  const timers        = useRef([]);

  const query       = search.trim().toLowerCase();
  const searching   = query.length > 0;
  const suggestions = searching
    ? dining.filter(d => (d.name || "").toLowerCase().includes(query)).slice(0, 8)
    : [];

  useEffect(() => {
    const closeOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) setShowSuggest(false);
    };
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("touchstart", closeOutside);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("touchstart", closeOutside);
      timers.current.forEach(clearTimeout);
    };
  }, []);

  const jumpTo = (d) => {
    setSearch("");
    setShowSuggest(false);
    if (inputRef.current) inputRef.current.blur();
    timers.current.push(setTimeout(() => {
      const el = document.querySelector(`[data-dining-id="${d.id}"]`);
      if (el) el.scrollIntoView({ behavior:"smooth", block:"center" });
      setHighlightId(d.id);
      timers.current.push(setTimeout(() => setHighlightId(null), 2200));
    }, 120));
  };

  const renderName = (name) => {
    const i = name.toLowerCase().indexOf(query);
    if (i < 0) return name;
    return (
      <>
        {name.slice(0, i)}
        <strong style={{ color:T.navy }}>{name.slice(i, i + query.length)}</strong>
        {name.slice(i + query.length)}
      </>
    );
  };

  const { dragProps, reorderStyle } = useDragReorder(dining, reordered =>
    setData({ ...data, dining: reordered })
  );

  const toggleExpand = id => setExpanded(e => ({ ...e, [id]: !e[id] }));

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    setUploading(true);
    setUploadCount(files.length);

    const baseId  = form.id || "new_" + Date.now();
    const results = await Promise.allSettled(
      files.map((file, i) => uploadMenuImage(file, `${baseId}_${i}`))
    );

    const urls   = results.filter(r => r.status === "fulfilled").map(r => r.value);
    const failed = results.length - urls.length;

    if (urls.length > 0) {
      setForm(p => ({ ...p, menuImages: [...(p.menuImages || []), ...urls] }));
    }
    if (failed > 0) {
      alert(`${failed} of ${files.length} image(s) failed to upload. Please add those again.`);
    }

    setUploading(false);
    setUploadCount(0);
  };

  const saveAdd = () => {
    if (!form.name.trim()) return;
    const entry = { ...form, id: "d_" + Date.now() };
    setData({ ...data, dining: [...dining, entry] });
    setShowAdd(false); setForm(emptyForm());
  };

  const saveEdit = () => {
    setData({ ...data, dining: dining.map(d => d.id===editing ? { ...d, ...form } : d) });
    setEditing(null);
  };

  const del = id => setData({ ...data, dining: dining.filter(d => d.id!==id) });

  const startEdit = (d) => { setEditing(d.id); setForm({ ...d }); setShowAdd(false); };

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:24, fontWeight:800, color:T.text, margin:0, marginBottom:4, letterSpacing:"-0.03em" }}>
          Food &amp; Dining
        </h2>
        <p style={{ fontSize:13, color:T.muted, margin:0 }}>
          Restaurants, bakeries and cafes near NITC campus
          {isAdmin && <span style={{ marginLeft:8, fontSize:11, color:T.muted }}>· {searching ? "Clear search to reorder" : "Drag cards to reorder"}</span>}
        </p>
      </div>

      {dining.length > 0 && (
        <div ref={searchWrapRef} style={{ position:"relative", zIndex:30, marginBottom:16 }}>
          <div style={{ position:"relative" }}>
            <span style={{ position:"absolute", left:14, top:"50%", transform:"translateY(-50%)",
              color:T.muted, display:"flex", pointerEvents:"none", zIndex:1 }}>
              <Icon name="lostfound" size={16}/>
            </span>
            <input
              ref={inputRef}
              type="text"
              value={search}
              autoComplete="off"
              enterKeyHint="search"
              placeholder="Search places by name…"
              onChange={e => { setSearch(e.target.value); setShowSuggest(true); }}
              onFocus={() => { if (searching) setShowSuggest(true); }}
              onKeyDown={e => {
                if (e.key === "Enter" && suggestions[0]) jumpTo(suggestions[0]);
                if (e.key === "Escape") setShowSuggest(false);
              }}
              style={{ width:"100%", border:`1px solid ${T.border}`, borderRadius:999,
                padding:"11px 40px 11px 40px", fontSize:15, boxSizing:"border-box",
                background:T.inputBg, color:T.text, fontFamily:"inherit",
                backdropFilter:"blur(var(--lg-blur)) saturate(var(--lg-sat))",
                WebkitBackdropFilter:"blur(var(--lg-blur)) saturate(var(--lg-sat))",
                boxShadow:"inset 0 1px 0 var(--lg-rim-top)" }}/>
            {search && (
              <button
                onClick={() => { setSearch(""); setShowSuggest(false); if (inputRef.current) inputRef.current.focus(); }}
                aria-label="Clear search"
                className="lg-glass-btn"
                style={{ position:"absolute", right:10, top:"50%", transform:"translateY(-50%)",
                  borderRadius:"50%", width:24, height:24,
                  color:T.muted, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <Icon name="close" size={12}/>
              </button>
            )}
          </div>

          {showSuggest && searching && (
            <div className="lg-dropdown" style={{ position:"absolute", top:"calc(100% + 8px)", left:0, right:0,
              borderRadius:18, overflow:"hidden", maxHeight:280, overflowY:"auto", padding:5 }}>
              {suggestions.length === 0 ? (
                <div style={{ padding:"14px 16px", fontSize:13, color:T.muted }}>No places found</div>
              ) : suggestions.map(d => (
                <button key={d.id} onClick={() => jumpTo(d)}
                  style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between",
                    gap:10, padding:"11px 14px", border:"none", borderRadius:12, background:"transparent",
                    cursor:"pointer", textAlign:"left", fontSize:14, color:T.text, fontFamily:"inherit" }}>
                  <span style={{ minWidth:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {renderName(d.name || "")}
                  </span>
                  <span style={{ background:TYPE_COLORS[d.type]||"#636366", color:"#fff", fontSize:10,
                    fontWeight:700, padding:"2px 8px", borderRadius:999, textTransform:"uppercase",
                    letterSpacing:.6, flexShrink:0 }}>
                    {d.type}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <button onClick={() => { setShowAdd(true); setForm(emptyForm()); setEditing(null); }}
          className="lg-chip-active"
          style={{ borderRadius:12, padding:"9px 16px", fontSize:13, fontWeight:700, display:"inline-flex",
            alignItems:"center", gap:6, cursor:"pointer", marginBottom:16 }}>
          <Icon name="plus" size={14}/> Add Restaurant / Bakery
        </button>
      )}

      {showAdd && (
        <div className="lg-panel" style={{ padding:18, marginBottom:16 }}>
          <div style={{ fontWeight:800, color:T.navy, marginBottom:4, fontSize:14 }}>New Place</div>
          <FormBody form={form} setForm={setForm} uploading={uploading} uploadCount={uploadCount} fileRef={fileRef} T={T} onImageUpload={handleImageUpload}/>
          <div style={{ display:"flex", gap:8, marginTop:6 }}>
            <button onClick={saveAdd} disabled={uploading} className="lg-chip-active"
              style={{ opacity: uploading ? .6 : 1, borderRadius:11, padding:"8px 15px",
                fontSize:13, fontWeight:700, display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
              <Icon name="save" size={14}/> Save
            </button>
            <button onClick={() => setShowAdd(false)} className="lg-glass-btn"
              style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {dining.length === 0 && !showAdd && (
        <div className="lg-card" style={{ textAlign:"center", padding:"40px 20px", color:T.muted, fontSize:14 }}>
          No places added yet.{isAdmin ? " Click 'Add' to get started." : ""}
        </div>
      )}

      <div className="lg-stagger">
        {dining.map((d, i) => {
          const isExpanded = expanded[d.id];
          const isEditingThis = editing === d.id;

          return (
            <div key={d.id} data-dining-id={d.id} {...(isAdmin && !searching ? dragProps(i) : {})}
              className="lg-card"
              style={{ marginBottom:12, overflow:"hidden",
                ...( isAdmin && !searching ? reorderStyle(i) : {} ),
                ...( highlightId === d.id ? { boxShadow:`0 0 0 2.5px ${T.navy}, 0 12px 32px var(--lg-accent-glow)` } : {} ) }}>

              {isEditingThis ? (
                <div style={{ padding:16 }}>
                  <div style={{ fontWeight:800, color:T.navy, marginBottom:8, fontSize:14 }}>Edit Place</div>
                  <FormBody form={form} setForm={setForm} uploading={uploading} uploadCount={uploadCount} fileRef={fileRef} T={T} onImageUpload={handleImageUpload}/>
                  <div style={{ display:"flex", gap:8, marginTop:6 }}>
                    <button onClick={saveEdit} disabled={uploading} className="lg-chip-active"
                      style={{ opacity: uploading ? .6 : 1, borderRadius:11, padding:"8px 15px",
                        fontSize:13, fontWeight:700, display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                      <Icon name="save" size={14}/> Save
                    </button>
                    <button onClick={() => setEditing(null)} className="lg-glass-btn"
                      style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ padding:"15px 17px", display:"flex", alignItems:"flex-start", gap:10 }}>
                    {isAdmin && <div style={{ paddingTop:2, flexShrink:0, opacity: searching ? .35 : 1 }}><Icon name="drag" size={16}/></div>}
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:5 }}>
                        <span style={{ fontWeight:700, fontSize:15.5, color:T.text }}>{d.name}</span>
                        <span style={{ background:TYPE_COLORS[d.type]||"#636366", color:"#fff",
                          fontSize:10, fontWeight:700, padding:"2px 9px", borderRadius:999,
                          textTransform:"uppercase", letterSpacing:.6 }}>{d.type}</span>
                        {d.delivery && (
                          <span style={{ background:T.badgeGreenBg,
                            border:`1px solid ${T.badgeGreenBd}`,
                            color:T.badgeGreenTx, fontSize:10.5,
                            fontWeight:700, padding:"2px 9px", borderRadius:999, letterSpacing:.3,
                            display:"inline-flex", alignItems:"center", gap:4 }}>
                            <Icon name="truck" size={11}/> Delivery
                          </span>
                        )}
                      </div>
                      {d.description && (
                        <div style={{ fontSize:13, color:T.muted, lineHeight:1.55, marginBottom:8 }}>{d.description}</div>
                      )}
                      <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
                        {d.phone && (
                          <a href={`tel:${d.phone}`}
                            style={{ display:"flex", alignItems:"center", gap:5, fontSize:13,
                              color:T.navy, fontWeight:700, textDecoration:"none", fontVariantNumeric:"tabular-nums" }}>
                            <Icon name="contact" size={13}/> {d.phone}
                          </a>
                        )}
                        {d.mapLink && (
                          <a href={d.mapLink} target="_blank" rel="noopener noreferrer"
                            style={{ display:"flex", alignItems:"center", gap:5, fontSize:13,
                              color:"#30d158", fontWeight:700, textDecoration:"none" }}>
                            <Icon name="mapPin" size={13}/> View on Map
                          </a>
                        )}
                      </div>
                    </div>
                    <div style={{ display:"flex", gap:4, flexShrink:0, alignItems:"center" }}>
                      {(d.menuImages||[]).length > 0 && (
                        <button onClick={() => toggleExpand(d.id)}
                          className="lg-glass-btn"
                          style={{ borderRadius:999, padding:"6px 11px",
                            fontSize:11, fontWeight:700, color:T.text, cursor:"pointer",
                            display:"flex", alignItems:"center", gap:5 }}>
                          <Icon name="menu" size={13} style={{color:T.navy}}/>
                          <span>Menu</span>
                          <span style={{display:"flex",transform:isExpanded?"rotate(180deg)":"none",transition:"transform .26s var(--spring)"}}>
                            <Icon name="chevDown" size={12}/>
                          </span>
                        </button>
                      )}
                      {isAdmin && (<>
                        <button onClick={() => startEdit(d)}
                          style={{ background:"none", border:"none", color:T.navy,
                            cursor:"pointer", padding:"4px 6px", display:"flex" }}><Icon name="edit" size={14}/></button>
                        <button onClick={() => del(d.id)}
                          style={{ background:"none", border:"none", color:"#ff453a",
                            cursor:"pointer", padding:"4px 6px", display:"flex" }}><Icon name="del" size={14}/></button>
                      </>)}
                    </div>
                  </div>

                  {isExpanded && (d.menuImages||[]).length > 0 && (
                    <div className="lg-expand-in" style={{ borderTop:`1px solid ${T.border}`, padding:"13px 17px",
                      background:T.surface2 }}>
                      <div style={{ fontSize:11, fontWeight:700, color:T.muted,
                        textTransform:"uppercase", letterSpacing:.8, marginBottom:10, display:"flex", alignItems:"center", gap:5 }}>
                        <Icon name="clipboard" size={13}/> Menu
                      </div>
                      <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                        {d.menuImages.map((url, i) => (
                          <button key={i} onClick={() => setViewer({ images: d.menuImages, index: i })}
                            aria-label={`Open menu page ${i+1}`}
                            style={{ background:"none", border:"none", padding:0, cursor:"pointer", display:"block" }}>
                            <img src={url} alt={`Menu ${i+1}`}
                              style={{ height:isMobile?140:200, width:"auto", maxWidth:"100%",
                                objectFit:"contain", borderRadius:12,
                                border:`1px solid ${T.border}`, display:"block" }}/>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {viewer && (
        <ImageViewer images={viewer.images} startIndex={viewer.index} onClose={() => setViewer(null)}/>
      )}
    </div>
  );
}
