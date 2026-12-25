import { useState } from "react";
import { useDragReorder } from "../useDrag.js";
import { DEFAULT_CONTACTS } from "../defaultData.js";
import { Icon } from "./Icons.jsx";
import GlassTabs from "./GlassTabs.jsx";

const SUBSECTIONS = [
  { key:"official",  label:"Official Contacts", icon:"building" },
  { key:"autoTaxi",  label:"Auto / Taxi",        icon:"car" },
  { key:"helpline",  label:"Helplines",          icon:"lifebuoy" },
  { key:"other",     label:"Other Services",     icon:"wrench" },
];

function ContactList({ items, onReorder, onUpdate, onDelete, isAdmin, T, showTypeToggle=false }) {
  const [editing, setEditing] = useState(null);
  const [form,    setForm]    = useState({});
  const fv = k => e => setForm(p => ({ ...p, [k]: e.target.value }));
  const { dragProps, reorderStyle } = useDragReorder(items, onReorder);

  const inputS = { width:"100%", border:`1px solid ${T.border}`, borderRadius:11,
    padding:"8px 11px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit", marginBottom:6 };

  const save = () => { onUpdate(editing, form); setEditing(null); };

  return (
    <div className="lg-stagger" style={{ display:"flex", flexDirection:"column", gap:10 }}>
      {items.map((c, i) => (
        <div key={c.id} {...(isAdmin ? dragProps(i) : {})}
          className="lg-card"
          style={{ padding:"13px 15px", display:"flex", alignItems:"center", gap:12,
            ...(isAdmin ? reorderStyle(i) : {}) }}>

          {isAdmin && <div style={{flexShrink:0}}><Icon name="drag" size={16}/></div>}

          {editing === c.id ? (
            <div style={{ flex:1 }}>
              <input style={inputS} placeholder="Name" value={form.name||""} onChange={fv("name")}/>
              <input style={inputS} placeholder="Phone number" value={form.number||""} onChange={fv("number")} type="tel"/>
              <input style={inputS} placeholder="Note (e.g. 24x7, Ext 200)" value={form.note||""} onChange={fv("note")}/>
              {showTypeToggle && (
                <div style={{ display:"flex", gap:8, margin:"6px 0" }}>
                  {["auto","taxi"].map(t => (
                    <button key={t} onClick={() => setForm(p => ({...p, type:t}))}
                      className={form.type===t ? "lg-chip-active" : "lg-glass-btn"}
                      style={{ flex:1, padding:"8px", borderRadius:11,
                        cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                        fontWeight:700, fontSize:12, color:form.type===t?"#fff":T.muted }}>
                      <Icon name={t==="auto"?"auto":"car"} size={16}/>
                      {t.charAt(0).toUpperCase()+t.slice(1)}
                    </button>
                  ))}
                </div>
              )}
              <div style={{ display:"flex", gap:6, marginTop:6 }}>
                <button onClick={save} className="lg-chip-active"
                  style={{ borderRadius:10, padding:"7px 13px",
                    fontSize:12, fontWeight:700, display:"inline-flex", alignItems:"center", gap:4, cursor:"pointer" }}>
                  <Icon name="save" size={13}/> Save
                </button>
                <button onClick={() => setEditing(null)} className="lg-glass-btn"
                  style={{ borderRadius:10, padding:"7px 13px",
                    fontSize:12, fontWeight:600, cursor:"pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <>
              {showTypeToggle && (
                <div style={{
                  flexShrink:0, width:42, height:42, borderRadius:13,
                  background: c.type==="taxi" ? T.badgeAmberBg : T.badgeAccentBg,
                  border:`1px solid ${c.type==="taxi" ? T.badgeAmberBd : T.badgeAccentBd}`,
                  color: c.type==="taxi" ? T.badgeAmberTx : T.navy,
                  display:"flex", alignItems:"center", justifyContent:"center",
                }}>
                  <Icon name={c.type==="taxi" ? "car" : "auto"} size={20}/>
                </div>
              )}

              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:700, fontSize:14.5, color:T.text, marginBottom:2 }}>{c.name}</div>
                <a href={`tel:${c.number}`}
                  style={{ fontSize:15, fontWeight:800, color:T.navy, display:"block", marginBottom:2, fontVariantNumeric:"tabular-nums" }}>
                  {c.number}
                </a>
                {c.note && <div style={{ fontSize:11.5, color:T.muted }}>{c.note}</div>}
              </div>

              {isAdmin && (
                <div style={{ display:"flex", gap:4, flexShrink:0 }}>
                  <button onClick={() => { setEditing(c.id); setForm({...c}); }}
                    style={{ background:"none", border:"none", color:T.navy, cursor:"pointer", padding:"4px 5px", display:"flex" }}><Icon name="edit" size={14}/></button>
                  <button onClick={() => onDelete(c.id)}
                    style={{ background:"none", border:"none", color:"#ff453a", cursor:"pointer", padding:"4px 5px", display:"flex" }}><Icon name="del" size={14}/></button>
                </div>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function AddForm({ onSave, onCancel, T, showTypeToggle=false }) {
  const [form, setForm] = useState({ name:"", number:"", note:"", type:"auto" });
  const fv = k => e => setForm(p => ({...p, [k]: e.target.value}));
  const inputS = { width:"100%", border:`1px solid ${T.border}`, borderRadius:11,
    padding:"8px 11px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit", marginBottom:6 };
  return (
    <div className="lg-panel" style={{ padding:16, marginBottom:12 }}>
      <input style={inputS} placeholder="Name / Department" value={form.name} onChange={fv("name")}/>
      <input style={inputS} placeholder="Phone number" value={form.number} onChange={fv("number")} type="tel"/>
      <input style={inputS} placeholder="Note (e.g. 24x7)" value={form.note} onChange={fv("note")}/>
      {showTypeToggle && (
        <div style={{ display:"flex", gap:8, margin:"6px 0" }}>
          {["auto","taxi"].map(t => (
            <button key={t} onClick={() => setForm(p => ({...p, type:t}))}
              className={form.type===t ? "lg-chip-active" : "lg-glass-btn"}
              style={{ flex:1, padding:"8px", borderRadius:11,
                cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                fontWeight:700, fontSize:12, color:form.type===t?"#fff":T.muted }}>
              <Icon name={t==="auto"?"auto":"car"} size={16}/>
              {t.charAt(0).toUpperCase()+t.slice(1)}
            </button>
          ))}
        </div>
      )}
      <div style={{ display:"flex", gap:6, marginTop:6 }}>
        <button onClick={() => onSave({...form, id:"c_"+Date.now()})} className="lg-chip-active"
          style={{ borderRadius:10, padding:"7px 13px",
            fontSize:12, fontWeight:700, display:"inline-flex", alignItems:"center", gap:4, cursor:"pointer" }}>
          <Icon name="save" size={13}/> Save
        </button>
        <button onClick={onCancel} className="lg-glass-btn"
          style={{ borderRadius:10, padding:"7px 13px",
            fontSize:12, fontWeight:600, cursor:"pointer" }}>
          Cancel
        </button>
      </div>
    </div>
  );
}

export default function ContactsSection({ data, setData, isAdmin, T, isMobile }) {
  const [activeTab, setActiveTab] = useState("official");
  const [adding,    setAdding]    = useState(false);

  const contacts = data.contacts_v2 || DEFAULT_CONTACTS;

  const updateContacts = (newContacts) => setData({ ...data, contacts_v2: newContacts });

  const handleReorder = (key, reordered) =>
    updateContacts({ ...contacts, [key]: reordered });

  const handleUpdate = (key, id, form) =>
    updateContacts({ ...contacts, [key]: contacts[key].map(c => c.id===id ? {...c,...form} : c) });

  const handleDelete = (key, id) =>
    updateContacts({ ...contacts, [key]: contacts[key].filter(c => c.id!==id) });

  const handleAdd = (key, item) => {
    updateContacts({ ...contacts, [key]: [...contacts[key], item] });
    setAdding(false);
  };

  const active = SUBSECTIONS.find(s => s.key === activeTab);

  return (
    <div>
      <div style={{ marginBottom:20 }}>
        <h2 style={{ fontSize:24, fontWeight:800, color:T.text, margin:0, marginBottom:4, letterSpacing:"-0.03em" }}>
          Contacts
        </h2>
        <p style={{ fontSize:13, color:T.muted, margin:0 }}>
          Important numbers — tap to call on mobile
          {isAdmin && <span style={{ marginLeft:8, fontSize:11 }}>· Drag to reorder</span>}
        </p>
      </div>

      <GlassTabs
        variant="chips"
        radius={999}
        activeId={activeTab}
        onChange={(k) => { setActiveTab(k); setAdding(false); }}
        T={T}
        containerStyle={{ gap: 7, marginBottom: 18 }}
        btnStyle={() => ({
          padding: "7px 15px", fontSize: 12, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
        })}
        items={SUBSECTIONS.map(s => ({
          id: s.key,
          content: <><Icon name={s.icon} size={14}/><span>{s.label}</span></>,
        }))}
      />

      {isAdmin && !adding && (
        <button onClick={() => setAdding(true)} className="lg-chip-active"
          style={{ borderRadius:12, padding:"9px 16px", fontSize:13, fontWeight:700, display:"inline-flex",
            alignItems:"center", gap:6, cursor:"pointer", marginBottom:14 }}>
          <Icon name="plus" size={14}/> Add to {active?.label}
        </button>
      )}

      {adding && (
        <AddForm
          T={T}
          showTypeToggle={activeTab==="autoTaxi"}
          onSave={item => handleAdd(activeTab, item)}
          onCancel={() => setAdding(false)}
        />
      )}

      {activeTab==="helpline" && (
        <div className="lg-panel" style={{
          background: T.badgeRedBg,
          border: `1px solid ${T.badgeRedBd}`,
          padding:"10px 15px", fontSize:12.5, color: T.badgeRedTx, marginBottom:14,
          display:"flex", alignItems:"center", gap:9, lineHeight:1.5 }}>
          <Icon name="lifebuoy" size={16}/>
          <span>In an emergency always call <strong>112</strong> (All-in-one emergency number)</span>
        </div>
      )}

      <ContactList
        key={activeTab}
        items={contacts[activeTab] || []}
        onReorder={reordered => handleReorder(activeTab, reordered)}
        onUpdate={(id, form) => handleUpdate(activeTab, id, form)}
        onDelete={id => handleDelete(activeTab, id)}
        isAdmin={isAdmin}
        T={T}
        showTypeToggle={activeTab==="autoTaxi"}
      />
    </div>
  );
}
