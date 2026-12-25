import { useState, useRef, useEffect } from "react";
import ImageViewer from "./ImageViewer.jsx";
import { uploadMenuImage } from "../firebase.js";
import { useDragReorder } from "../useDrag.js";

const TYPES = ["Restaurant", "Bakery", "Cafe", "Canteen", "Fast Food", "Other"];

const IC = {
  plus:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{width:14,height:14,flexShrink:0}}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  search: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:16,height:16,flexShrink:0}}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  edit:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  del:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>,
  save:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>,
  close:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{width:13,height:13,flexShrink:0}}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  map:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  phone:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 9.13 19.79 19.79 0 0 1 1.61.5 2 2 0 0 1 3.6 0h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 7.91a16 16 0 0 0 6.16 6.16l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>,
  img:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>,
  drag:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:16,height:16,flexShrink:0,opacity:.4}}><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="12" x2="16" y2="12"/><line x1="8" y1="18" x2="16" y2="18"/></svg>,
  spin:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{width:15,height:15,animation:"spin .7s linear infinite",flexShrink:0}}><path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/></svg>,
  menu:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:14,height:14,flexShrink:0}}><path d="M3 3h18M3 9h18M3 15h18M3 21h18"/></svg>,
  expand: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{width:16,height:16,flexShrink:0}}><polyline points="6 9 12 15 18 9"/></svg>,
};

const TYPE_COLORS = {
  Restaurant:"#1a6eb5", Bakery:"#c2410c", Cafe:"#92400e",
  Canteen:"#065f46", "Fast Food":"#d97706", Other:"#6b7280",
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
    width:"100%", border:`1.5px solid ${T.border}`, borderRadius:9,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit",
    marginBottom:8, display:"block",
  };
  const labelStyle = {
    fontSize:11, fontWeight:600, color:T.muted, marginBottom:4,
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
            <img src={url} alt="menu" style={{ width:80, height:80, objectFit:"cover", borderRadius:8, border:`1px solid ${T.border}` }}/>
            <button onClick={() => removeImage(i)}
              style={{ position:"absolute", top:-6, right:-6, background:"#dc2626", color:"#fff",
                border:"none", borderRadius:"50%", width:20, height:20, cursor:"pointer",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:12 }}>×</button>
          </div>
        ))}
        <button onClick={() => fileRef.current.click()} disabled={uploading}
          style={{ width:80, height:80, border:`2px dashed ${T.border}`, borderRadius:8,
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
  const [editing,   setEditing]   = useState(null); // id
  const [form,      setForm]      = useState(emptyForm());
  const [expanded,  setExpanded]  = useState({});
  const [uploading, setUploading] = useState(false);
  const [uploadCount, setUploadCount] = useState(0);
  const fileRef = useRef();

  const [search,      setSearch]      = useState("");
  const [showSuggest, setShowSuggest] = useState(false);
  const [highlightId, setHighlightId] = useState(null);
  const [viewer,      setViewer]      = useState(null); // { images, index }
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
    // small delay so the mobile keyboard has closed before we scroll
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
    e.target.value = ""; // allows picking the same files again later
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

  const inputStyle = {
    width:"100%", border:`1.5px solid ${T.border}`, borderRadius:9,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit",
    marginBottom:8, display:"block",
  };
  const labelStyle = { fontSize:11, fontWeight:600, color:T.muted, marginBottom:4,
    letterSpacing:.5, textTransform:"uppercase", display:"block", marginTop:8 };

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:20, fontWeight:800, color:T.navy, margin:0, marginBottom:3, letterSpacing:-.3 }}>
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
            <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)",
              color:T.muted, display:"flex", pointerEvents:"none" }}>
              {IC.search}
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
              style={{ width:"100%", border:`1.5px solid ${T.border}`, borderRadius:10,
                padding:"10px 38px 10px 36px", fontSize:16, boxSizing:"border-box",
                background:T.inputBg, color:T.text, fontFamily:"inherit" }}/>
            {search && (
              <button
                onClick={() => { setSearch(""); setShowSuggest(false); if (inputRef.current) inputRef.current.focus(); }}
                aria-label="Clear search"
                style={{ position:"absolute", right:8, top:"50%", transform:"translateY(-50%)",
                  background:T.light, border:"none", borderRadius:"50%", width:22, height:22,
                  color:T.muted, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                {IC.close}
              </button>
            )}
          </div>

          {showSuggest && searching && (
            <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, right:0,
              background:T.surface, border:`1px solid ${T.border}`, borderRadius:12,
              boxShadow:"0 12px 32px rgba(0,0,0,.18)", overflow:"hidden",
              maxHeight:280, overflowY:"auto" }}>
              {suggestions.length === 0 ? (
                <div style={{ padding:"14px 16px", fontSize:13, color:T.muted }}>No places found</div>
              ) : suggestions.map(d => (
                <button key={d.id} onClick={() => jumpTo(d)}
                  style={{ width:"100%", display:"flex", alignItems:"center", justifyContent:"space-between",
                    gap:10, padding:"11px 16px", border:"none", background:"none",
                    borderBottom:`1px solid ${T.border}`, cursor:"pointer", textAlign:"left",
                    fontSize:14, color:T.text, fontFamily:"inherit" }}>
                  <span style={{ minWidth:0, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>
                    {renderName(d.name || "")}
                  </span>
                  <span style={{ background:TYPE_COLORS[d.type]||"#555", color:"#fff", fontSize:10,
                    fontWeight:700, padding:"2px 8px", borderRadius:4, textTransform:"uppercase",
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
          style={{ background:T.navy, color:"#fff", border:"none", borderRadius:9,
            padding:"9px 15px", fontSize:13, fontWeight:600, display:"inline-flex",
            alignItems:"center", gap:5, cursor:"pointer", marginBottom:16 }}>
          {IC.plus} Add Restaurant / Bakery
        </button>
      )}

      {/* Add form */}
      {showAdd && (
        <div style={{ background:T.surface2, border:`1.5px solid ${T.border}`,
          borderRadius:12, padding:16, marginBottom:16 }}>
          <div style={{ fontWeight:700, color:T.navy, marginBottom:4, fontSize:14 }}>New Place</div>
          <FormBody form={form} setForm={setForm} uploading={uploading} uploadCount={uploadCount} fileRef={fileRef} T={T} onImageUpload={handleImageUpload}/>
          <div style={{ display:"flex", gap:8, marginTop:4 }}>
            <button onClick={saveAdd} disabled={uploading}
              style={{ opacity: uploading ? .6 : 1, background:T.navy, color:"#fff", border:"none", borderRadius:8, padding:"8px 14px",
                fontSize:13, fontWeight:600, display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
              {IC.save} Save
            </button>
            <button onClick={() => setShowAdd(false)}
              style={{ background:T.light, color:T.text, border:"none", borderRadius:8, padding:"8px 14px",
                fontSize:13, fontWeight:600, cursor:"pointer" }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Cards */}
      {dining.length === 0 && !showAdd && (
        <div style={{ textAlign:"center", padding:"40px 20px", color:T.muted, fontSize:14 }}>
          No places added yet.{isAdmin ? " Click 'Add' to get started." : ""}
        </div>
      )}

      {dining.map((d, i) => {
        const isExpanded = expanded[d.id];
        const isEditingThis = editing === d.id;

        return (
          <div key={d.id} data-dining-id={d.id} {...(isAdmin && !searching ? dragProps(i) : {})}
            style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:14,
              marginBottom:12, overflow:"hidden", transition:"box-shadow .35s ease",
              ...( isAdmin && !searching ? reorderStyle(i) : {} ),
              ...( highlightId === d.id ? { boxShadow:`0 0 0 3px ${T.navy}, 0 8px 24px rgba(0,48,135,.25)` } : {} ) }}>

            {isEditingThis ? (
              <div style={{ padding:16 }}>
                <div style={{ fontWeight:700, color:T.navy, marginBottom:8, fontSize:14 }}>Edit Place</div>
                <FormBody form={form} setForm={setForm} uploading={uploading} uploadCount={uploadCount} fileRef={fileRef} T={T} onImageUpload={handleImageUpload}/>
                <div style={{ display:"flex", gap:8, marginTop:4 }}>
                  <button onClick={saveEdit} disabled={uploading}
                    style={{ opacity: uploading ? .6 : 1, background:T.navy, color:"#fff", border:"none", borderRadius:8, padding:"8px 14px",
                      fontSize:13, fontWeight:600, display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                    {IC.save} Save
                  </button>
                  <button onClick={() => setEditing(null)}
                    style={{ background:T.light, color:T.text, border:"none", borderRadius:8, padding:"8px 14px",
                      fontSize:13, fontWeight:600, cursor:"pointer" }}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Card header */}
                <div style={{ padding:"14px 16px", display:"flex", alignItems:"flex-start", gap:10 }}>
                  {isAdmin && <div style={{ paddingTop:2, flexShrink:0, opacity: searching ? .35 : 1 }}>{IC.drag}</div>}
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:4 }}>
                      <span style={{ fontWeight:700, fontSize:15, color:T.text }}>{d.name}</span>
                      <span style={{ background:TYPE_COLORS[d.type]||"#555", color:"#fff",
                        fontSize:10, fontWeight:700, padding:"2px 8px", borderRadius:4,
                        textTransform:"uppercase", letterSpacing:.6 }}>{d.type}</span>
                      {d.delivery && (
                        <span style={{ background:"#dcfce7", color:"#166534", fontSize:10,
                          fontWeight:700, padding:"2px 8px", borderRadius:4, letterSpacing:.5 }}>
                          🚚 Delivery
                        </span>
                      )}
                    </div>
                    {d.description && (
                      <div style={{ fontSize:13, color:T.muted, lineHeight:1.5, marginBottom:6 }}>{d.description}</div>
                    )}
                    <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
                      {d.phone && (
                        <a href={`tel:${d.phone}`}
                          style={{ display:"flex", alignItems:"center", gap:5, fontSize:13,
                            color:T.navy, fontWeight:600, textDecoration:"none" }}>
                          {IC.phone} {d.phone}
                        </a>
                      )}
                      {d.mapLink && (
                        <a href={d.mapLink} target="_blank" rel="noopener noreferrer"
                          style={{ display:"flex", alignItems:"center", gap:5, fontSize:13,
                            color:"#059669", fontWeight:600, textDecoration:"none" }}>
                          {IC.map} View on Map
                        </a>
                      )}
                    </div>
                  </div>
                  <div style={{ display:"flex", gap:4, flexShrink:0, alignItems:"center" }}>
                    {(d.menuImages||[]).length > 0 && (
                      <button onClick={() => toggleExpand(d.id)}
                        style={{ background:T.light, border:"none", borderRadius:7, padding:"6px 10px",
                          fontSize:11, fontWeight:700, color:T.navy, cursor:"pointer",
                          display:"flex", alignItems:"center", gap:4 }}>
                        {IC.menu} Menu {isExpanded ? "▲" : "▼"}
                      </button>
                    )}
                    {isAdmin && (<>
                      <button onClick={() => startEdit(d)}
                        style={{ background:"none", border:"none", color:T.navy,
                          cursor:"pointer", padding:"4px 6px", display:"flex" }}>{IC.edit}</button>
                      <button onClick={() => del(d.id)}
                        style={{ background:"none", border:"none", color:"#dc2626",
                          cursor:"pointer", padding:"4px 6px", display:"flex" }}>{IC.del}</button>
                    </>)}
                  </div>
                </div>

                {/* Menu images */}
                {isExpanded && (d.menuImages||[]).length > 0 && (
                  <div style={{ borderTop:`1px solid ${T.border}`, padding:"12px 16px",
                    background:T.surface2 }}>
                    <div style={{ fontSize:11, fontWeight:700, color:T.muted,
                      textTransform:"uppercase", letterSpacing:.8, marginBottom:10 }}>📋 Menu</div>
                    <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
                      {d.menuImages.map((url, i) => (
                        <button key={i} onClick={() => setViewer({ images: d.menuImages, index: i })}
                          aria-label={`Open menu page ${i+1}`}
                          style={{ background:"none", border:"none", padding:0, cursor:"pointer", display:"block" }}>
                          <img src={url} alt={`Menu ${i+1}`}
                            style={{ height:isMobile?140:200, width:"auto", maxWidth:"100%",
                              objectFit:"contain", borderRadius:10,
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

      {viewer && (
        <ImageViewer images={viewer.images} startIndex={viewer.index} onClose={() => setViewer(null)}/>
      )}
    </div>
  );
}
