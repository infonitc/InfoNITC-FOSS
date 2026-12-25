import { useState } from "react";
import { Icon } from "./Icons.jsx";
import GlassTabs from "./GlassTabs.jsx";

const UG_DEPARTMENTS = [
  { name:"Computer Science & Engineering",         sems:8 },
  { name:"Electrical & Electronics Engineering",   sems:8 },
  { name:"Electronics & Communication Engineering",sems:8 },
  { name:"Mechanical Engineering",                 sems:8 },
  { name:"Civil Engineering",                      sems:8 },
  { name:"Chemical Engineering",                   sems:8 },
  { name:"Biotechnology",                          sems:8 },
  { name:"Materials Science & Engineering",        sems:8 },
  { name:"Production Engineering",                 sems:8 },
  { name:"Energy Engineering",                     sems:8 },
  { name:"Engineering Physics",                    sems:8 },
  { name:"Architecture & Planning (B.Arch)",       sems:10 },
  { name:"Mathematics & Computing (Dual Degree)",  sems:10 },
  { name:"B.Sc-B.Ed / ITEP",                       sems:8 },
];

const PG_STREAMS = {
  "CSE": [
    "M.Tech CSE",
    "M.Tech CSE — AI & Data Analytics",
    "M.Tech CSE — Information Security",
  ],
  "ECE": [
    "M.Tech ECE — Telecommunication",
    "M.Tech ECE — Signal Processing",
    "M.Tech ECE — Microelectronics & VLSI Design",
    "M.Tech ECE — Electronics Design & Technology",
  ],
  "EE": [
    "M.Tech EE — Power Systems",
    "M.Tech EE — Power Electronics",
    "M.Tech EE — High Voltage Engineering",
    "M.Tech EE — Industrial Power & Automation",
    "M.Tech EE — Instrumentation & Control Systems",
    "M.Tech EE — Electric Vehicle Engineering",
    "M.Tech EE — High Voltage & Renewable Energy",
  ],
  "ME": [
    "M.Tech ME — Machine Design",
    "M.Tech ME — Thermal Sciences",
    "M.Tech ME — Industrial Engineering & Management",
    "M.Tech ME — Operations Research & Data Analytics",
    "M.Tech ME — Logistics & Supply Chain Management",
    "M.Tech ME — Advanced Materials & Manufacturing",
    "M.Tech ME — Digital Product Engineering",
    "M.Tech ME — Sustainable Energy Engineering",
  ],
  "CE": [
    "M.Tech CE — Environmental Engineering",
    "M.Tech CE — Water Resources Engineering",
    "M.Tech CE — Geotechnical Engineering",
    "M.Tech CE — Structural Engineering",
    "M.Tech CE — Offshore Structures",
    "M.Tech CE — Traffic & Transportation Planning",
  ],
  "Chemical": [
    "M.Tech — Chemical Engineering",
  ],
  "Bioengineering": [
    "M.Tech — Bioengineering",
  ],
  "Nanotechnology": [
    "M.Tech — Nanotechnology",
  ],
  "Planning": [
    "M.Plan — Urban Planning",
  ],
  "Sciences": [
    "M.Sc — Mathematics",
    "M.Sc — Physics",
    "M.Sc — Chemistry",
  ],
  "Management": [
    "MBA — Management Studies",
    "MCA",
  ],
};

const BTECH_ODD  = ["S1","S3","S5","S7"];
const BTECH_EVEN = ["S2","S4","S6","S8"];
const PG_ODD     = ["S1","S3"];
const PG_EVEN    = ["S2","S4"];
const ARCH_ODD   = ["S1","S3","S5","S7","S9"];
const ARCH_EVEN  = ["S2","S4","S6","S8","S10"];

function filterByOddEven(allSems, isOdd) {
  const odd  = allSems.filter(s => { const n=parseInt(s.replace(/\D/g,"")); return !isNaN(n)&&n%2!==0; });
  const even = allSems.filter(s => { const n=parseInt(s.replace(/\D/g,"")); return !isNaN(n)&&n%2===0; });
  if (odd.length===0||even.length===0) return allSems;
  return isOdd ? odd : even;
}

function getSemesters(deptName, isOdd, customDepts) {
  const custom = customDepts.find(d => d.name === deptName);
  if (custom) return filterByOddEven(custom.semesters, isOdd);

  const ugDept = UG_DEPARTMENTS.find(d => d.name === deptName);
  if (ugDept) {
    if (ugDept.sems === 10) return isOdd ? ARCH_ODD : ARCH_EVEN;
    return isOdd ? BTECH_ODD : BTECH_EVEN;
  }

  return isOdd ? PG_ODD : PG_EVEN;
}

function getAllPrefilledNames() {
  const ug = UG_DEPARTMENTS.map(d => d.name);
  const pg = Object.values(PG_STREAMS).flat();
  return [...ug, ...pg];
}

function emptyExam() {
  return { id:"", date:"", time:"", subject:"", code:"", venue:"" };
}

export default function ExamSchedule({ data, setData, isAdmin, T, isMobile }) {
  const examData    = data.examSchedule || { isOdd:true, exams:{} };
  const isOdd       = examData.isOdd ?? true;
  const exams       = examData.exams || {};
  const customDepts = data.customDepartments || [];

  const [level,    setLevel]    = useState("ug");
  const [pgStream, setPgStream] = useState(null);
  const [dept,     setDept]     = useState(null);
  const [sem,      setSem]      = useState(null);

  const [showAdd,  setShowAdd]  = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [form,     setForm]     = useState(emptyExam());

  const [showAddDept,  setShowAddDept]  = useState(false);
  const [editingDept,  setEditingDept]  = useState(null);
  const [deptForm,     setDeptForm]     = useState({ name:"", semesters:"" });
  const [deptErr,      setDeptErr]      = useState("");

  const fv = k => e => setForm(p => ({ ...p, [k]: e.target.value }));

  const semesters = dept ? getSemesters(dept, isOdd, customDepts) : [];
  const key       = dept && sem ? `${dept}||${sem}` : null;
  const entries   = (key ? exams[key] : []) || [];
  const today     = new Date().toISOString().slice(0,10);

  const updateExams = (newExams) =>
    setData({ ...data, examSchedule: { ...examData, exams: newExams } });

  const toggleSemType = () =>
    setData({ ...data, examSchedule: { ...examData, isOdd: !isOdd } });

  const addExam = () => {
    if (!key||!form.subject) return;
    updateExams({ ...exams, [key]: [...entries, { ...form, id:"e_"+Date.now() }] });
    setShowAdd(false); setForm(emptyExam());
  };

  const saveEdit = () => {
    updateExams({ ...exams, [key]: entries.map(e => e.id===editing ? {...e,...form} : e) });
    setEditing(null);
  };

  const delExam = id => updateExams({ ...exams, [key]: entries.filter(e=>e.id!==id) });

  const saveDept = () => {
    const newName = deptForm.name.trim();
    const sems    = deptForm.semesters.split(",").map(s=>s.trim()).filter(Boolean);
    if (!newName)          return setDeptErr("Department name is required.");
    if (sems.length===0)   return setDeptErr("Enter at least one semester.");
    const allNames = getAllPrefilledNames().concat(customDepts.map(d=>d.name));
    if (!editingDept && allNames.includes(newName)) return setDeptErr("Already exists.");
    if (editingDept && newName!==editingDept && allNames.includes(newName)) return setDeptErr("Already exists.");

    let updatedCustom = [...customDepts];
    let updatedExams  = { ...exams };

    if (editingDept) {
      const idx = updatedCustom.findIndex(d=>d.name===editingDept);
      if (idx>=0) updatedCustom[idx] = { name:newName, semesters:sems };
      else updatedCustom.push({ name:newName, semesters:sems });
      if (newName!==editingDept) {
        const renamed={};
        Object.entries(updatedExams).forEach(([k,v])=>{
          renamed[k.startsWith(editingDept+"||") ? k.replace(editingDept+"||",newName+"||") : k]=v;
        });
        updatedExams=renamed;
        if (dept===editingDept) setDept(newName);
      }
    } else {
      updatedCustom.push({ name:newName, semesters:sems });
    }

    setData({ ...data, customDepartments:updatedCustom, examSchedule:{...examData,exams:updatedExams} });
    setDeptForm({name:"",semesters:""}); setDeptErr(""); setShowAddDept(false); setEditingDept(null);
  };

  const deleteDept = (deptName) => {
    const updatedCustom = customDepts.filter(d=>d.name!==deptName);
    const updatedExams  = Object.fromEntries(Object.entries(exams).filter(([k])=>!k.startsWith(deptName+"||")));
    setData({ ...data, customDepartments:updatedCustom, examSchedule:{...examData,exams:updatedExams} });
    if (dept===deptName) { setDept(null); setSem(null); }
  };

  const upcomingCountFor = (deptName, sems) => {
    return sems.reduce((sum,s)=>{
      return sum + ((exams[`${deptName}||${s}`]||[])).filter(e=>!e.date||e.date>=today).length;
    },0);
  };

  const sorted = [...entries].sort((a,b)=>{
    if (!a.date||!b.date) return 0;
    return a.date.localeCompare(b.date);
  });

  const inputS = {
    width:"100%", border:`1px solid ${T.border}`, borderRadius:12,
    padding:"9px 12px", fontSize:14, boxSizing:"border-box",
    background:T.inputBg, color:T.text, fontFamily:"inherit", marginBottom:8, display:"block",
  };
  const labelS = {
    fontSize:11, fontWeight:700, color:T.muted, marginBottom:4,
    letterSpacing:.5, textTransform:"uppercase", display:"block",
  };

  const Chip = ({ label, active, onClick, badge, isCustom }) => (
    <button onClick={onClick}
      className={active ? "lg-chip-active" : "lg-chip"}
      style={{ background:active?undefined:T.light, color:active?"#fff":T.text,
        borderRadius:999, padding:"7px 14px",
        fontSize:12, fontWeight:700, cursor:"pointer",
        touchAction:"manipulation", whiteSpace:"nowrap", position:"relative" }}>
      {label}
      {isAdmin && isCustom && (
        <span style={{ marginLeft:4, fontSize:8, opacity:.6 }}>●</span>
      )}
      {badge>0 && (
        <span style={{ position:"absolute", top:-6, right:-4,
          background:active?T.blue:"var(--lg-accent-grad)", color:"#fff",
          borderRadius:999, fontSize:9, fontWeight:700,
          padding:"1px 6px", minWidth:17, textAlign:"center",
          boxShadow:"0 2px 6px rgba(0,0,0,0.3)" }}>
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div>
      <div style={{ marginBottom:16 }}>
        <h2 style={{ fontSize:24, fontWeight:800, color:T.text, margin:0, marginBottom:4, letterSpacing:"-0.03em" }}>
          Exam Schedule
        </h2>
        <p style={{ fontSize:13, color:T.muted, margin:0 }}>
          Select your programme and department to view the exam timetable
        </p>
      </div>

      {isAdmin && (
        <div className="lg-panel" style={{
          padding:"13px 16px", marginBottom:16, display:"flex", alignItems:"center",
          justifyContent:"space-between", flexWrap:"wrap", gap:10 }}>
          <div>
            <div style={{ fontWeight:700, fontSize:13, color:T.navy, marginBottom:2 }}>Current Semester Type</div>
            <div style={{ fontSize:12, color:T.muted }}>
              {isOdd ? "Odd Semester (S1, S3, S5, S7…)" : "Even Semester (S2, S4, S6, S8…)"}
            </div>
          </div>
          <button onClick={toggleSemType} className="lg-chip-active"
            style={{ borderRadius:999, padding:"8px 16px", fontSize:13, fontWeight:700, cursor:"pointer" }}>
            Switch to {isOdd?"Even":"Odd"} Semester
          </button>
        </div>
      )}

      <div style={{ display:"inline-flex", alignItems:"center", gap:7,
        background: isOdd ? T.badgeAccentBg : T.badgeGreenBg,
        border:`1px solid ${isOdd ? T.badgeAccentBd : T.badgeGreenBd}`,
        backdropFilter:"blur(12px)", WebkitBackdropFilter:"blur(12px)",
        borderRadius:999, padding:"6px 15px", fontSize:12, fontWeight:700,
        color: isOdd ? T.badgeAccentTx : T.badgeGreenTx, marginBottom:18 }}>
        <Icon name={isOdd?"leaf":"sun"} size={14}/>
        <span>{isOdd?"Odd Semester":"Even Semester"} · {isOdd?"S1, S3, S5, S7":"S2, S4, S6, S8"}</span>
      </div>

      <GlassTabs
        variant="segmented"
        radius={999}
        activeId={level}
        onChange={(id) => { setLevel(id); setPgStream(null); setDept(null); setSem(null); setShowAddDept(false); }}
        T={T}
        containerStyle={{ marginBottom: 20, width: "fit-content" }}
        btnStyle={() => ({
          padding: "8px 18px", fontSize: 13, fontWeight: 700,
          display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
        })}
        items={[
          { id: "ug", content: <><Icon name="grad" size={14}/><span>UG Programmes</span></> },
          { id: "pg", content: <><Icon name="book" size={14}/><span>PG Programmes</span></> },
        ]}
      />

      {level==="ug" && (
        <div style={{ marginBottom:20 }}>
          <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:10,
            letterSpacing:.6, textTransform:"uppercase" }}>
            Select Department
          </div>
          <GlassTabs
            variant="chips"
            radius={999}
            activeId={dept}
            onChange={(name) => { setDept(name); setSem(null); setShowAdd(false); setEditing(null); }}
            T={T}
            containerStyle={{ gap: 7 }}
            btnStyle={() => ({
              padding: "7px 14px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
            })}
            items={[
              ...UG_DEPARTMENTS.map(d => {
                const upcoming = upcomingCountFor(d.name, getSemesters(d.name, isOdd, customDepts));
                const active = dept === d.name;
                return {
                  id: d.name,
                  content: (
                    <>
                      {d.name}
                      {upcoming > 0 && (
                        <span style={{ position:"absolute", top:-6, right:-4,
                          background:active?T.blue:"var(--lg-accent-grad)", color:"#fff",
                          borderRadius:999, fontSize:9, fontWeight:700,
                          padding:"1px 6px", minWidth:17, textAlign:"center",
                          boxShadow:"0 2px 6px rgba(0,0,0,0.3)" }}>
                          {upcoming}
                        </span>
                      )}
                    </>
                  ),
                };
              }),
              ...customDepts.filter(d => !Object.values(PG_STREAMS).flat().includes(d.name)).map(d => {
                const upcoming = upcomingCountFor(d.name, getSemesters(d.name, isOdd, customDepts));
                const active = dept === d.name;
                return {
                  id: d.name,
                  content: (
                    <>
                      {d.name}
                      {isAdmin && <span style={{ marginLeft:4, fontSize:8, opacity:.6 }}>●</span>}
                      {upcoming > 0 && (
                        <span style={{ position:"absolute", top:-6, right:-4,
                          background:active?T.blue:"var(--lg-accent-grad)", color:"#fff",
                          borderRadius:999, fontSize:9, fontWeight:700,
                          padding:"1px 6px", minWidth:17, textAlign:"center",
                          boxShadow:"0 2px 6px rgba(0,0,0,0.3)" }}>
                          {upcoming}
                        </span>
                      )}
                    </>
                  ),
                };
              }),
            ]}
          />
        </div>
      )}

      {level==="pg" && (
        <div>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:10,
              letterSpacing:.6, textTransform:"uppercase" }}>
              Select Stream
            </div>
            <GlassTabs
              variant="chips"
              radius={999}
              activeId={pgStream}
              onChange={(stream) => { setPgStream(stream); setDept(null); setSem(null); setShowAdd(false); setEditing(null); }}
              T={T}
              containerStyle={{ gap: 7 }}
              btnStyle={() => ({
                padding: "7px 16px", fontSize: 13, fontWeight: 700, whiteSpace: "nowrap",
              })}
              items={Object.keys(PG_STREAMS).map(stream => ({ id: stream, label: stream }))}
            />
          </div>

          {pgStream && (
            <div className="lg-expand-in" style={{ marginBottom:20 }}>
              <div style={{ fontSize:11, fontWeight:700, color:T.muted, marginBottom:10,
                letterSpacing:.6, textTransform:"uppercase" }}>
                {pgStream} — Select Department
              </div>
              <GlassTabs
                key={pgStream}
                variant="chips"
                radius={999}
                activeId={dept}
                onChange={(d) => { setDept(d); setSem(null); setShowAdd(false); setEditing(null); }}
                T={T}
                containerStyle={{ gap: 7 }}
                btnStyle={() => ({
                  padding: "7px 14px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap",
                })}
                items={PG_STREAMS[pgStream].map(d => {
                  const upcoming = upcomingCountFor(d, getSemesters(d, isOdd, customDepts));
                  const active = dept === d;
                  return {
                    id: d,
                    content: (
                      <>
                        {d}
                        {upcoming > 0 && (
                          <span style={{ position:"absolute", top:-6, right:-4,
                            background:active?T.blue:"var(--lg-accent-grad)", color:"#fff",
                            borderRadius:999, fontSize:9, fontWeight:700,
                            padding:"1px 6px", minWidth:17, textAlign:"center",
                            boxShadow:"0 2px 6px rgba(0,0,0,0.3)" }}>
                            {upcoming}
                          </span>
                        )}
                      </>
                    ),
                  };
                })}
              />
            </div>
          )}
        </div>
      )}

      {isAdmin && (
        <div style={{ marginBottom:16 }}>
          <button onClick={()=>{ setShowAddDept(s=>!s); setDeptForm({name:"",semesters:""}); setDeptErr(""); setEditingDept(null); }}
            className="lg-glass-btn"
            style={{ border:`1px dashed ${T.border}`, borderRadius:12,
              padding:"8px 15px", fontSize:12, fontWeight:600, color:T.muted,
              cursor:"pointer", display:"inline-flex", alignItems:"center", gap:5 }}>
            <Icon name="plus" size={14}/> Add Custom Department
          </button>

          {showAddDept && (
            <div className="lg-panel lg-expand-in" style={{ padding:18, marginTop:10 }}>
              <div style={{ fontWeight:800, color:T.navy, marginBottom:12, fontSize:14 }}>
                {editingDept ? `Edit — ${editingDept}` : "New Department"}
              </div>
              <label style={labelS}>Department Name *</label>
              <input value={deptForm.name} onChange={e=>setDeptForm(p=>({...p,name:e.target.value}))}
                placeholder="e.g. M.Tech — Robotics" style={inputS}/>
              <label style={labelS}>All Semesters (comma-separated) *</label>
              <input value={deptForm.semesters} onChange={e=>setDeptForm(p=>({...p,semesters:e.target.value}))}
                placeholder="e.g. S1, S2, S3, S4" style={inputS}/>
              <div style={{ fontSize:11, color:T.muted, marginBottom:10, lineHeight:1.5 }}>
                Enter all semesters in order. The site auto-filters odd/even based on the toggle.
              </div>
              {deptErr && <div style={{ color:"#ff453a", fontSize:13, marginBottom:8 }}>{deptErr}</div>}
              <div style={{ display:"flex", gap:8 }}>
                <button onClick={saveDept} className="lg-chip-active"
                  style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:700,
                    display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                  <Icon name="save" size={14}/> Save
                </button>
                <button onClick={()=>{ setShowAddDept(false); setEditingDept(null); setDeptErr(""); }}
                  className="lg-glass-btn"
                  style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {dept && (
        <div className="lg-expand-in" style={{ marginBottom:20 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
            marginBottom:10, flexWrap:"wrap", gap:8 }}>
            <div style={{ fontSize:11, fontWeight:700, color:T.muted,
              letterSpacing:.6, textTransform:"uppercase" }}>
              Semester — <span style={{ color:T.navy }}>{dept}</span>
            </div>
            {isAdmin && customDepts.find(d=>d.name===dept) && (
              <div style={{ display:"flex", gap:6 }}>
                <button onClick={()=>{ const d=customDepts.find(x=>x.name===dept); setEditingDept(dept); setDeptForm({name:d.name,semesters:d.semesters.join(", ")}); setShowAddDept(true); }}
                  style={{ background:"none", border:"none", color:T.navy, cursor:"pointer", display:"flex", alignItems:"center", gap:3, fontSize:12, fontWeight:600 }}>
                  <Icon name="edit" size={13}/> Edit dept
                </button>
                <button onClick={()=>deleteDept(dept)}
                  style={{ background:"none", border:"none", color:"#ff453a", cursor:"pointer", display:"flex", alignItems:"center", gap:3, fontSize:12, fontWeight:600 }}>
                  <Icon name="del" size={13}/> Delete dept
                </button>
              </div>
            )}
          </div>
          <GlassTabs
            key={dept}
            variant="chips"
            radius={14}
            activeId={sem}
            onChange={(s) => { setSem(s); setShowAdd(false); setEditing(null); }}
            T={T}
            containerStyle={{ gap: 8 }}
            btnStyle={() => ({
              padding: "10px 20px", fontSize: 14, fontWeight: 800, minWidth: 62,
            })}
            items={semesters.map(s => {
              const count = (exams[`${dept}||${s}`]||[]).length;
              return {
                id: s,
                content: (
                  <>
                    {s}
                    {count > 0 && (
                      <span style={{ position:"absolute", top:-6, right:-6,
                        background:sem===s?T.blue:"var(--lg-accent-grad)", color:"#fff",
                        borderRadius:999, fontSize:9, fontWeight:700,
                        padding:"1px 6px", minWidth:17, textAlign:"center" }}>
                        {count}
                      </span>
                    )}
                  </>
                ),
              };
            })}
          />
        </div>
      )}

      {sem && (
        <div className="lg-expand-in">
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
            marginBottom:14, flexWrap:"wrap", gap:8 }}>
            <div style={{ fontWeight:700, fontSize:15, color:T.text }}>
              {dept} — {sem}
              <span style={{ fontSize:12, color:T.muted, fontWeight:400, marginLeft:8 }}>
                {sorted.length} exam{sorted.length!==1?"s":""}
              </span>
            </div>
            {isAdmin && (
              <button onClick={()=>{ setShowAdd(true); setForm(emptyExam()); setEditing(null); }}
                className="lg-chip-active"
                style={{ borderRadius:12, padding:"8px 15px", fontSize:13, fontWeight:700,
                  display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                <Icon name="plus" size={14}/> Add Exam
              </button>
            )}
          </div>

          {showAdd && (
            <div className="lg-panel lg-expand-in" style={{ padding:18, marginBottom:16 }}>
              <div style={{ fontWeight:800, color:T.navy, marginBottom:12, fontSize:14 }}>New Exam</div>
              <label style={labelS}>Subject Name *</label>
              <input style={inputS} placeholder="e.g. Data Structures" value={form.subject} onChange={fv("subject")}/>
              <label style={labelS}>Subject Code</label>
              <input style={inputS} placeholder="e.g. CS201" value={form.code} onChange={fv("code")}/>
              <label style={labelS}>Date</label>
              <input style={inputS} type="date" value={form.date} onChange={fv("date")}/>
              <label style={labelS}>Time</label>
              <input style={inputS} placeholder="e.g. 9:00 AM – 12:00 PM" value={form.time} onChange={fv("time")}/>
              <label style={labelS}>Venue / Hall</label>
              <input style={inputS} placeholder="e.g. LT-1, Academic Block" value={form.venue} onChange={fv("venue")}/>
              <div style={{ display:"flex", gap:8, marginTop:4 }}>
                <button onClick={addExam} className="lg-chip-active"
                  style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:700,
                    display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                  <Icon name="save" size={14}/> Save
                </button>
                <button onClick={()=>setShowAdd(false)} className="lg-glass-btn"
                  style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                  Cancel
                </button>
              </div>
            </div>
          )}

          {sorted.length===0 && !showAdd && (
            <div className="lg-card" style={{ textAlign:"center", padding:"40px 20px", color:T.muted, fontSize:14 }}>
              No exams added yet for {dept} {sem}.
              {isAdmin ? " Click 'Add Exam' to get started." : " Check back later."}
            </div>
          )}

          <div className="lg-stagger">
            {sorted.map(ex => {
              const isPast = ex.date && ex.date < today;
              return (
                <div key={ex.id} className="lg-card" style={{
                  padding:"15px 17px", marginBottom:10, opacity:isPast?.55:1 }}>
                  {editing===ex.id ? (
                    <div>
                      <label style={labelS}>Subject Name</label>
                      <input style={inputS} value={form.subject} onChange={fv("subject")}/>
                      <label style={labelS}>Subject Code</label>
                      <input style={inputS} value={form.code} onChange={fv("code")}/>
                      <label style={labelS}>Date</label>
                      <input style={inputS} type="date" value={form.date} onChange={fv("date")}/>
                      <label style={labelS}>Time</label>
                      <input style={inputS} value={form.time} onChange={fv("time")}/>
                      <label style={labelS}>Venue / Hall</label>
                      <input style={inputS} value={form.venue} onChange={fv("venue")}/>
                      <div style={{ display:"flex", gap:8, marginTop:4 }}>
                        <button onClick={saveEdit} className="lg-chip-active"
                          style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:700,
                            display:"inline-flex", alignItems:"center", gap:5, cursor:"pointer" }}>
                          <Icon name="save" size={14}/> Save
                        </button>
                        <button onClick={()=>setEditing(null)} className="lg-glass-btn"
                          style={{ borderRadius:11, padding:"8px 15px", fontSize:13, fontWeight:600, cursor:"pointer" }}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display:"flex", gap:13, alignItems:"flex-start" }}>
                      {ex.date && (
                        <div style={{ flexShrink:0, textAlign:"center", background:T.light,
                          border:`1px solid ${T.border}`, borderRadius:13, padding:"8px 11px", minWidth:50, fontVariantNumeric:"tabular-nums" }}>
                          <div style={{ fontSize:18, fontWeight:800, color:T.navy, lineHeight:1 }}>
                            {new Date(ex.date+"T00:00:00").getDate()}
                          </div>
                          <div style={{ fontSize:10, fontWeight:700, color:T.muted, textTransform:"uppercase" }}>
                            {new Date(ex.date+"T00:00:00").toLocaleDateString("en-IN",{month:"short"})}
                          </div>
                        </div>
                      )}
                      <div style={{ flex:1, minWidth:0 }}>
                        <div style={{ fontWeight:700, fontSize:15.5, color:T.text, marginBottom:5 }}>
                          {ex.subject}
                          {ex.code && <span style={{ fontSize:11.5, color:T.muted, fontWeight:600, marginLeft:8 }}>({ex.code})</span>}
                        </div>
                        <div style={{ display:"flex", gap:12, flexWrap:"wrap", fontSize:12, color:T.muted }}>
                          {ex.time  && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="clock" size={12}/> {ex.time}</span>}
                          {ex.venue && <span style={{display:"inline-flex",alignItems:"center",gap:4}}><Icon name="mapPin" size={12}/> {ex.venue}</span>}
                        </div>
                      </div>
                      {isAdmin && (
                        <div style={{ display:"flex", gap:4, flexShrink:0 }}>
                          <button onClick={()=>{ setEditing(ex.id); setForm({...ex}); setShowAdd(false); }}
                            style={{ background:"none", border:"none", color:T.navy, cursor:"pointer", padding:"4px 5px", display:"flex" }}>
                            <Icon name="edit" size={14}/>
                          </button>
                          <button onClick={()=>delExam(ex.id)}
                            style={{ background:"none", border:"none", color:"#ff453a", cursor:"pointer", padding:"4px 5px", display:"flex" }}>
                            <Icon name="del" size={14}/>
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!dept && (
        <div className="lg-card" style={{ textAlign:"center", padding:"32px 20px", color:T.muted, fontSize:14,
          display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
          <Icon name="info" size={15} style={{color:T.navy}}/>
          <span>
            {level==="pg" && !pgStream
              ? "Select a stream above to see departments"
              : "Select a department above to view the exam schedule"}
          </span>
        </div>
      )}
    </div>
  );
}
