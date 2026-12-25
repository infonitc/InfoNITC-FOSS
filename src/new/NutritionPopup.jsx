import { useState, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { ITEMS } from "../nutritionData.js";
import { Icon } from "./Icons.jsx";
import GlassTabs from "./GlassTabs.jsx";

const NUTRIENTS = [
  { key:"kcal",    label:"Calories",     unit:"kcal", icon:"flame",    color:"#fa233b", group:"macro" },
  { key:"protein", label:"Protein",      unit:"g",    icon:"activity", color:"#ff375f", group:"macro" },
  { key:"carbs",   label:"Carbohydrates",unit:"g",    icon:"grain",    color:"#ff9f0a", group:"macro" },
  { key:"fat",     label:"Total Fat",    unit:"g",    icon:"droplet",  color:"#bf5af2", group:"macro" },
  { key:"fibre",   label:"Dietary Fibre",unit:"g",    icon:"leaf",     color:"#30d158", group:"macro" },
  { key:"sugar",   label:"Sugar",        unit:"g",    icon:"sparkles", color:"#ff6961", group:"macro" },
  { key:"sodium",  label:"Sodium",       unit:"mg",   icon:"shield",   color:"#8e8e93", group:"micro" },
  { key:"calcium", label:"Calcium",      unit:"mg",   icon:"zap",      color:"#64d2ff", group:"micro" },
  { key:"iron",    label:"Iron",         unit:"mg",   icon:"activity", color:"#ac8e68", group:"micro" },
  { key:"vitC",    label:"Vitamin C",    unit:"mg",   icon:"apple",    color:"#ffd60a", group:"micro" },
  { key:"vitA",    label:"Vitamin A",    unit:"mcg",  icon:"sun",      color:"#ff9f0a", group:"micro" },
];

const DRI = {
  kcal:2000, protein:50, carbs:300, fat:65, fibre:25,
  sugar:50, sodium:2000, calcium:1000, iron:17, vitC:40, vitA:600,
};

function getServingGrams(servingStr) {
  const match = servingStr.match(/\((\d+(?:\.\d+)?)\s*g\)/);
  if (match) return parseFloat(match[1]);
  const plain = servingStr.match(/^(\d+(?:\.\d+)?)\s*g/);
  if (plain) return parseFloat(plain[1]);
  return 100;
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
  const [customTab,  setCustomTab]  = useState("portions");
  const [quantities, setQuantities] = useState({});
  const [units,      setUnits]      = useState({});
  const [showHint,   setShowHint]   = useState(true);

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
        <div style={{display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5}}>
          <div style={{display:"flex", alignItems:"center", gap:7}}>
            <span style={{color:n.color, display:"flex"}}><Icon name={n.icon} size={14} /></span>
            <span style={{fontSize:13, fontWeight:600, color:T.text}}>{n.label}</span>
          </div>
          <div style={{display:"flex", alignItems:"baseline", gap:4, fontVariantNumeric:"tabular-nums"}}>
            <span style={{fontSize:16, fontWeight:800, color:n.color}}>{val}</span>
            <span style={{fontSize:11, color:T.muted}}>{n.unit}</span>
            <span style={{fontSize:11, color:T.muted, marginLeft:4}}>({pcVal}% DRI)</span>
          </div>
        </div>
        <div style={{background:T.light, borderRadius:999, height:6, overflow:"hidden", border:`1px solid ${T.border}`}}>
          <div style={{height:"100%", borderRadius:999, width:`${pcVal}%`,
            background:n.color, opacity:.88, transition:"width .45s var(--spring)"}}/>
        </div>
      </div>
    );
  };

  const CalorieHero = ({ kcal }) => (
    <div style={{background:T.surface2, padding:"15px 18px",
      display:"flex", alignItems:"center", gap:16,
      borderBottom:`1px solid ${T.border}`}}>
      <div style={{textAlign:"center", flexShrink:0, fontVariantNumeric:"tabular-nums"}}>
        <div style={{fontSize:36, fontWeight:900, color:T.navy, lineHeight:1, letterSpacing:"-0.03em"}}>{kcal}</div>
        <div style={{fontSize:11, color:T.muted, fontWeight:700}}>kcal</div>
      </div>
      <div style={{flex:1}}>
        <div style={{fontSize:12, color:T.muted, marginBottom:6}}>
          % of daily reference intake (ICMR 2020)
        </div>
        <div style={{background:T.light, borderRadius:999, height:8, overflow:"hidden", border:`1px solid ${T.border}`}}>
          <div style={{height:"100%", borderRadius:999,
            width:`${pct(kcal,"kcal")}%`,
            background:"var(--lg-accent-grad)",
            transition:"width .5s var(--spring)"}}/>
        </div>
        <div style={{fontSize:11, color:T.muted, marginTop:4}}>
          {pct(kcal,"kcal")}% of {DRI.kcal} kcal daily target
        </div>
      </div>
    </div>
  );

  return createPortal(
    <div onClick={onClose} className="lg-modal-backdrop" style={{
      position:"fixed", inset:0, zIndex:9999,
      display:"flex", alignItems:"center", justifyContent:"center",
      padding:"16px 14px", boxSizing:"border-box",
    }}>
      <div onClick={e => e.stopPropagation()} className="lg-modal" style={{
        width:"100%", maxWidth:420, maxHeight:"100%",
        overflow:"hidden", display:"flex", flexDirection:"column",
      }}>

        <div style={{
          background:"var(--lg-accent-grad)",
          padding:"16px 18px",
          display:"flex", justifyContent:"space-between", alignItems:"flex-start",
          position:"relative",
          borderBottom:"1px solid rgba(255,255,255,0.22)",
        }}>
          <div>
            <div style={{fontSize:10.5, color:"rgba(255,255,255,.76)", fontWeight:700,
              textTransform:"uppercase", letterSpacing:.9, marginBottom:3}}>
              {mode==="custom" ? "Custom Calculator" : "Nutritional Values"}
            </div>
            <div style={{fontSize:18, fontWeight:800, color:"#fff", letterSpacing:"-0.02em"}}>{mealLabel}</div>
            <div style={{fontSize:12, color:"rgba(255,255,255,.78)", marginTop:2}}>
              {dayKey} — {mode==="custom" ? "your portions" : "combined total"}
            </div>
          </div>

          <div style={{display:"flex", gap:8, alignItems:"flex-start"}}>
            <div style={{position:"relative"}}>
              <button
                onClick={() => { setMode(m => m==="standard" ? "custom" : "standard"); setShowHint(false); }}
                style={{
                  background: mode==="custom" ? "rgba(255,255,255,.22)" : "rgba(255,255,255,.94)",
                  border: "1px solid rgba(255,255,255,.45)",
                  borderRadius:999, padding:"6px 12px",
                  color: mode==="custom" ? "#fff" : "#1d1d1f",
                  fontSize:12, fontWeight:700, cursor:"pointer",
                  whiteSpace:"nowrap",
                  display:"inline-flex", alignItems:"center", gap:5,
                  boxShadow:"0 4px 12px rgba(0,0,0,.18)",
                }}>
                <Icon name={mode==="custom" ? "chart" : "calculator"} size={13} />
                <span>{mode==="custom" ? "Standard" : "Customise"}</span>
              </button>

              {showHint && mode==="standard" && (
                <div style={{
                  position:"absolute", top:"118%", right:0,
                  background:"rgba(24,24,28,0.94)", color:"#f5f5f7",
                  backdropFilter:"blur(14px)", WebkitBackdropFilter:"blur(14px)",
                  border:"1px solid rgba(255,255,255,0.16)",
                  fontSize:11, fontWeight:600, lineHeight:1.4,
                  padding:"7px 12px", borderRadius:11, whiteSpace:"nowrap",
                  boxShadow:"0 8px 24px rgba(0,0,0,.42)",
                  zIndex:10,
                  animation:"hintFade 0.3s ease",
                }}>
                  Calculate for your portions
                  <div style={{
                    position:"absolute", top:-5, right:18,
                    width:0, height:0,
                    borderLeft:"5px solid transparent",
                    borderRight:"5px solid transparent",
                    borderBottom:"5px solid rgba(24,24,28,0.94)",
                  }}/>
                </div>
              )}
            </div>

            <button onClick={onClose} aria-label="Close" style={{
              background:"rgba(255,255,255,.18)", border:"1px solid rgba(255,255,255,.28)",
              borderRadius:"50%", width:30, height:30, color:"#fff",
              cursor:"pointer", display:"flex", alignItems:"center",
              justifyContent:"center", flexShrink:0,
            }}>
              <Icon name="close" size={14} />
            </button>
          </div>
        </div>

        {mode==="standard" && (
          <>
            <CalorieHero kcal={totals.kcal}/>
            <div style={{padding:"6px 10px", background:T.surface2, borderBottom:`1px solid ${T.border}`}}>
              <GlassTabs
                variant="segmented"
                radius={10}
                activeId={tab}
                onChange={setTab}
                T={T}
                containerStyle={{ padding: 2, borderRadius: 12, boxShadow: "none", background: "transparent", border: "none" }}
                btnStyle={(active) => ({
                  flex: 1, padding: "8px 4px", fontSize: 11.5, fontWeight: active ? 700 : 600,
                })}
                items={[
                  { id: "macro",   label: "Macronutrients" },
                  { id: "micro",   label: "Micronutrients" },
                  { id: "sources", label: "Food Items" },
                ]}
              />
            </div>
            <div style={{padding:"14px 18px", overflowY:"auto", flex:1}}>
              {(tab==="macro"||tab==="micro") && (
                <div style={{display:"flex", flexDirection:"column", gap:11}}>
                  {(tab==="macro" ? macros : micros).map(n => (
                    <NutrientRow key={n.key} n={n} val={totals[n.key]||0}/>
                  ))}
                  <div style={{marginTop:8, padding:"9px 12px",
                    background:T.surface2, border:`1px solid ${T.border}`, borderRadius:12,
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
                      alignItems:"center", background:T.surface2, border:`1px solid ${T.border}`,
                      borderRadius:11, padding:"8px 12px", gap:8}}>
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

        {mode==="custom" && (
          <>
            <CalorieHero kcal={customTotals.kcal}/>
            <div style={{padding:"6px 10px", background:T.surface2, borderBottom:`1px solid ${T.border}`}}>
              <GlassTabs
                variant="segmented"
                radius={10}
                activeId={customTab}
                onChange={setCustomTab}
                T={T}
                containerStyle={{ padding: 2, borderRadius: 12, boxShadow: "none", background: "transparent", border: "none" }}
                btnStyle={(active) => ({
                  flex: 1, padding: "8px 4px", fontSize: 11.5, fontWeight: active ? 700 : 600,
                })}
                items={[
                  { id: "portions", label: "Set Portions" },
                  { id: "macro",    label: "Macros" },
                  { id: "micro",    label: "Micros" },
                ]}
              />
            </div>

            <div style={{padding:"14px 18px", overflowY:"auto", flex:1}}>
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

                    let liveKcal = 0;
                    if (inputVal > 0 && item) {
                      const grams = unit==="g" ? inputVal : inputVal * servingG;
                      liveKcal = Math.round((item.kcal || 0) * grams / servingG * 10) / 10;
                    }

                    return (
                      <div key={i} style={{background:T.surface2, borderRadius:12,
                        padding:"10px 12px", border:`1px solid ${T.border}`}}>
                        <div style={{display:"flex", justifyContent:"space-between",
                          alignItems:"center", gap:8}}>
                          <div style={{flex:1, minWidth:0}}>
                            <div style={{fontSize:13, fontWeight:600, color:T.text,
                              textTransform:"capitalize"}}>{s.name}</div>
                            <div style={{fontSize:11, color:T.muted, marginTop:2}}>
                              1 serving = {s.serving}
                              {liveKcal > 0 && (
                                <span style={{marginLeft:6, color:T.navy, fontWeight:700}}>
                                  · {liveKcal} kcal
                                </span>
                              )}
                            </div>
                          </div>

                          <div style={{display:"flex", alignItems:"center", gap:4, flexShrink:0}}>
                            <input
                              type="number" min="0" step="any"
                              value={val}
                              onChange={e => setQuantities(q => ({...q, [key]: e.target.value}))}
                              placeholder="0"
                              style={{width:64, border:`1px solid ${T.border}`,
                                borderRadius:9, padding:"5px 6px",
                                fontSize:14, fontWeight:700, textAlign:"center",
                                background:T.inputBg, color:T.text,
                                fontFamily:"inherit"}}/>
                            <GlassTabs
                              variant="segmented"
                              radius={6}
                              activeId={unit}
                              onChange={(u) => setUnits(un => ({...un, [key]: u}))}
                              T={T}
                              containerStyle={{ background: T.light, borderRadius: 8, padding: 2, gap: 1, boxShadow: "none" }}
                              btnStyle={() => ({
                                padding: "3px 7px", fontSize: 10, fontWeight: 700,
                              })}
                              items={[{ id: "g", label: "g" }, { id: "nos", label: "nos" }]}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {hasCustomInput && (
                    <button onClick={() => { setQuantities({}); setUnits({}); }}
                      className="lg-glass-btn"
                      style={{borderRadius:10, padding:"8px", fontSize:12, fontWeight:600,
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

              {customTab==="macro" && (
                <div style={{display:"flex", flexDirection:"column", gap:11}}>
                  {!hasCustomInput && (
                    <div style={{textAlign:"center", padding:"16px 0",
                      background:T.surface2, border:`1px solid ${T.border}`, borderRadius:12, color:T.muted, fontSize:13}}>
                      Set your portions first in the "Set Portions" tab.
                    </div>
                  )}
                  {macros.map(n => <NutrientRow key={n.key} n={n} val={customTotals[n.key]||0}/>)}
                  {hasCustomInput && (
                    <div style={{marginTop:8, padding:"9px 12px",
                      background:T.surface2, border:`1px solid ${T.border}`, borderRadius:12,
                      fontSize:11, color:T.muted, lineHeight:1.5}}>
                      Based on your selected portions. DRI = Daily Reference Intake (ICMR India 2020).
                    </div>
                  )}
                </div>
              )}

              {customTab==="micro" && (
                <div style={{display:"flex", flexDirection:"column", gap:11}}>
                  {!hasCustomInput && (
                    <div style={{textAlign:"center", padding:"16px 0",
                      background:T.surface2, border:`1px solid ${T.border}`, borderRadius:12, color:T.muted, fontSize:13}}>
                      Set your portions first in the "Set Portions" tab.
                    </div>
                  )}
                  {micros.map(n => <NutrientRow key={n.key} n={n} val={customTotals[n.key]||0}/>)}
                  {hasCustomInput && (
                    <div style={{marginTop:8, padding:"9px 12px",
                      background:T.surface2, border:`1px solid ${T.border}`, borderRadius:12,
                      fontSize:11, color:T.muted, lineHeight:1.5}}>
                      Based on your selected portions. DRI = Daily Reference Intake (ICMR India 2020).
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        <div style={{
          padding:"10px 18px 16px",
          borderTop:`1px solid ${T.border}`,
          fontSize:11, color:T.muted, lineHeight:1.55,
          background:T.surface2, display:"flex", alignItems:"flex-start", gap:7,
        }}>
          <span style={{color:T.badgeAmberTx, marginTop:1, flexShrink:0, display:"flex"}}><Icon name="alert" size={14}/></span>
          <span>
            <strong>Disclaimer:</strong> Approximate values based on standard serving sizes
            (IFCT 2017, NIN Hyderabad, USDA). Actual values may vary based on cooking method
            and ingredient quality.
          </span>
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
