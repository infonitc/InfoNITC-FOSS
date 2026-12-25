import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { ITEMS } from "../nutritionData.js";

const NUTRIENTS = [
  { key:"kcal",    label:"Calories",     unit:"kcal", icon:"🔥", color:"#ef4444", group:"macro" },
  { key:"protein", label:"Protein",      unit:"g",    icon:"💪", color:"#3b82f6", group:"macro" },
  { key:"carbs",   label:"Carbohydrates",unit:"g",    icon:"🌾", color:"#f59e0b", group:"macro" },
  { key:"fat",     label:"Total Fat",    unit:"g",    icon:"🫙", color:"#8b5cf6", group:"macro" },
  { key:"fibre",   label:"Dietary Fibre",unit:"g",    icon:"🌿", color:"#10b981", group:"macro" },
  { key:"sugar",   label:"Sugar",        unit:"g",    icon:"🍬", color:"#f97316", group:"macro" },
  { key:"sodium",  label:"Sodium",       unit:"mg",   icon:"🧂", color:"#6b7280", group:"micro" },
  { key:"calcium", label:"Calcium",      unit:"mg",   icon:"🦷", color:"#0ea5e9", group:"micro" },
  { key:"iron",    label:"Iron",         unit:"mg",   icon:"⚙️", color:"#78350f", group:"micro" },
  { key:"vitC",    label:"Vitamin C",    unit:"mg",   icon:"🍊", color:"#f59e0b", group:"micro" },
  { key:"vitA",    label:"Vitamin A",    unit:"mcg",  icon:"🥕", color:"#ea580c", group:"micro" },
];

const DRI = {
  kcal:2000, protein:50, carbs:300, fat:65, fibre:25,
  sugar:50, sodium:2000, calcium:1000, iron:17, vitC:40, vitA:600,
};

// Extract serving size in grams from serving string e.g. "1 piece (40g)" -> 40
function getServingGrams(servingStr) {
  const match = servingStr.match(/\((\d+(?:\.\d+)?)\s*g\)/);
  if (match) return parseFloat(match[1]);
  // fallback: plain "80g"
  const plain = servingStr.match(/^(\d+(?:\.\d+)?)\s*g/);
  if (plain) return parseFloat(plain[1]);
  return 100; // default
}

function calcCustomTotals(sources, quantities, units) {
  const result = { kcal:0, protein:0, carbs:0, fat:0, fibre:0, sugar:0, sodium:0, calcium:0, iron:0, vitC:0, vitA:0 };
  sources.forEach(s => {
    const key  = s.name.replace(/ /g,"_");
    const item = ITEMS[key];
    if (!item) return;
    const inputVal = parseFloat(quantities[key]) || 0;
    if (inputVal <= 0) return;

    const unit = units[key] || "g";
    let grams;
    if (unit === "g") {
      grams = inputVal;
    } else {
      // nos: inputVal = number of pieces × serving size in grams
      const servingGrams = getServingGrams(s.serving);
      grams = inputVal * servingGrams;
    }

    const servingGrams = getServingGrams(s.serving);
    const multiplier   = grams / servingGrams;
    Object.keys(result).forEach(k => { result[k] += (item[k] || 0) * multiplier; });
  });
  Object.keys(result).forEach(k => { result[k] = Math.round(result[k] * 10) / 10; });
  return result;
}

export default function NutritionPopup({ nutrition, mealLabel, dayKey, T, onClose }) {
  const [tab,        setTab]        = useState("macro");
  const [mode,       setMode]       = useState("standard");
  const [customTab,  setCustomTab]  = useState("portions"); // starts on portions
  const [quantities, setQuantities] = useState({});
  const [units,      setUnits]      = useState({}); // per-item unit: "g" | "nos"
  const [showHint,   setShowHint]   = useState(true); // 4-5s floating hint

  // Auto-dismiss hint after 4.5 seconds
  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 4500);
    return () => clearTimeout(t);
  }, []);

  if (!nutrition) return null;
  const { totals, sources } = nutrition;

  const macros = NUTRIENTS.filter(n => n.group==="macro");
  const micros = NUTRIENTS.filter(n => n.group==="micro");
  const pct = (val, key) => Math.min(100, Math.round((val / (DRI[key]||1)) * 100));

  const customTotals = useMemo(
    () => calcCustomTotals(sources, quantities, units),
    [sources, quantities, units]
  );

  const hasCustomInput = Object.values(quantities).some(v => parseFloat(v) > 0);

  const NutrientRow = ({ n, val }) => {
    const pcVal = pct(val, n.key);
    return (
      <div>
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:4}}>
          <div style={{display:"flex", alignItems:"center", gap:6}}>
            <span style={{fontSize:14}}>{n.icon}</span>
            <span style={{fontSize:13, fontWeight:600, color:T.text}}>{n.label}</span>
          </div>
          <div style={{display:"flex", alignItems:"baseline", gap:4}}>
            <span style={{fontSize:16, fontWeight:800, color:n.color}}>{val}</span>
            <span style={{fontSize:11, color:T.muted}}>{n.unit}</span>
            <span style={{fontSize:11, color:T.muted, marginLeft:4}}>({pcVal}% DRI)</span>
          </div>
        </div>
        <div style={{background:T.border, borderRadius:4, height:6, overflow:"hidden"}}>
          <div style={{height:"100%", borderRadius:4, width:`${pcVal}%`,
            background:n.color, opacity:.75, transition:"width .4s ease"}}/>
        </div>
      </div>
    );
  };

  const CalorieHero = ({ kcal }) => (
    <div style={{background:T.surface2, padding:"14px 18px",
      display:"flex", alignItems:"center", gap:16,
      borderBottom:`1px solid ${T.border}`}}>
      <div style={{textAlign:"center", flexShrink:0}}>
        <div style={{fontSize:36, fontWeight:900, color:"#ef4444", lineHeight:1}}>{kcal}</div>
        <div style={{fontSize:11, color:T.muted, fontWeight:600}}>kcal</div>
      </div>
      <div style={{flex:1}}>
        <div style={{fontSize:12, color:T.muted, marginBottom:6}}>
          % of daily reference intake (ICMR 2020)
        </div>
        <div style={{background:T.border, borderRadius:6, height:8, overflow:"hidden"}}>
          <div style={{height:"100%", borderRadius:6,
            width:`${pct(kcal,"kcal")}%`,
            background:"linear-gradient(90deg,#ef4444,#f97316)",
            transition:"width .5s ease"}}/>
        </div>
        <div style={{fontSize:11, color:T.muted, marginTop:4}}>
          {pct(kcal,"kcal")}% of {DRI.kcal} kcal daily target
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div onClick={onClose} style={{
      position:"fixed", inset:0,
      background:"rgba(0,0,20,.7)", zIndex:9999,
      backdropFilter:"blur(6px)",
      display:"flex", alignItems:"center", justifyContent:"center",
      padding:"16px 14px", boxSizing:"border-box",
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        background:T.surface, borderRadius:20,
        width:"100%", maxWidth:420, maxHeight:"100%",
        boxShadow:"0 24px 64px rgba(0,0,0,.4)",
        border:`1px solid ${T.border}`,
        overflow:"hidden", display:"flex", flexDirection:"column",
      }}>

        {/* Header */}
        <div style={{
          background:`linear-gradient(135deg,${T.navy},#1a5cbf)`,
          padding:"16px 18px",
          display:"flex", justifyContent:"space-between", alignItems:"flex-start",
          position:"relative",
        }}>
          <div>
            <div style={{fontSize:11, color:"rgba(255,255,255,.6)", fontWeight:700,
              textTransform:"uppercase", letterSpacing:.8, marginBottom:3}}>
              {mode==="custom" ? "Custom Calculator" : "Nutritional Values"}
            </div>
            <div style={{fontSize:17, fontWeight:800, color:"#fff"}}>{mealLabel}</div>
            <div style={{fontSize:12, color:"rgba(255,255,255,.65)", marginTop:2}}>
              {dayKey} — {mode==="custom" ? "your portions" : "combined total"}
            </div>
          </div>

          <div style={{display:"flex", gap:8, alignItems:"flex-start"}}>
            {/* Customise button */}
            <div style={{position:"relative"}}>
              <button
                onClick={() => { setMode(m => m==="standard" ? "custom" : "standard"); setShowHint(false); }}
                style={{
                  background: mode==="custom"
                    ? "rgba(255,255,255,.25)"
                    : "linear-gradient(135deg,#fbbf24,#f59e0b)",
                  border: mode==="custom"
                    ? "1px solid rgba(255,255,255,.4)"
                    : "none",
                  borderRadius:9, padding:"6px 12px",
                  color: mode==="custom" ? "#fff" : "#78350f",
                  fontSize:12, fontWeight:800, cursor:"pointer",
                  whiteSpace:"nowrap", boxShadow:"0 2px 8px rgba(0,0,0,.2)",
                }}>
                {mode==="custom" ? "📊 Standard" : "🧮 Customise"}
              </button>

              {/* Floating hint tooltip */}
              {showHint && mode==="standard" && (
                <div style={{
                  position:"absolute", top:"110%", right:0,
                  background:"#1e293b", color:"#fff",
                  fontSize:11, fontWeight:600, lineHeight:1.4,
                  padding:"8px 12px", borderRadius:10, whiteSpace:"nowrap",
                  boxShadow:"0 4px 16px rgba(0,0,0,.35)",
                  zIndex:10,
                  animation:"hintFade 0.3s ease",
                }}>
                  👆 Calculate for your portions!
                  {/* Tooltip arrow */}
                  <div style={{
                    position:"absolute", top:-5, right:14,
                    width:0, height:0,
                    borderLeft:"5px solid transparent",
                    borderRight:"5px solid transparent",
                    borderBottom:"5px solid #1e293b",
                  }}/>
                </div>
              )}
            </div>

            <button onClick={onClose} style={{
              background:"rgba(255,255,255,.15)", border:"none",
              borderRadius:"50%", width:28, height:28, color:"#fff",
              cursor:"pointer", display:"flex", alignItems:"center",
              justifyContent:"center", fontSize:16, flexShrink:0,
            }}>×</button>
          </div>
        </div>

        {/* STANDARD MODE */}
        {mode==="standard" && (
          <>
            <CalorieHero kcal={totals.kcal}/>
            <div style={{display:"flex", borderBottom:`1px solid ${T.border}`}}>
              {[["macro","Macronutrients"],["micro","Micronutrients"],["sources","Food Items"]].map(([id,label]) => (
                <button key={id} onClick={() => setTab(id)}
                  style={{flex:1, padding:"10px 4px", border:"none",
                    background: tab===id ? T.surface : T.surface2,
                    color: tab===id ? T.navy : T.muted,
                    fontWeight: tab===id ? 700 : 500, fontSize:11,
                    cursor:"pointer",
                    borderBottom: tab===id ? `2px solid ${T.navy}` : "2px solid transparent",
                    transition:"all .15s"}}>
                  {label}
                </button>
              ))}
            </div>
            <div style={{padding:"14px 18px", overflowY:"auto", flex:1}}>
              {(tab==="macro"||tab==="micro") && (
                <div style={{display:"flex", flexDirection:"column", gap:10}}>
                  {(tab==="macro" ? macros : micros).map(n => (
                    <NutrientRow key={n.key} n={n} val={totals[n.key]||0}/>
                  ))}
                  <div style={{marginTop:8, padding:"8px 12px",
                    background:T.surface2, borderRadius:8,
                    fontSize:11, color:T.muted, lineHeight:1.5}}>
                    DRI = Daily Reference Intake for a sedentary adult (ICMR India 2020).
                    Values shown are for this meal only.
                  </div>
                </div>
              )}
              {tab==="sources" && (
                <div style={{display:"flex", flexDirection:"column", gap:6}}>
                  <div style={{fontSize:12, color:T.muted, marginBottom:4, lineHeight:1.5}}>
                    Nutritional values calculated from the following items and serving sizes:
                  </div>
                  {sources.map((s,i) => (
                    <div key={i} style={{display:"flex", justifyContent:"space-between",
                      alignItems:"center", background:T.surface2, borderRadius:8,
                      padding:"7px 11px", gap:8}}>
                      <span style={{fontSize:13, color:T.text, fontWeight:600,
                        textTransform:"capitalize"}}>{s.name}</span>
                      <span style={{fontSize:11, color:T.muted,
                        whiteSpace:"nowrap", flexShrink:0}}>{s.serving}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* CUSTOM CALCULATOR MODE */}
        {mode==="custom" && (
          <>
            <CalorieHero kcal={customTotals.kcal}/>
            <div style={{display:"flex", borderBottom:`1px solid ${T.border}`}}>
              {[["portions","Set Portions"],["macro","Macros"],["micro","Micros"]].map(([id,label]) => (
                <button key={id} onClick={() => setCustomTab(id)}
                  style={{flex:1, padding:"10px 4px", border:"none",
                    background: customTab===id ? T.surface : T.surface2,
                    color: customTab===id ? T.navy : T.muted,
                    fontWeight: customTab===id ? 700 : 500, fontSize:11,
                    cursor:"pointer",
                    borderBottom: customTab===id ? `2px solid ${T.navy}` : "2px solid transparent",
                    transition:"all .15s"}}>
                  {label}
                </button>
              ))}
            </div>

            <div style={{padding:"14px 18px", overflowY:"auto", flex:1}}>

              {/* Set Portions tab — first and default */}
              {customTab==="portions" && (
                <div style={{display:"flex", flexDirection:"column", gap:8}}>
                  <div style={{fontSize:12, color:T.muted, marginBottom:4, lineHeight:1.5}}>
                    Enter how much you had of each item. Leave empty or 0 to skip.
                  </div>
                  {sources.map((s, i) => {
                    const key       = s.name.replace(/ /g,"_");
                    const item      = ITEMS[key];
                    const val       = quantities[key] ?? "";
                    const unit      = units[key] || "g";
                    const inputVal  = parseFloat(val) || 0;
                    const servingG  = getServingGrams(s.serving);

                    // Live kcal for this item
                    let liveKcal = 0;
                    if (inputVal > 0 && item) {
                      const grams = unit==="g" ? inputVal : inputVal * servingG;
                      liveKcal = Math.round((item.kcal || 0) * grams / servingG * 10) / 10;
                    }

                    return (
                      <div key={i} style={{background:T.surface2, borderRadius:10,
                        padding:"10px 12px", border:`1px solid ${T.border}`}}>
                        <div style={{display:"flex", justifyContent:"space-between",
                          alignItems:"center", gap:8}}>
                          <div style={{flex:1, minWidth:0}}>
                            <div style={{fontSize:13, fontWeight:600, color:T.text,
                              textTransform:"capitalize"}}>{s.name}</div>
                            <div style={{fontSize:11, color:T.muted, marginTop:2}}>
                              1 serving = {s.serving}
                              {liveKcal > 0 && (
                                <span style={{marginLeft:6, color:"#ef4444", fontWeight:700}}>
                                  · {liveKcal} kcal
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Number input + unit toggle */}
                          <div style={{display:"flex", alignItems:"center",
                            gap:4, flexShrink:0}}>
                            <input
                              type="number" min="0" step="any"
                              value={val}
                              onChange={e => setQuantities(q => ({...q, [key]: e.target.value}))}
                              placeholder="0"
                              style={{width:64, border:`1.5px solid ${T.border}`,
                                borderRadius:8, padding:"5px 6px",
                                fontSize:14, fontWeight:700, textAlign:"center",
                                background:T.inputBg, color:T.text,
                                fontFamily:"inherit"}}/>
                            {/* Unit toggle: g | nos */}
                            <div style={{display:"flex", background:T.light,
                              borderRadius:7, padding:2, gap:1}}>
                              {["g","nos"].map(u => (
                                <button key={u}
                                  onClick={() => setUnits(un => ({...un, [key]: u}))}
                                  style={{
                                    background: unit===u ? T.navy : "none",
                                    color: unit===u ? "#fff" : T.muted,
                                    border:"none", borderRadius:5,
                                    padding:"3px 7px", fontSize:10,
                                    fontWeight:700, cursor:"pointer",
                                  }}>
                                  {u}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {hasCustomInput && (
                    <button onClick={() => { setQuantities({}); setUnits({}); }}
                      style={{background:"none", border:`1px solid ${T.border}`,
                        borderRadius:8, padding:"7px", fontSize:12, fontWeight:600,
                        color:T.muted, cursor:"pointer", marginTop:4}}>
                      Reset all
                    </button>
                  )}

                  {!hasCustomInput && (
                    <div style={{textAlign:"center", padding:"12px 0",
                      color:T.muted, fontSize:12}}>
                      Enter quantities above — Macros and Micros tabs will update automatically.
                    </div>
                  )}
                </div>
              )}

              {/* Macro tab */}
              {customTab==="macro" && (
                <div style={{display:"flex", flexDirection:"column", gap:10}}>
                  {!hasCustomInput && (
                    <div style={{textAlign:"center", padding:"16px 0",
                      background:T.surface2, borderRadius:8, color:T.muted, fontSize:13}}>
                      Set your portions first in the "Set Portions" tab.
                    </div>
                  )}
                  {macros.map(n => <NutrientRow key={n.key} n={n} val={customTotals[n.key]||0}/>)}
                  {hasCustomInput && (
                    <div style={{marginTop:8, padding:"8px 12px",
                      background:T.surface2, borderRadius:8,
                      fontSize:11, color:T.muted, lineHeight:1.5}}>
                      Based on your selected portions. DRI = Daily Reference Intake (ICMR India 2020).
                    </div>
                  )}
                </div>
              )}

              {/* Micro tab */}
              {customTab==="micro" && (
                <div style={{display:"flex", flexDirection:"column", gap:10}}>
                  {!hasCustomInput && (
                    <div style={{textAlign:"center", padding:"16px 0",
                      background:T.surface2, borderRadius:8, color:T.muted, fontSize:13}}>
                      Set your portions first in the "Set Portions" tab.
                    </div>
                  )}
                  {micros.map(n => <NutrientRow key={n.key} n={n} val={customTotals[n.key]||0}/>)}
                  {hasCustomInput && (
                    <div style={{marginTop:8, padding:"8px 12px",
                      background:T.surface2, borderRadius:8,
                      fontSize:11, color:T.muted, lineHeight:1.5}}>
                      Based on your selected portions. DRI = Daily Reference Intake (ICMR India 2020).
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* Disclaimer */}
        <div style={{
          padding:"10px 18px 16px",
          borderTop:`1px solid ${T.border}`,
          fontSize:11, color:T.muted, lineHeight:1.55,
          background:T.surface2,
        }}>
          ⚠️ <strong>Disclaimer:</strong> Approximate values based on standard serving sizes
          (IFCT 2017, NIN Hyderabad, USDA). Actual values may vary based on cooking method
          and ingredient quality.
        </div>
      </div>

      <style>{`
        @keyframes hintFade {
          from { opacity:0; transform:translateY(-4px); }
          to   { opacity:1; transform:translateY(0); }
        }
      `}</style>
    </div>,
    document.body
  );
}
