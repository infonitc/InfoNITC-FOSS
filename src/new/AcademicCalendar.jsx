import { useState, useEffect } from "react";
import { Icon } from "./Icons.jsx";

const TYPE_CONFIG = {
  instructional: { color:"var(--lg-accent)", darkColor:"var(--lg-accent)", bg:"var(--lg-accent-soft)", darkBg:"var(--lg-accent-soft)", label:"Instructional Day", short:"Class" },
  holiday:       { color:"#dc2626", darkColor:"#ff6961", bg:"rgba(255,69,58,0.14)",   darkBg:"rgba(255,69,58,0.22)",   label:"Holiday",             short:"Holiday"   },
  midsem:        { color:"#7c3aed", darkColor:"#bf5af2", bg:"rgba(191,90,242,0.14)",  darkBg:"rgba(191,90,242,0.22)",  label:"Mid Semester Exam",   short:"Mid Sem"   },
  endsem:        { color:"#b45309", darkColor:"#ffd60a", bg:"rgba(255,159,10,0.15)",  darkBg:"rgba(255,159,10,0.20)",  label:"End Semester Exam",   short:"End Sem"   },
  event:         { color:"#15803d", darkColor:"#30d158", bg:"rgba(48,209,88,0.13)",   darkBg:"rgba(48,209,88,0.20)",   label:"Event",               short:"Event"     },
  important:     { color:"#c026d3", darkColor:"#ff69b4", bg:"rgba(255,105,180,0.14)", darkBg:"rgba(255,105,180,0.22)", label:"Important Date",      short:"Important" },
  weekend:       { color:"#8e8e93", darkColor:"#8e8e93", bg:"transparent",            darkBg:"transparent",            label:"Weekend",             short:""          },
};

const MONTHS = [
  { label:"Jul 2026", year:2026, month:6  },
  { label:"Aug 2026", year:2026, month:7  },
  { label:"Sep 2026", year:2026, month:8  },
  { label:"Oct 2026", year:2026, month:9  },
  { label:"Nov 2026", year:2026, month:10 },
  { label:"Dec 2026", year:2026, month:11 },
];

const DOW = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

function getDaysInMonth(y,m){ return new Date(y,m+1,0).getDate(); }
function getFirstDay(y,m)   { return new Date(y,m,1).getDay(); }
function toStr(y,m,d)       { return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }

const PRIORITY = ["endsem","midsem","holiday","event","important","instructional"];

export default function AcademicCalendar({ data, setData, isAdmin, T, isMobile }) {
  const calData = data.academicCalendar || null;
  const hiddenKeyDates = new Set(data.hiddenKeyDates || []);
  const keyDates = (calData?.days||[])
    .filter(e => e.type!=="instructional")
    .filter(e => !hiddenKeyDates.has(`${e.date}||${e.type}||${e.label}`))
    .sort((a,b)=>a.date.localeCompare(b.date))
    .reduce((acc,e)=>{
      const k=`${e.date}||${e.type}||${e.label}`;
      if(!acc.seen.has(k)){acc.seen.add(k);acc.list.push(e);}
      return acc;
    },{seen:new Set(),list:[]}).list;

  const deleteKeyDate = (date, type, label) => {
    const key     = `${date}||${type}||${label}`;
    const updated = [...(data.hiddenKeyDates||[]), key];
    setData({...data, hiddenKeyDates: updated});
  };
  const today   = new Date().toISOString().slice(0,10);

  const defaultMonthIdx = () => {
    const now = new Date();
    for (let i = 0; i < MONTHS.length; i++) {
      const { year, month } = MONTHS[i];
      if (now.getFullYear() === year && now.getMonth() === month) return i;
    }
    return 0;
  };

  const [editIdx,  setEditIdx]  = useState(null);
  const [editForm, setEditForm] = useState({ date:"", type:"instructional", label:"" });
  const [selMonth,    setSelMonth]    = useState(defaultMonthIdx);
  const [tooltip,     setTooltip]     = useState(null);
  const [showKeyDates,setShowKeyDates]= useState(false);
  const [showLegend,  setShowLegend]  = useState(false);
  const [showAdd,     setShowAdd]     = useState(false);
  const [addForm,     setAddForm]     = useState({ date:"", type:"instructional", label:"" });

  const { year, month } = MONTHS[selMonth];

  useEffect(() => {
    const todayMonth = new Date(today+"T00:00:00").getMonth();
    if (todayMonth === month) {
      const todayDay = new Date(today+"T00:00:00").getDate();
      const entries  = (calData?.days||[]).filter(e=>e.date===today);
      setTooltip({ date:today, entries, day:todayDay });
    } else {
      setTooltip(null);
    }
  }, [selMonth, calData]);

  const dayMap = {};
  (calData?.days||[]).forEach(e => {
    if (!dayMap[e.date]) dayMap[e.date] = [];
    if (!dayMap[e.date].find(x=>x.type===e.type && x.label===e.label))
      dayMap[e.date].push(e);
  });

  const getPrimary = (dateStr) => {
    const entries = dayMap[dateStr]||[];
    for (const p of PRIORITY) { if (entries.find(e=>e.type===p)) return p; }
    return null;
  };

  const daysInMonth = getDaysInMonth(year, month);
  const firstDay    = getFirstDay(year, month);
  const cells       = [];
  for (let i=0;i<firstDay;i++) cells.push(null);
  for (let d=1;d<=daysInMonth;d++) cells.push(d);
  while (cells.length%7!==0) cells.push(null);

  const saveEntry = () => {
    if (!addForm.date||!addForm.type) return;
    const updated = [...(calData?.days||[]), { date:addForm.date, type:addForm.type, label:addForm.label }];
    setData({...data, academicCalendar:{...(calData||{}), days:updated}});
    setShowAdd(false);
    setAddForm({date:"",type:"instructional",label:""});
  };

  const saveEdit = () => {
    const target = sortedKeyDates[editIdx];
    if (!target) return;
    const updated = (calData?.days||[]).map(e =>
      e.date===target.date && e.type===target.type && e.label===target.label
        ? { ...editForm } : e
    );
    setData({...data, academicCalendar:{...(calData||{}), days:updated}});
    setEditIdx(null);
  };

  const deleteEntry = (date, type, label) => {
    const updated = (calData?.days||[]).filter(e=>!(e.date===date&&e.type===type&&e.label===label));
    setData({...data, academicCalendar:{...(calData||{}), days:updated}});
    setTooltip(prev => prev ? {...prev, entries: prev.entries.filter(e=>!(e.type===type&&e.label===label))} : null);
  };

  const inputS = {
    width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit", marginBottom:8, display:"block",
  };
  const labelS = { fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
    textTransform:"uppercase", letterSpacing:.5, display:"block" };

  const sortedKeyDates = [...keyDates].sort((a,b) => a.date.localeCompare(b.date));
  const isDark = !!T.isDark;

  return (
    <div>
      <div style={{marginBottom:16}}>
        <h2 style={{fontSize:24,fontWeight:800,color:T.text,margin:0,marginBottom:4,letterSpacing:"-0.03em"}}>
          Academic Calendar
        </h2>
        <p style={{fontSize:13,color:T.muted,margin:0}}>
          {calData?.semester||"Monsoon 2026-27"} — tap any date for details
        </p>
      </div>

      <div style={{display:"flex",gap:8,marginBottom:14,flexWrap:"wrap",alignItems:"center"}}>
        <select value={selMonth} onChange={e=>setSelMonth(Number(e.target.value))}
          style={{border:`1px solid ${T.border}`,borderRadius:999,padding:"8px 14px",
            fontSize:13.5,background:T.inputBg,color:T.text,fontFamily:"inherit",fontWeight:700,cursor:"pointer",
            backdropFilter:"blur(14px)",WebkitBackdropFilter:"blur(14px)"}}>
          {MONTHS.map((m,i)=><option key={i} value={i}>{m.label}</option>)}
        </select>
        <button onClick={()=>setShowLegend(s=>!s)} className="lg-glass-btn"
          style={{borderRadius:999,padding:"8px 14px",fontSize:12,fontWeight:700,color:T.text,cursor:"pointer"}}>
          {showLegend?"Hide":"Show"} Legend
        </button>
        {isAdmin && (
          <button onClick={()=>setShowAdd(s=>!s)} className="lg-chip-active"
            style={{borderRadius:999,padding:"8px 15px",fontSize:13,fontWeight:700,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:5}}>
            <Icon name="plus" size={14}/> Add Date
          </button>
        )}
      </div>

      {showLegend && (
        <div className="lg-expand-in" style={{display:"flex",gap:7,flexWrap:"wrap",marginBottom:14}}>
          {Object.entries(TYPE_CONFIG).filter(([k])=>k!=="weekend").map(([type,cfg])=>(
            <div key={type} className="lg-panel" style={{display:"flex",alignItems:"center",gap:6,
              borderRadius:999,padding:"5px 11px"}}>
              <div style={{width:10,height:10,borderRadius:3,background:isDark?cfg.darkColor:cfg.color,flexShrink:0}}/>
              <span style={{fontSize:11,fontWeight:600,color:T.text}}>{cfg.label}</span>
            </div>
          ))}
          <div className="lg-panel" style={{display:"flex",alignItems:"center",gap:6,
            borderRadius:999,padding:"5px 11px"}}>
            <div style={{width:10,height:10,borderRadius:3,background:"#ff453a",flexShrink:0}}/>
            <span style={{fontSize:11,fontWeight:600,color:T.text}}>Weekend</span>
          </div>
        </div>
      )}

      {showAdd && isAdmin && (
        <div className="lg-panel lg-expand-in" style={{padding:18,marginBottom:16}}>
          <div style={{fontWeight:800,color:T.navy,marginBottom:12,fontSize:14}}>Add Calendar Date</div>
          <label style={labelS}>Date</label>
          <input type="date" value={addForm.date} onChange={e=>setAddForm(p=>({...p,date:e.target.value}))} style={inputS}/>
          <label style={labelS}>Type</label>
          <select value={addForm.type} onChange={e=>setAddForm(p=>({...p,type:e.target.value}))} style={inputS}>
            {Object.entries(TYPE_CONFIG).filter(([k])=>k!=="weekend").map(([k,v])=>(
              <option key={k} value={k}>{v.label}</option>
            ))}
          </select>
          <label style={labelS}>Label (optional)</label>
          <input value={addForm.label} onChange={e=>setAddForm(p=>({...p,label:e.target.value}))}
            placeholder="e.g. Independence Day" style={inputS}/>
          <div style={{display:"flex",gap:8,marginTop:4}}>
            <button onClick={saveEntry} className="lg-chip-active"
              style={{borderRadius:11,padding:"8px 15px",fontSize:13,fontWeight:700,cursor:"pointer"}}>Save</button>
            <button onClick={()=>setShowAdd(false)} className="lg-glass-btn"
              style={{borderRadius:11,padding:"8px 15px",fontSize:13,fontWeight:600,cursor:"pointer"}}>Cancel</button>
          </div>
        </div>
      )}

      <div className="lg-card" style={{overflow:"hidden"}}>
        <div style={{background:"var(--lg-accent-grad)",padding:"13px 16px",textAlign:"center",
          borderBottom:"1px solid rgba(255,255,255,0.2)"}}>
          <div style={{fontSize:16,fontWeight:800,color:"#fff",letterSpacing:"-0.01em"}}>{MONTHS[selMonth].label}</div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)",
          background:T.surface2,borderBottom:`1px solid ${T.border}`}}>
          {DOW.map(d=>(
            <div key={d} style={{padding:"9px 0",textAlign:"center",
              fontSize:11,fontWeight:700,
              color: d==="Sun"||d==="Sat" ? "#ff453a" : T.muted,
              textTransform:"uppercase",letterSpacing:.8}}>
              {d}
            </div>
          ))}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(7,1fr)"}}>
          {cells.map((day,idx)=>{
            if (!day) return (
              <div key={idx} style={{minHeight:isMobile?46:62,
                borderRight:`1px solid ${T.border}`,borderBottom:`1px solid ${T.border}`,
                background:T.surface2,opacity:.26}}/>
            );

            const dateStr    = toStr(year,month,day);
            const isWeekend  = idx%7===0 || idx%7===6;
            const isToday    = dateStr===today;
            const isSel      = tooltip?.date===dateStr;
            const primaryType= getPrimary(dateStr);
            const entries    = dayMap[dateStr]||[];
            const cfg        = primaryType ? TYPE_CONFIG[primaryType] : null;
            const isHoliday  = isWeekend || primaryType==="holiday";

            let bgColor = isToday
              ? "var(--lg-accent-grad)"
              : cfg
                ? (isDark ? cfg.darkBg : cfg.bg)
                : isWeekend
                  ? (isDark ? "rgba(255,69,58,0.12)" : "rgba(255,59,48,0.08)")
                  : "transparent";

            let textColor = isToday
              ? "#fff"
              : isHoliday && !cfg
                ? (isDark ? "#ff6961" : "#dc2626")
                : cfg
                  ? (isDark ? cfg.darkColor : cfg.color)
                  : T.text;

            let borderStyle = "none";
            if (isToday) {
              borderStyle = "2px solid rgba(255,255,255,0.65)";
            } else if (isSel) {
              borderStyle = `2px solid ${T.navy}`;
            }

            return (
              <div key={idx}
                onClick={()=>{
                  if (isSel && !isToday) { setTooltip(null); return; }
                  setTooltip({date:dateStr, entries, day});
                }}
                style={{
                  minHeight: isMobile?46:62,
                  borderRight:`1px solid ${T.border}`,
                  borderBottom:`1px solid ${T.border}`,
                  background: bgColor,
                  cursor:"pointer",
                  position:"relative",
                  transition:"filter .15s ease",
                  display:"flex",flexDirection:"column",
                  alignItems:"center",justifyContent:"flex-start",
                  padding:"6px 2px 3px",
                  outline: borderStyle,
                  outlineOffset:"-2px",
                  boxSizing:"border-box",
                  fontVariantNumeric:"tabular-nums",
                }}
                onMouseEnter={e=>{if(!isMobile)e.currentTarget.style.filter="brightness(1.12)";}}
                onMouseLeave={e=>{e.currentTarget.style.filter="none";}}
              >
                <div style={{
                  fontSize:isMobile?12.5:13.5,
                  fontWeight: isToday||entries.length>0 ? 800 : 500,
                  color: textColor,
                  lineHeight:1,
                }}>
                  {day}
                </div>

                {entries.length>0 && !isToday && (
                  <div style={{display:"flex",gap:2,marginTop:4,flexWrap:"wrap",justifyContent:"center"}}>
                    {[...new Set(entries.map(e=>e.type))].slice(0,3).map((t,i)=>(
                      <div key={i} style={{width:5,height:5,borderRadius:"50%",
                        background:isDark?(TYPE_CONFIG[t]?.darkColor||"#8e8e93"):(TYPE_CONFIG[t]?.color||"#636366"),flexShrink:0}}/>
                    ))}
                  </div>
                )}

                {!isMobile && cfg && !isToday && (
                  <div style={{fontSize:9,fontWeight:700,color:textColor,
                    marginTop:2,textAlign:"center",lineHeight:1.2,
                    maxWidth:"100%",overflow:"hidden",opacity:.9}}>
                    {isWeekend && !cfg ? "Off" : cfg.short}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {tooltip && (
        <div className="lg-card lg-expand-in" style={{marginTop:12,padding:"15px 17px"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{fontWeight:800,fontSize:15,color:T.text}}>
              {new Date(tooltip.date+"T00:00:00").toLocaleDateString("en-IN",
                {weekday:"long",day:"numeric",month:"long",year:"numeric"})}
              {tooltip.date===today && (
                <span style={{marginLeft:8,fontSize:11,background:"var(--lg-accent-grad)",color:"#fff",
                  borderRadius:999,padding:"2px 8px",fontWeight:700}}>Today</span>
              )}
            </div>
            <button onClick={()=>setTooltip(null)} className="lg-glass-btn" aria-label="Close"
              style={{borderRadius:"50%",width:26,height:26,color:T.muted,cursor:"pointer",
                display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Icon name="close" size={13}/>
            </button>
          </div>

          {(new Date(tooltip.date+"T00:00:00").getDay()===0 ||
            new Date(tooltip.date+"T00:00:00").getDay()===6) && (
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:8}}>
              <div style={{width:10,height:10,borderRadius:3,background:"#ff453a",flexShrink:0}}/>
              <span style={{fontSize:13,color:T.badgeRedTx,fontWeight:600}}>Weekend — No Classes</span>
            </div>
          )}

          {tooltip.entries.length===0 && !(new Date(tooltip.date+"T00:00:00").getDay()===0||new Date(tooltip.date+"T00:00:00").getDay()===6) ? (
            <div style={{fontSize:13,color:T.muted}}>Regular instructional day — no special events.</div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {tooltip.entries.map((e,i)=>{
                const cfg=TYPE_CONFIG[e.type]||{};
                const accent = isDark ? (cfg.darkColor||cfg.color) : cfg.color;
                return (
                  <div key={i} style={{display:"flex",alignItems:"center",
                    justifyContent:"space-between",gap:10,
                    background:T.surface2,border:`1px solid ${T.border}`,borderRadius:12,padding:"9px 12px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:8,flex:1,minWidth:0}}>
                      <div style={{width:10,height:10,borderRadius:3,
                        background:accent,flexShrink:0}}/>
                      <div style={{minWidth:0}}>
                        <span style={{fontSize:10,fontWeight:700,color:accent,
                          textTransform:"uppercase",letterSpacing:.5,display:"block"}}>
                          {cfg.label}
                        </span>
                        {e.label && (
                          <span style={{fontSize:13,color:T.text,lineHeight:1.4}}>{e.label}</span>
                        )}
                      </div>
                    </div>
                    {isAdmin && (
                      <button onClick={()=>deleteEntry(e.date,e.type,e.label)}
                        style={{background:"none",border:"none",color:"#ff453a",
                          cursor:"pointer",padding:"3px 5px",flexShrink:0,display:"flex"}}>
                        <Icon name="close" size={14}/>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div className="lg-card" style={{marginTop:16,overflow:"hidden"}}>
        <div
          role="button"
          tabIndex={0}
          onClick={()=>setShowKeyDates(s=>!s)}
          onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setShowKeyDates(s=>!s); } }}
          style={{width:"100%",background:T.surface2,
            padding:"13px 17px",display:"flex",justifyContent:"space-between",
            alignItems:"center",cursor:"pointer",color:T.text,gap:8}}>
          <span style={{fontWeight:700,fontSize:14,color:T.text,display:"flex",alignItems:"center",gap:7}}>
            <Icon name="pin" size={14} style={{color:T.navy}}/>
            <span>Key Dates — {calData?.semester||"Monsoon 2026-27"}</span>
          </span>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            {isAdmin && (data.hiddenKeyDates||[]).length > 0 && (
              <button
                onClick={(ev)=>{ ev.stopPropagation(); setData({...data, hiddenKeyDates:[]}); }}
                className="lg-glass-btn"
                style={{color:T.muted,borderRadius:999,padding:"3px 10px",fontSize:11,fontWeight:600,cursor:"pointer"}}>
                Restore hidden ({(data.hiddenKeyDates||[]).length})
              </button>
            )}
            <span style={{color:T.muted,display:"flex",transform:showKeyDates?"rotate(180deg)":"none",
              transition:"transform .28s var(--spring)"}}><Icon name="chevDown" size={16}/></span>
          </div>
        </div>

        {showKeyDates && (
          <div className="lg-expand-in" style={{padding:"12px 14px",display:"flex",flexDirection:"column",gap:8}}>
            {keyDates.length===0 ? (
              <div style={{fontSize:13,color:T.muted,textAlign:"center",padding:"20px 0"}}>
                No key dates added yet.
              </div>
            ) : sortedKeyDates.map((e,i)=>{
              const cfg   = TYPE_CONFIG[e.type]||{};
              const accent = isDark ? (cfg.darkColor||cfg.color) : cfg.color;
              const isPast= e.date<today;

              if (editIdx===i) return (
                <div key={i} className="lg-panel" style={{padding:14,marginBottom:4}}>
                  <input type="date" value={editForm.date}
                    onChange={ev=>setEditForm(p=>({...p,date:ev.target.value}))}
                    style={inputS}/>
                  <select value={editForm.type}
                    onChange={ev=>setEditForm(p=>({...p,type:ev.target.value}))}
                    style={inputS}>
                    {Object.entries(TYPE_CONFIG).filter(([k])=>k!=="weekend").map(([k,v])=>(
                      <option key={k} value={k}>{v.label}</option>
                    ))}
                  </select>
                  <input value={editForm.label}
                    onChange={ev=>setEditForm(p=>({...p,label:ev.target.value}))}
                    placeholder="Label" style={inputS}/>
                  <div style={{display:"flex",gap:8,marginTop:4}}>
                    <button onClick={saveEdit} className="lg-chip-active"
                      style={{borderRadius:10,padding:"7px 14px",fontSize:13,fontWeight:700,cursor:"pointer"}}>
                      Save
                    </button>
                    <button onClick={()=>setEditIdx(null)} className="lg-glass-btn"
                      style={{borderRadius:10,padding:"7px 14px",fontSize:13,fontWeight:600,cursor:"pointer"}}>
                      Cancel
                    </button>
                  </div>
                </div>
              );

              return (
                <div key={i} style={{background:T.surface2,border:`1px solid ${T.border}`,
                  borderRadius:12,padding:"10px 13px",
                  display:"flex",alignItems:"center",gap:10,
                  opacity:isPast?.55:1,flexWrap:isMobile?"wrap":"nowrap"}}>
                  <div style={{width:10,height:10,borderRadius:3,
                    background:accent,flexShrink:0}}/>
                  <span style={{width:isMobile?80:110,fontSize:12,fontWeight:700,
                    color:T.navy,flexShrink:0,fontVariantNumeric:"tabular-nums"}}>
                    {new Date(e.date+"T00:00:00").toLocaleDateString("en-IN",
                      {day:"numeric",month:"short",year:isMobile?"2-digit":"numeric"})}
                  </span>
                  <span style={{flex:1,fontSize:13,color:T.text,minWidth:0}}>{e.label}</span>
                  <span style={{background:isDark?cfg.darkBg:cfg.bg,color:accent,
                    fontSize:10,fontWeight:700,padding:"2px 9px",
                    borderRadius:999,textTransform:"uppercase",
                    letterSpacing:.5,flexShrink:0,whiteSpace:"nowrap",
                    border:`1px solid ${String(accent).startsWith("#") ? accent + "44" : T.badgeAccentBd}`}}>
                    {cfg.short}
                  </span>
                  {isAdmin && (
                    <div style={{display:"flex",gap:4,flexShrink:0}}>
                      <button onClick={()=>{setEditIdx(i);setEditForm({date:e.date,type:e.type,label:e.label});}}
                        style={{background:"none",border:"none",color:T.navy,cursor:"pointer",
                          padding:"3px 5px",display:"flex"}}>
                        <Icon name="edit" size={14}/>
                      </button>
                      <button onClick={()=>deleteKeyDate(e.date,e.type,e.label)}
                        style={{background:"none",border:"none",color:"#ff453a",cursor:"pointer",
                          padding:"3px 5px",display:"flex"}}>
                        <Icon name="del" size={14}/>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
