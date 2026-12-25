import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icons.jsx";

const COLORS = [
  "#FA233B","#FF6482","#FF9F0A","#BF5AF2","#30D158",
  "#FF375F","#FF453A","#64D2FF","#FFD60A","#5E5CE6",
  "#AC8E68","#32ADE6","#FF6961","#FF9F43","#D6336C",
  "#E64980","#AE3EC9","#20C997","#F76707","#FA5252",
];

const ITEM_H = 64;

export default function SpinWheel({ places, T, showThavalam }) {
  const [showWheel,  setShowWheel]  = useState(false);
  const [spinning,   setSpinning]   = useState(false);
  const [offset,     setOffset]     = useState(0);
  const [winner,     setWinner]     = useState(null);
  const [winnerPlace,setWinnerPlace]= useState(null);
  const [showWinner, setShowWinner] = useState(false);
  const [showPlace,  setShowPlace]  = useState(false);
  const [menuImg,    setMenuImg]    = useState(null);
  const animRef  = useRef(null);
  const offsetRef= useRef(0);

  const names  = places.map(p => p.name);
  const count  = names.length;
  const totalH = count * ITEM_H;

  useEffect(() => {
    offsetRef.current = 0;
    setOffset(0);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, [count]);

  if (count === 0) return null;

  const tripled = [...names, ...names, ...names];

  const spin = () => {
    if (spinning) return;
    setWinner(null);
    setShowWinner(false);
    setShowPlace(false);
    setSpinning(true);

    const winnerIdx    = Math.floor(Math.random() * count);
    const loops        = 4 + Math.floor(Math.random() * 3);
    const targetOffset = loops * totalH + winnerIdx * ITEM_H;
    const duration     = 3500;
    const startTime    = performance.now();
    const ease         = t => 1 - Math.pow(1 - t, 3);

    offsetRef.current = 0;
    setOffset(0);

    const animate = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const current  = targetOffset * ease(progress);
      offsetRef.current = current;
      setOffset(current);

      if (progress < 1) {
        animRef.current = requestAnimationFrame(animate);
      } else {
        offsetRef.current = winnerIdx * ITEM_H;
        setOffset(winnerIdx * ITEM_H);
        setSpinning(false);
        const wp = places[winnerIdx];
        setWinner(wp.name);
        setWinnerPlace(wp);
        setTimeout(() => setShowWinner(true), 400);
      }
    };
    animRef.current = requestAnimationFrame(animate);
  };

  const closeAll = () => {
    setShowWheel(false);
    setShowWinner(false);
    setShowPlace(false);
    setMenuImg(null);
    if (animRef.current) cancelAnimationFrame(animRef.current);
  };

  return (
    <>
      <button
        onClick={() => setShowWheel(true)}
        title="Pick a random place to eat"
        aria-label="Pick a random place to eat"
        className="lg-fab"
        style={{
          position:"fixed",
          bottom: showThavalam ? 144 : 84,
          right:20, zIndex:500,
          background:"var(--lg-accent-grad)",
          color:"#fff", borderRadius:50,
          width:52, height:52,
          display:"flex", alignItems:"center", justifyContent:"center",
          cursor:"pointer", touchAction:"manipulation",
          animation:"wheelPulse 2.6s ease-in-out infinite",
        }}
      >
        <Icon name="shuffle" size={21} strokeWidth={2.1} />
      </button>

      {showWheel && !showWinner && !showPlace && createPortal(
        <div className="lg-modal-backdrop" style={{
          position:"fixed", top:0, left:0, right:0, bottom:0,
          zIndex:9999, overflowY:"auto",
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:"20px 16px 40px",
        }}>
          <div className="lg-modal" style={{
            padding:"24px 20px",
            width:"100%", maxWidth:380,
            position:"relative", margin:"auto",
          }}>
            <button
              onClick={closeAll}
              aria-label="Close"
              className="lg-glass-btn"
              style={{
                position:"absolute", top:14, right:14,
                borderRadius:"50%", width:30, height:30, cursor:"pointer",
                display:"flex", alignItems:"center", justifyContent:"center",
                flexShrink:0, color:T.text,
              }}
            >
              <Icon name="close" size={14} />
            </button>

            <div style={{ textAlign:"center", marginBottom:20 }}>
              <div style={{
                width:46, height:46, borderRadius:15, margin:"0 auto 10px",
                background:T.badgeAccentBg, border:`1px solid ${T.badgeAccentBd}`,
                color:T.navy, display:"flex", alignItems:"center", justifyContent:"center",
              }}>
                <Icon name="shuffle" size={22} />
              </div>
              <div style={{ fontSize:19, fontWeight:800, color:T.text, marginBottom:4, letterSpacing:"-0.02em" }}>
                Where to eat?
              </div>
              <div style={{ fontSize:13, color:T.muted }}>
                Spin and let fate decide
              </div>
            </div>

            <div style={{
              position:"relative", borderRadius:18, overflow:"hidden",
              height:ITEM_H * 5, border:`1.5px solid ${T.border}`,
              boxShadow:"inset 0 0 30px rgba(0,0,0,.22)",
              background:T.surface2, marginBottom:20,
            }}>
              <div style={{
                position:"absolute", width:"100%",
                transform:`translateY(calc(-${offset % totalH}px + ${ITEM_H * 2}px))`,
                willChange:"transform",
              }}>
                {tripled.map((name, i) => {
                  const origIdx = i % count;
                  return (
                    <div key={i} style={{
                      height:ITEM_H,
                      display:"flex", alignItems:"center", justifyContent:"center",
                      padding:"0 16px",
                      borderBottom:`1px solid ${T.border}`,
                      background:COLORS[origIdx % COLORS.length] + "16",
                    }}>
                      <div style={{ display:"flex", alignItems:"center", gap:10, width:"100%", justifyContent:"center" }}>
                        <div style={{ width:9, height:9, borderRadius:"50%", flexShrink:0, background:COLORS[origIdx % COLORS.length] }}/>
                        <span style={{ fontSize:15, fontWeight:700, color:T.text, textAlign:"center", lineHeight:1.3 }}>
                          {name}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={{ position:"absolute", top:0, left:0, right:0, height:ITEM_H*1.5, pointerEvents:"none", background:"linear-gradient(to bottom, var(--lg-modal-fade), transparent)", zIndex:2 }}/>
              <div style={{ position:"absolute", bottom:0, left:0, right:0, height:ITEM_H*1.5, pointerEvents:"none", background:"linear-gradient(to top, var(--lg-modal-fade), transparent)", zIndex:2 }}/>

              <div style={{ position:"absolute", zIndex:3, top:"50%", transform:"translateY(-50%)", left:0, right:0, height:ITEM_H, border:`2px solid ${T.navy}`, borderLeft:"none", borderRight:"none", pointerEvents:"none", boxShadow:`inset 0 0 20px ${T.navy}20` }}/>
              <div style={{ position:"absolute", zIndex:3, top:"50%", transform:"translateY(-50%)", left:0, width:4, height:ITEM_H, background:T.navy }}/>
              <div style={{ position:"absolute", zIndex:3, top:"50%", transform:"translateY(-50%)", right:0, width:4, height:ITEM_H, background:T.navy }}/>
            </div>

            <button onClick={spin} disabled={spinning} className={spinning ? "lg-glass-btn" : "lg-chip-active"} style={{
              width:"100%", borderRadius:14, padding:"13px", fontSize:15.5, fontWeight:800,
              cursor:spinning?"default":"pointer",
              color:spinning?T.muted:"#fff",
              display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            }}>
              <Icon name={spinning ? "spin" : "shuffle"} size={17} />
              <span>{spinning ? "Spinning…" : "Spin"}</span>
            </button>
          </div>
        </div>,
        document.body
      )}

      {showWinner && !showPlace && winner && createPortal(
        <div className="lg-modal-backdrop" style={{
          position:"fixed", top:0, left:0, right:0, bottom:0,
          zIndex:10000,
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:"20px 16px 40px", overflowY:"auto",
        }}>
          <div className="lg-modal" style={{
            padding:28, width:"100%", maxWidth:340,
            textAlign:"center", margin:"auto", position:"relative",
          }}>
            <button onClick={closeAll} aria-label="Close" className="lg-glass-btn" style={{
              position:"absolute", top:14, right:14,
              borderRadius:"50%", width:30, height:30, cursor:"pointer",
              display:"flex", alignItems:"center", justifyContent:"center", color:T.text,
            }}>
              <Icon name="close" size={14} />
            </button>

            <div style={{
              width:58, height:58, borderRadius:18, margin:"0 auto 14px",
              background:"var(--lg-accent-grad)", color:"#fff",
              boxShadow:"0 10px 26px -4px var(--lg-accent-glow)",
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>
              <Icon name="sparkles" size={28} />
            </div>
            <div style={{ fontSize:13, color:T.muted, marginBottom:8, fontWeight:600 }}>
              Today you're going to…
            </div>
            <div style={{ fontSize:25, fontWeight:900, color:T.text, marginBottom:24, lineHeight:1.2, letterSpacing:"-0.02em" }}>
              {winner}
            </div>
            <button
              onClick={() => { setShowWinner(false); setShowPlace(true); }}
              className="lg-chip-active"
              style={{
                width:"100%", borderRadius:14, padding:"13px", fontSize:15, fontWeight:800,
                cursor:"pointer", marginBottom:10,
                display:"flex", alignItems:"center", justifyContent:"center", gap:7,
              }}
            >
              <Icon name="mess" size={16} />
              <span>View Details</span>
            </button>
            <button
              onClick={() => { setShowWinner(false); setShowWheel(true); }}
              className="lg-glass-btn"
              style={{
                width:"100%", borderRadius:14, padding:"10px", fontSize:14, fontWeight:600,
                cursor:"pointer", color:T.muted,
              }}
            >
              Spin again
            </button>
          </div>
        </div>,
        document.body
      )}

      {showPlace && winnerPlace && createPortal(
        <div className="lg-modal-backdrop" style={{
          position:"fixed", top:0, left:0, right:0, bottom:0,
          zIndex:10000,
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:"20px 16px 40px", overflowY:"auto",
        }}>
          <div className="lg-modal" style={{
            width:"100%", maxWidth:380,
            margin:"auto", overflow:"hidden", position:"relative",
          }}>
            <button onClick={closeAll} aria-label="Close" style={{
              position:"absolute", top:14, right:14, zIndex:10,
              background:"rgba(0,0,0,0.28)", color:"#fff",
              border:"1px solid rgba(255,255,255,0.3)", borderRadius:"50%",
              width:30, height:30, cursor:"pointer",
              backdropFilter:"blur(10px)", WebkitBackdropFilter:"blur(10px)",
              display:"flex", alignItems:"center", justifyContent:"center",
            }}>
              <Icon name="close" size={14} />
            </button>

            <div style={{
              background:"var(--lg-accent-grad)",
              padding:"24px 20px 20px",
              borderBottom:"1px solid rgba(255,255,255,0.22)",
            }}>
              <div style={{
                width:42, height:42, borderRadius:13, marginBottom:10,
                background:"rgba(255,255,255,0.2)", border:"1px solid rgba(255,255,255,0.28)",
                color:"#fff", display:"flex", alignItems:"center", justifyContent:"center",
              }}>
                <Icon name="food" size={20} />
              </div>
              <div style={{ fontSize:22, fontWeight:800, color:"#fff", marginBottom:6, lineHeight:1.2, paddingRight:32, letterSpacing:"-0.02em" }}>
                {winnerPlace.name}
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
                <span style={{
                  background:"rgba(255,255,255,.22)", color:"#fff",
                  border:"1px solid rgba(255,255,255,.25)",
                  fontSize:11, fontWeight:700, padding:"3px 10px",
                  borderRadius:999, textTransform:"uppercase", letterSpacing:.6,
                }}>
                  {winnerPlace.type}
                </span>
                {winnerPlace.delivery && (
                  <span style={{
                    background:"rgba(255,255,255,.22)", color:"#fff",
                    border:"1px solid rgba(255,255,255,.25)",
                    fontSize:11, fontWeight:700, padding:"3px 10px", borderRadius:999,
                    display:"inline-flex", alignItems:"center", gap:5,
                  }}>
                    <Icon name="truck" size={12} /> Delivery
                  </span>
                )}
              </div>
            </div>

            <div style={{ padding:"18px 20px" }}>
              {winnerPlace.description && (
                <p style={{ fontSize:14, color:T.muted, lineHeight:1.6, margin:"0 0 16px" }}>
                  {winnerPlace.description}
                </p>
              )}

              <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
                {winnerPlace.phone && (
                  <a href={`tel:${winnerPlace.phone}`} className="lg-panel" style={{
                    display:"flex", alignItems:"center", gap:10,
                    padding:"11px 14px", borderRadius:14,
                    textDecoration:"none", color:T.text,
                  }}>
                    <span style={{ color:T.navy, display:"flex" }}><Icon name="contact" size={16}/></span>
                    <div>
                      <div style={{ fontSize:11, color:T.muted, fontWeight:600, textTransform:"uppercase", letterSpacing:.5 }}>Phone</div>
                      <div style={{ fontSize:14, fontWeight:700, color:T.navy }}>{winnerPlace.phone}</div>
                    </div>
                  </a>
                )}

                {winnerPlace.mapLink && (
                  <a href={winnerPlace.mapLink} target="_blank" rel="noopener noreferrer" className="lg-panel" style={{
                    display:"flex", alignItems:"center", gap:10,
                    padding:"11px 14px", borderRadius:14,
                    textDecoration:"none", color:T.text,
                  }}>
                    <span style={{ color:"#30d158", display:"flex" }}><Icon name="mapPin" size={16}/></span>
                    <div>
                      <div style={{ fontSize:11, color:T.muted, fontWeight:600, textTransform:"uppercase", letterSpacing:.5 }}>Location</div>
                      <div style={{ fontSize:14, fontWeight:700, color:"#30d158" }}>Open in Maps →</div>
                    </div>
                  </a>
                )}
              </div>

              {(winnerPlace.menuImages||[]).length > 0 && (
                <div style={{ marginTop:16 }}>
                  <div style={{ fontSize:11, fontWeight:700, color:T.muted, textTransform:"uppercase", letterSpacing:.8, marginBottom:10, display:"flex", alignItems:"center", gap:5 }}>
                    <Icon name="clipboard" size={13}/> Menu
                  </div>
                  <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
                    {winnerPlace.menuImages.map((url, i) => (
                      <img key={i} src={url} alt={`Menu ${i+1}`}
                        onClick={() => setMenuImg(url)}
                        style={{
                          height:80, width:"auto", objectFit:"cover",
                          borderRadius:10, border:`1px solid ${T.border}`,
                          cursor:"pointer",
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}

              <div style={{ display:"flex", gap:8, marginTop:20 }}>
                <button
                  onClick={() => { setShowPlace(false); setShowWinner(true); }}
                  className="lg-glass-btn"
                  style={{
                    flex:1, borderRadius:14, padding:"11px", fontSize:13, fontWeight:600,
                    cursor:"pointer", color:T.muted, display:"flex", alignItems:"center", justifyContent:"center", gap:4,
                  }}
                >
                  <Icon name="chevLeft" size={14}/> Back
                </button>
                <button
                  onClick={closeAll}
                  className="lg-chip-active"
                  style={{
                    flex:2, borderRadius:14, padding:"11px", fontSize:14, fontWeight:800,
                    cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:6,
                  }}
                >
                  <Icon name="check" size={15}/> Let's eat
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}

      {menuImg && createPortal(
        <div onClick={() => setMenuImg(null)} className="lg-modal-backdrop" style={{
          position:"fixed", top:0, left:0, right:0, bottom:0,
          background:"rgba(0,0,0,.9)", zIndex:20000,
          display:"flex", alignItems:"center", justifyContent:"center",
          padding:16, cursor:"pointer",
        }}>
          <img src={menuImg} alt="Menu" style={{ maxWidth:"100%", maxHeight:"90vh", borderRadius:14, objectFit:"contain" }}/>
        </div>,
        document.body
      )}

      <style>{`
        @keyframes wheelPulse {
          0%,100% { box-shadow: inset 0 1.5px 0 rgba(255,255,255,.42), 0 8px 24px var(--lg-accent-glow); }
          50%      { box-shadow: inset 0 1.5px 0 rgba(255,255,255,.52), 0 10px 34px var(--lg-accent-glow); }
        }
      `}</style>
    </>
  );
}
