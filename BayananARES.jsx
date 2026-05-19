import { useState, useEffect } from "react";

// ─── CONSTANTS & DATA ─────────────────────────────────────────────────────────
const SEVERITY_COLOR = { Critical:"#ff1744", High:"#ff6d00", Medium:"#ffc400", Low:"#00e676" };
const STATUS_COLOR   = { Active:"#ff1744", Responding:"#ff9800", Monitoring:"#29b6f6", Resolved:"#4caf50", Pending:"#ce93d8" };
const TYPE_ICON = { Flood:"🌊", Fire:"🔥", Earthquake:"🌍", Typhoon:"🌀", Landslide:"⛰️", Other:"⚠️" };

const INITIAL_INCIDENTS = [
  { id:1, type:"Fire",       severity:"Critical", location:"Sitio Malaya, Purok 2",   lat:14.405, lng:121.038, time:"09:02 AM", status:"Responding", reporter:"Maria Santos",   desc:"House fire spreading to adjacent structures. Three families affected.",       verified:true  },
  { id:2, type:"Flood",      severity:"High",     location:"Purok 3 near the creek",  lat:14.402, lng:121.042, time:"08:14 AM", status:"Active",     reporter:"Juan Dela Cruz", desc:"Waist-deep flooding near the creek. Several families stranded on rooftops.",  verified:true  },
  { id:3, type:"Earthquake", severity:"Medium",   location:"Brgy Hall Area",           lat:14.399, lng:121.044, time:"07:50 AM", status:"Monitoring", reporter:"System Alert",   desc:"Magnitude 4.2 tremor detected. Inspect buildings for structural damage.",      verified:true  },
  { id:4, type:"Typhoon",    severity:"High",     location:"Coastal Bayanan",          lat:14.408, lng:121.035, time:"06:30 AM", status:"Active",     reporter:"PAGASA Feed",   desc:"Signal No. 2. Strong winds and heavy rainfall expected until evening.",         verified:true  },
  { id:5, type:"Landslide",  severity:"Low",      location:"Hillside Purok 6",         lat:14.394, lng:121.048, time:"10:15 AM", status:"Resolved",   reporter:"Ben Aquino",    desc:"Minor soil movement on the slope. Road partially blocked but passable.",       verified:true  },
  { id:6, type:"Flood",      severity:"High",     location:"Purok 5, Lower Bayanan",   lat:14.397, lng:121.040, time:"11:00 AM", status:"Pending",    reporter:"Rosa Mendoza",  desc:"Rising water level inside our home. Kids and elderly need to be evacuated.",   verified:false },
];

const EVACUATION_CENTERS = [
  { id:1, name:"Bayanan Elementary School",        capacity:500, current:312, status:"Open",     distance:"0.3 km", coords:"14.401, 121.043" },
  { id:2, name:"Brgy Bayanan Multi-Purpose Hall",  capacity:200, current:185, status:"Near Full", distance:"0.1 km", coords:"14.400, 121.041" },
  { id:3, name:"St. Michael Parish Gymnasium",     capacity:350, current:40,  status:"Open",     distance:"0.7 km", coords:"14.406, 121.037" },
];

const FAMILY_MEMBERS = [
  { id:1, name:"Ana (Wife)",    status:"Safe",    location:"Evacuation Center 1",      lastUpdate:"2 min ago",  icon:"👩" },
  { id:2, name:"Nico (Son)",    status:"Safe",    location:"Bayanan Elementary School", lastUpdate:"5 min ago",  icon:"👦" },
  { id:3, name:"Lola Rosa",     status:"Unknown", location:"Last seen: Home",           lastUpdate:"45 min ago", icon:"👵" },
  { id:4, name:"Kuya Dong",     status:"Safe",    location:"Work – Muntinlupa City",    lastUpdate:"12 min ago", icon:"👨" },
];

const RESPONDERS = [
  { id:1, name:"BFP Team Alpha",    type:"Fire Brigade",    status:"On Scene", incident:"Fire – Sitio Malaya",  eta:"—" },
  { id:2, name:"BDRRMC Unit 1",     type:"Rescue Team",     status:"En Route", incident:"Flood – Purok 3",      eta:"4 min" },
  { id:3, name:"Barangay Tanod 3",  type:"Barangay Watch",  status:"Standby",  incident:"—",                    eta:"—" },
  { id:4, name:"Medical Response",  type:"Health Team",     status:"En Route", incident:"Fire – Sitio Malaya",  eta:"6 min" },
];

const INITIAL_ALERTS = [
  { id:1, time:"10:22 AM", msg:"🚨 CRITICAL: Fire at Sitio Malaya. Evacuate Zone B immediately. Responders dispatched.",     urgency:"critical" },
  { id:2, time:"09:45 AM", msg:"⚠️ HIGH: Flood water rising in Purok 3. Residents advised to proceed to EC-1.",              urgency:"high"     },
  { id:3, time:"08:00 AM", msg:"📢 INFO: BDRRMC rescue teams deployed to coastal area. Stay indoors if possible.",            urgency:"info"     },
  { id:4, time:"06:30 AM", msg:"🌀 TYPHOON: Signal No. 2 raised for Muntinlupa. Prepare emergency kits. Monitor updates.",    urgency:"high"     },
];

// Software & Hardware requirements tables (from capstone)
const SW_REQUIREMENTS = [
  { sw:"Node.js (v18+)",         purpose:"Server-side runtime environment for the backend application logic" },
  { sw:"Express.js",             purpose:"Backend framework for handling API routes and HTTP requests" },
  { sw:"MySQL / XAMPP",          purpose:"Relational database management system for storing all system data" },
  { sw:"HTML5 / CSS3 / JS",      purpose:"Frontend markup, styling, and interactivity of the web application" },
  { sw:"Leaflet.js / Google Maps API", purpose:"Geolocation mapping and GPS-based incident location display" },
  { sw:"Firebase / Socket.IO",   purpose:"Real-time notifications and live data push to connected clients" },
  { sw:"Browser LocalStorage",   purpose:"Offline report persistence when internet connectivity is unavailable" },
  { sw:"VS Code / Git",          purpose:"Development environment and version control for collaborative coding" },
];

const HW_REQUIREMENTS = [
  { hw:"Developer Laptop/PC",         purpose:"Development workstation with minimum 8GB RAM, i5/Ryzen 5 processor" },
  { hw:"GPS-enabled Smartphone",      purpose:"User device for accessing the web app and capturing geolocation data" },
  { hw:"Web Server (Cloud/Local)",    purpose:"Hosts the Node.js backend and serves the web application to users" },
  { hw:"Internet Router / Mobile Data", purpose:"Network connectivity required for real-time reporting and alerts" },
];

// ─── MINI MAP ─────────────────────────────────────────────────────────────────
function MiniMap({ incidents, selected, onSelect, height = 280 }) {
  const B = { minLat:14.390, maxLat:14.412, minLng:121.030, maxLng:121.055 };
  const toX = lng => ((lng - B.minLng) / (B.maxLng - B.minLng)) * 560 + 20;
  const toY = lat => ((B.maxLat - lat) / (B.maxLat - B.minLat)) * (height - 30) + 15;

  return (
    <svg viewBox={`0 0 600 ${height}`} style={{ width:"100%", display:"block", borderRadius:10, background:"linear-gradient(160deg,#071525 0%,#0d2035 100%)" }}>
      {[0,1,2,3].map(i=><line key={`h${i}`} x1="20" y1={15+i*((height-30)/3)} x2="580" y2={15+i*((height-30)/3)} stroke="#ffffff06" strokeWidth="1"/>)}
      {[0,1,2,3,4].map(i=><line key={`v${i}`} x1={20+i*140} y1="15" x2={20+i*140} y2={height-15} stroke="#ffffff06" strokeWidth="1"/>)}
      {/* Roads */}
      <path d="M 20 145 Q 180 130 300 145 Q 420 160 580 138" stroke="#ffffff12" strokeWidth="9" fill="none" strokeLinecap="round"/>
      <path d="M 295 15 Q 305 145 290 285" stroke="#ffffff10" strokeWidth="6" fill="none"/>
      <path d="M 20 210 Q 200 200 300 210 Q 430 220 580 205" stroke="#ffffff08" strokeWidth="4" fill="none"/>
      {/* Brgy Hall */}
      <rect x="262" y="130" width="76" height="22" rx="5" fill="#ffffff0d" stroke="#ffffff15" strokeWidth="1"/>
      <text x="300" y="145" textAnchor="middle" fill="#ffffff50" fontSize="9" fontFamily="sans-serif">Brgy Hall</text>
      {/* Evacuation markers */}
      {EVACUATION_CENTERS.map((ec,i)=>{
        const xs=[110,290,460]; const ys=[height-22, height-22, height-22];
        return <g key={ec.id}>
          <circle cx={xs[i]} cy={ys[i]-4} r="6" fill="#00bcd420" stroke="#00bcd4" strokeWidth="1.5"/>
          <text x={xs[i]} y={ys[i]-1} textAnchor="middle" fontSize="7" fill="#00bcd4">⛺</text>
        </g>;
      })}
      {/* Incident pins */}
      {incidents.map(inc=>{
        const x=toX(inc.lng), y=toY(inc.lat);
        const col = SEVERITY_COLOR[inc.severity]||"#fff";
        const isSel = selected?.id===inc.id;
        return <g key={inc.id} onClick={()=>onSelect(inc)} style={{cursor:"pointer"}}>
          {isSel && <circle cx={x} cy={y} r="20" fill={col} opacity="0.15"><animate attributeName="r" values="16;24;16" dur="1.6s" repeatCount="indefinite"/></circle>}
          <circle cx={x} cy={y} r={isSel?13:10} fill={col} opacity="0.92" stroke="#071525" strokeWidth="2"/>
          <text x={x} y={y+4} textAnchor="middle" fontSize={isSel?11:9}>{TYPE_ICON[inc.type]}</text>
        </g>;
      })}
      <text x="578" y={height-4} textAnchor="end" fill="#ffffff25" fontSize="8" fontFamily="sans-serif">Barangay Bayanan © BayananARES</text>
    </svg>
  );
}

// ─── SEVERITY BADGE ───────────────────────────────────────────────────────────
const Badge = ({label, color, size=11}) => (
  <span style={{background:`${color}25`, color, border:`1px solid ${color}50`, padding:`2px ${size===11?8:10}px`, borderRadius:20, fontSize:size, fontWeight:600, whiteSpace:"nowrap"}}>{label}</span>
);

// ─── SHARED STYLES ────────────────────────────────────────────────────────────
const card  = (extra={}) => ({background:"#0a1929cc", border:"1px solid #1e3a5f", borderRadius:12, padding:14, ...extra});
const input = {width:"100%", background:"#071525", border:"1px solid #1e3a5f", borderRadius:8, color:"#d0e8ff", padding:"9px 12px", fontSize:13, outline:"none", boxSizing:"border-box", fontFamily:"inherit"};
const lbl   = {display:"block", fontSize:10, color:"#4a7ca8", marginBottom:4, textTransform:"uppercase", letterSpacing:.8};
const btn   = (bg="#0d2d4a", col="#29b6f6", bdr="#29b6f630") => ({padding:"9px 16px", borderRadius:8, cursor:"pointer", fontSize:13, background:bg, color:col, border:`1px solid ${bdr}`, fontFamily:"inherit", transition:"opacity .15s", fontWeight:600});

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
function LoginScreen({ onLogin }) {
  const [role, setRole] = useState("resident");
  const [user, setUser] = useState(""); const [pass, setPass] = useState("");
  const roles = [
    {id:"resident",  label:"Resident",  icon:"👤", hint:"juan / 1234"},
    {id:"responder", label:"Responder", icon:"🚒", hint:"responder / 1234"},
    {id:"admin",     label:"Admin",     icon:"🛡️", hint:"admin / 1234"},
  ];
  const creds = { resident:{u:"juan",pass:"1234"}, responder:{u:"responder",pass:"1234"}, admin:{u:"admin",pass:"1234"} };
  const [err, setErr] = useState("");
  const doLogin = () => {
    const c = creds[role];
    if(user===c.u && pass===c.pass) onLogin(role);
    else setErr("Incorrect credentials. See hint below.");
  };
  return (
    <div style={{minHeight:"100vh", background:"#060e18", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24, fontFamily:"'Sora',sans-serif"}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap');*{box-sizing:border-box}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}`}</style>
      <div style={{width:"100%", maxWidth:380, animation:"fadeUp .4s ease"}}>
        {/* Logo */}
        <div style={{textAlign:"center", marginBottom:28}}>
          <div style={{width:64,height:64,borderRadius:"50%",background:"linear-gradient(135deg,#e53935,#ff5722)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:28,margin:"0 auto 12px",boxShadow:"0 0 32px #e5393560"}}>🛡️</div>
          <div style={{fontSize:22,fontWeight:800,color:"#fff",letterSpacing:-0.5}}>BayananARES</div>
          <div style={{fontSize:12,color:"#4a7ca8",marginTop:2}}>Automated Response & Emergency System</div>
          <div style={{fontSize:11,color:"#2e5478",marginTop:4}}>Barangay Bayanan · Muntinlupa City</div>
        </div>
        {/* Role selector */}
        <div style={{display:"flex",gap:8,marginBottom:18}}>
          {roles.map(r=>(
            <button key={r.id} onClick={()=>{setRole(r.id);setErr("");}} style={{flex:1,padding:"10px 4px",borderRadius:10,cursor:"pointer",border:`1.5px solid ${role===r.id?"#29b6f6":"#1e3a5f"}`,background:role===r.id?"#0d2d4a":"#0a192950",color:role===r.id?"#29b6f6":"#4a7ca8",fontFamily:"inherit",transition:"all .2s",fontSize:11}}>
              <div style={{fontSize:18}}>{r.icon}</div>
              <div style={{marginTop:2,fontWeight:role===r.id?700:400}}>{r.label}</div>
            </button>
          ))}
        </div>
        {/* Form */}
        <div style={{background:"#0a1929", border:"1px solid #1e3a5f", borderRadius:14, padding:18, display:"flex", flexDirection:"column", gap:12}}>
          <div><label style={lbl}>Username</label><input style={input} value={user} onChange={e=>setUser(e.target.value)} placeholder={creds[role].u}/></div>
          <div><label style={lbl}>Password</label><input style={input} type="password" value={pass} onChange={e=>setPass(e.target.value)} placeholder="••••" onKeyDown={e=>e.key==="Enter"&&doLogin()}/></div>
          {err && <div style={{fontSize:12,color:"#ff5252",background:"#ff000015",padding:"6px 10px",borderRadius:6}}>{err}</div>}
          <div style={{fontSize:11,color:"#2e5478"}}>Hint: <span style={{color:"#4a7ca8"}}>{roles.find(r=>r.id===role)?.hint}</span></div>
          <button onClick={doLogin} style={{...btn("linear-gradient(90deg,#1565c0,#0288d1)","#fff","none"), width:"100%", fontSize:14, padding:"11px"}}>
            Sign In →
          </button>
        </div>
        <div style={{textAlign:"center",fontSize:10,color:"#1e3a5f",marginTop:16}}>PAMANTASAN NG LUNGSOD NG MUNTINLUPA · BSIT Capstone 2026</div>
      </div>
    </div>
  );
}

// ─── RESIDENT APP ─────────────────────────────────────────────────────────────
function ResidentApp({ onLogout }) {
  const [tab, setTab]           = useState("dashboard");
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [alerts, setAlerts]     = useState(INITIAL_ALERTS);
  const [selInc, setSelInc]     = useState(INITIAL_INCIDENTS[0]);
  const [family, setFamily]     = useState(FAMILY_MEMBERS);
  const [toast, setToast]       = useState(null);
  const [form, setForm]         = useState({type:"Flood",severity:"Medium",desc:""});
  const [locating, setLocating] = useState(false);
  const [located, setLocated]   = useState(false);
  const [rescueState, setRescueState] = useState("idle"); // idle | pending | confirmed
  const [newMember, setNewMember] = useState("");
  const [pulse, setPulse]       = useState(false);

  useEffect(()=>{ const t=setInterval(()=>setPulse(p=>!p),900); return()=>clearInterval(t); },[]);

  const toast$ = (msg,type="ok") => { setToast({msg,type}); setTimeout(()=>setToast(null),3200); };

  const submitReport = () => {
    if(!form.desc.trim()){ toast$("Please add a description.","err"); return; }
    if(!located){ toast$("Please capture your location first.","err"); return; }
    const newInc = { id:Date.now(), type:form.type, severity:form.severity, location:"Your Location, Bayanan", lat:14.401, lng:121.041, time:new Date().toLocaleTimeString("en-PH",{hour:"2-digit",minute:"2-digit"}), status:"Pending", reporter:"You (Resident)", desc:form.desc, verified:false };
    setIncidents(p=>[newInc,...p]);
    setAlerts(p=>[{id:Date.now(), time:newInc.time, msg:`📋 NEW REPORT: ${form.type} at your location. Severity: ${form.severity}. Awaiting admin verification.`, urgency:form.severity==="Critical"||form.severity==="High"?"high":"info"}, ...p]);
    setForm({type:"Flood",severity:"Medium",desc:""}); setLocated(false); setTab("dashboard");
    toast$("✅ Report submitted! Admin will verify shortly.");
  };

  const TABS = [
    {id:"dashboard",icon:"🗺️",label:"Map"},
    {id:"report",   icon:"📋",label:"Report"},
    {id:"alerts",   icon:"🔔",label:"Alerts"},
    {id:"evacuation",icon:"🏕️",label:"Evacuate"},
    {id:"family",   icon:"👨‍👩‍👧",label:"Family"},
  ];

  return (
    <Shell onLogout={onLogout} roleLabel="Resident" roleColor="#29b6f6" toast={toast}>
      <div style={{flex:1,overflowY:"auto",padding:"14px 14px 72px"}}>

        {tab==="dashboard" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            {/* Banner */}
            <div style={{background:"#b7000018",border:"1px solid #b7000050",borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:20}}>🚨</span>
              <div><div style={{fontSize:12,fontWeight:700,color:"#ff5252"}}>ACTIVE EMERGENCY</div><div style={{fontSize:11,color:"#ff8a80"}}>Fire at Sitio Malaya — Responders On Scene</div></div>
              <div style={{marginLeft:"auto",fontSize:10,color:"#ff525260",animation:pulse?"none":"none"}}>NOW</div>
            </div>
            {/* Stat chips */}
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8}}>
              {[["🔴","Active",incidents.filter(i=>i.status==="Active").length,"#ff4444"],["🟠","Responding",incidents.filter(i=>i.status==="Responding").length,"#ff9800"],["🟢","Resolved",incidents.filter(i=>i.status==="Resolved").length,"#4caf50"]].map(([icon,lab,val,col])=>(
                <div key={lab} style={{background:"#0a192980",border:`1px solid ${col}25`,borderRadius:10,padding:"10px 6px",textAlign:"center"}}>
                  <div style={{fontSize:16}}>{icon}</div><div style={{fontSize:22,fontWeight:800,color:col}}>{val}</div><div style={{fontSize:10,color:"#4a7ca8"}}>{lab}</div>
                </div>
              ))}
            </div>
            {/* Map */}
            <div style={{border:"1px solid #1e3a5f",borderRadius:12,overflow:"hidden"}}>
              <div style={{background:"#0a1929",padding:"7px 12px",display:"flex",justifyContent:"space-between",fontSize:11,color:"#4a7ca8"}}>
                <span>📍 LIVE INCIDENT MAP · BAYANAN</span><span style={{color:"#29b6f6"}}>{incidents.length} incidents</span>
              </div>
              <MiniMap incidents={incidents} selected={selInc} onSelect={setSelInc}/>
            </div>
            {/* Selected detail */}
            {selInc && (
              <div style={{...card(), borderColor:`${SEVERITY_COLOR[selInc.severity]}35`, animation:"fadeUp .2s ease"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}><span style={{fontSize:24}}>{TYPE_ICON[selInc.type]}</span><div><div style={{fontWeight:700,fontSize:14}}>{selInc.type} Incident</div><div style={{fontSize:11,color:"#4a7ca8"}}>{selInc.location}</div></div></div>
                  <div style={{display:"flex",gap:5,flexWrap:"wrap",justifyContent:"flex-end"}}><Badge label={selInc.severity} color={SEVERITY_COLOR[selInc.severity]}/><Badge label={selInc.status} color={STATUS_COLOR[selInc.status]}/></div>
                </div>
                <div style={{fontSize:12,color:"#90b8d8",lineHeight:1.65,marginBottom:10}}>{selInc.desc}</div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#2e5478"}}>
                  <span>👤 {selInc.reporter}</span><span>⏱ {selInc.time}</span><span>{selInc.verified?"✅ Verified":"⏳ Pending"}</span>
                </div>
              </div>
            )}
            {/* Incident list */}
            <div style={{fontSize:10,color:"#2e5478",letterSpacing:.8}}>ALL INCIDENTS</div>
            {incidents.map((inc,i)=>(
              <div key={inc.id} onClick={()=>setSelInc(inc)} style={{...card({padding:"10px 12px"}), borderColor:selInc?.id===inc.id?`${SEVERITY_COLOR[inc.severity]}50`:"#1e3a5f", background:selInc?.id===inc.id?"#0d2d4a":"#0a192940", cursor:"pointer", display:"flex", gap:10, alignItems:"center"}}>
                <span style={{fontSize:22,flexShrink:0}}>{TYPE_ICON[inc.type]}</span>
                <div style={{flex:1,minWidth:0}}>
                  <div style={{display:"flex",justifyContent:"space-between"}}><span style={{fontWeight:600,fontSize:13}}>{inc.type}</span><Badge label={inc.severity} color={SEVERITY_COLOR[inc.severity]} size={10}/></div>
                  <div style={{fontSize:11,color:"#4a7ca8",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{inc.location}</div>
                </div>
                <div style={{width:8,height:8,borderRadius:"50%",background:STATUS_COLOR[inc.status],flexShrink:0}}/>
              </div>
            ))}
          </div>
        )}

        {tab==="report" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{fontSize:16,fontWeight:700}}>📋 Submit Incident Report</div>
            <div style={card()}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:12}}>
                <div><label style={lbl}>Disaster Type</label>
                  <select style={{...input}} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
                    {Object.keys(TYPE_ICON).map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
                <div><label style={lbl}>Severity Level</label>
                  <select style={{...input}} value={form.severity} onChange={e=>setForm(f=>({...f,severity:e.target.value}))}>
                    {["Low","Medium","High","Critical"].map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
              </div>
              <div style={{marginBottom:12}}><label style={lbl}>Description</label>
                <textarea style={{...input,minHeight:80,resize:"vertical"}} placeholder="Describe the situation clearly…" value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))}/>
              </div>
              {/* Severity preview */}
              <div style={{background:`${SEVERITY_COLOR[form.severity]}15`,border:`1px solid ${SEVERITY_COLOR[form.severity]}30`,borderRadius:8,padding:"8px 12px",fontSize:12,marginBottom:12}}>
                <span style={{color:SEVERITY_COLOR[form.severity],fontWeight:700}}>AUTO-DETECTED SEVERITY: {form.severity.toUpperCase()}</span>
                <span style={{color:"#4a7ca8",marginLeft:8}}>— System rule-based classification</span>
              </div>
              <button onClick={()=>{ setLocating(true); setTimeout(()=>{ setLocating(false); setLocated(true); },1800); }} style={{...btn(located?"#1b5e2040":"#0a1929",located?"#4caf50":"#29b6f6",located?"#4caf5040":"#29b6f630"),width:"100%",marginBottom:10}}>
                {locating?"📡 Acquiring GPS signal…":located?"✅ GPS Location Captured":"📍 Capture My Location (GPS)"}
              </button>
              <div style={{display:"flex",gap:10}}>
                <button style={{...btn("#071525","#ff5252","#ff525230"),flex:1}} onClick={()=>setTab("dashboard")}>Cancel</button>
                <button style={{...btn("linear-gradient(90deg,#c62828,#e53935)","#fff","none"),flex:2,fontSize:14}} onClick={submitReport}>🚨 Submit Report</button>
              </div>
            </div>

            {/* SOS Rescue */}
            <div style={{...card({borderColor:"#b7000040"})}}>
              <div style={{fontWeight:700,marginBottom:6,fontSize:14,display:"flex",alignItems:"center",gap:8}}>🆘 Request Rescue Assistance</div>
              <div style={{fontSize:12,color:"#90b8d8",marginBottom:12,lineHeight:1.6}}>Immediately alerts all available responders with your GPS coordinates for priority rescue dispatch.</div>
              {rescueState==="confirmed" ? (
                <div style={{background:"#1b5e2030",border:"1px solid #4caf5060",borderRadius:10,padding:14,textAlign:"center"}}>
                  <div style={{fontSize:24}}>✅</div><div style={{color:"#4caf50",fontWeight:700,fontSize:14}}>Rescue Team Confirmed</div>
                  <div style={{fontSize:12,color:"#81c784"}}>BDRRMC Unit 1 · ETA ~8 minutes</div>
                </div>
              ) : rescueState==="pending" ? (
                <div style={{textAlign:"center",color:"#ff9800",fontSize:13,padding:10}}>
                  <div style={{width:22,height:22,border:"2px solid #ff9800",borderTopColor:"transparent",borderRadius:"50%",animation:"spin 1s linear infinite",margin:"0 auto 8px"}}/>Contacting responders…
                </div>
              ) : (
                <button onClick={()=>{ setRescueState("pending"); toast$("🆘 Rescue request sent!"); setTimeout(()=>setRescueState("confirmed"),3000); }} style={{...btn("linear-gradient(90deg,#7f0000,#b71c1c)","#fff","none"),width:"100%",fontSize:14,padding:12}}>
                  🆘 SEND RESCUE REQUEST
                </button>
              )}
            </div>
          </div>
        )}

        {tab==="alerts" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:16,fontWeight:700}}>🔔 Real-Time Alerts</div>
              <Badge label={`${alerts.length} Active`} color="#ff5252"/>
            </div>
            {alerts.map((a,i)=>(
              <div key={a.id} style={{...card({borderLeft:`4px solid ${a.urgency==="critical"?"#ff1744":a.urgency==="high"?"#ff6d00":"#29b6f6"}`, borderColor:a.urgency==="critical"?"#ff174430":a.urgency==="high"?"#ff6d0025":"#1e3a5f", background:a.urgency==="critical"?"#ff000010":a.urgency==="high"?"#ff6d0008":"#0a192980"})}}>
                <div style={{fontSize:11,color:"#2e5478",marginBottom:5}}>⏱ {a.time}</div>
                <div style={{fontSize:13,lineHeight:1.6}}>{a.msg}</div>
              </div>
            ))}
          </div>
        )}

        {tab==="evacuation" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>🏕️ Evacuation Centers</div>
            <div style={{...card({borderColor:"#29b6f625"}),fontSize:12,color:"#29b6f6"}}>📍 Centers below are sorted by distance from your location. Routes use GPS navigation.</div>
            {EVACUATION_CENTERS.map((ec,i)=>{
              const fill=ec.current/ec.capacity;
              const col=fill>.9?"#ff5252":fill>.6?"#ff9800":"#4caf50";
              return (
                <div key={ec.id} style={card()}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10}}>
                    <div><div style={{fontWeight:700,fontSize:14}}>{ec.name}</div><div style={{fontSize:11,color:"#4a7ca8"}}>📍 {ec.distance} · GPS: {ec.coords}</div></div>
                    <Badge label={ec.status} color={ec.status==="Open"?"#4caf50":"#ff9800"}/>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:"#4a7ca8",marginBottom:6}}>
                    <span>Occupancy: {ec.current} / {ec.capacity}</span><span style={{color:col}}>{Math.round(fill*100)}% full</span>
                  </div>
                  <div style={{background:"#071525",borderRadius:4,height:6,overflow:"hidden",marginBottom:12}}>
                    <div style={{height:"100%",width:`${fill*100}%`,background:col,borderRadius:4,transition:"width 1.2s ease"}}/>
                  </div>
                  <button onClick={()=>toast$(`🗺️ Routing to ${ec.name}…`)} style={{...btn(),width:"100%",fontSize:12}}>🗺️ Get Navigation Route</button>
                </div>
              );
            })}
          </div>
        )}

        {tab==="family" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>👨‍👩‍👧 Family Safety Tracker</div>
            {family.map((m,i)=>(
              <div key={m.id} style={{...card({display:"flex",alignItems:"center",gap:12, borderColor:m.status==="Unknown"?"#ff980030":"#1e3a5f"})}}>
                <div style={{width:46,height:46,borderRadius:"50%",background:m.status==="Safe"?"linear-gradient(135deg,#1b5e20,#388e3c)":"linear-gradient(135deg,#4a0000,#7f0000)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{m.icon}</div>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:14}}>{m.name}</div>
                  <div style={{fontSize:11,color:"#4a7ca8"}}>📍 {m.location}</div>
                  <div style={{fontSize:10,color:"#1e3a5f"}}>Updated {m.lastUpdate}</div>
                </div>
                <div style={{textAlign:"right"}}>
                  <Badge label={m.status} color={m.status==="Safe"?"#4caf50":"#ff9800"}/>
                  {m.status==="Unknown" && (
                    <div style={{marginTop:6}}>
                      <button onClick={()=>{ setFamily(fam=>fam.map(f=>f.id===m.id?{...f,status:"Safe",lastUpdate:"just now"}:f)); toast$(`📲 ${m.name.split(" ")[0]} marked Safe!`); }} style={{...btn("#ff980020","#ffcc02","#ff980030"),fontSize:11,padding:"4px 12px"}}>Mark Safe</button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div style={card()}>
              <div style={{fontWeight:700,marginBottom:10,fontSize:13}}>➕ Add Family Member</div>
              <div style={{display:"flex",gap:8}}>
                <input style={{...input,flex:1}} placeholder="Name or contact number…" value={newMember} onChange={e=>setNewMember(e.target.value)}/>
                <button onClick={()=>{ if(!newMember.trim()) return; setFamily(f=>[...f,{id:Date.now(),name:newMember,status:"Unknown",location:"Unknown",lastUpdate:"just added",icon:"👤"}]); setNewMember(""); toast$("Member added!"); }} style={btn()}>Add</button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Nav */}
      <BottomNav tabs={TABS} active={tab} onChange={setTab} badge={{alerts:alerts.length}} pulse={pulse}/>
    </Shell>
  );
}

// ─── RESPONDER APP ────────────────────────────────────────────────────────────
function ResponderApp({ onLogout }) {
  const [tab, setTab]         = useState("queue");
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS.filter(i=>i.verified));
  const [responders]          = useState(RESPONDERS);
  const [toast, setToast]     = useState(null);
  const [selInc, setSelInc]   = useState(null);
  const toast$ = (msg) => { setToast({msg,type:"ok"}); setTimeout(()=>setToast(null),3000); };

  const updateStatus = (id, status) => {
    setIncidents(prev=>prev.map(i=>i.id===id?{...i,status}:i));
    toast$(`Status updated to ${status}`);
    setSelInc(null);
  };

  const prioritized = [...incidents].sort((a,b)=>{
    const ord={Critical:0,High:1,Medium:2,Low:3};
    return (ord[a.severity]??4)-(ord[b.severity]??4);
  });

  const TABS=[{id:"queue",icon:"📋",label:"Queue"},{id:"map",icon:"🗺️",label:"Map"},{id:"team",icon:"👥",label:"Team"}];

  return (
    <Shell onLogout={onLogout} roleLabel="Responder" roleColor="#ff9800" toast={toast}>
      <div style={{flex:1,overflowY:"auto",padding:"14px 14px 72px"}}>
        {tab==="queue" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:16,fontWeight:700}}>📋 Prioritized Rescue Queue</div>
              <Badge label={`${prioritized.filter(i=>i.status!=="Resolved").length} Active`} color="#ff9800"/>
            </div>
            <div style={{...card({borderColor:"#ff6d0030",background:"#ff6d0008"}),fontSize:12,color:"#ffcc80"}}>
              ⚡ Sorted by Severity Detection — Critical → High → Medium → Low
            </div>
            {prioritized.map((inc,i)=>(
              <div key={inc.id} style={{...card({borderLeft:`4px solid ${SEVERITY_COLOR[inc.severity]}`,cursor:"pointer"}), opacity:inc.status==="Resolved"?.5:1}} onClick={()=>setSelInc(selInc?.id===inc.id?null:inc)}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <div style={{width:32,height:32,borderRadius:8,background:`${SEVERITY_COLOR[inc.severity]}20`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{TYPE_ICON[inc.type]}</div>
                    <div><div style={{fontWeight:700,fontSize:13}}>{inc.type} · {inc.location}</div><div style={{fontSize:11,color:"#4a7ca8"}}>{inc.time} · 👤 {inc.reporter}</div></div>
                  </div>
                  <div style={{display:"flex",gap:5,flexDirection:"column",alignItems:"flex-end"}}>
                    <Badge label={inc.severity} color={SEVERITY_COLOR[inc.severity]}/>
                    <Badge label={inc.status}   color={STATUS_COLOR[inc.status]} size={10}/>
                  </div>
                </div>
                {selInc?.id===inc.id && (
                  <div style={{marginTop:12,paddingTop:12,borderTop:"1px solid #1e3a5f"}}>
                    <div style={{fontSize:12,color:"#90b8d8",marginBottom:10,lineHeight:1.65}}>{inc.desc}</div>
                    <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                      {["Responding","Monitoring","Resolved"].filter(s=>s!==inc.status).map(s=>(
                        <button key={s} onClick={e=>{e.stopPropagation();updateStatus(inc.id,s);}} style={{...btn(STATUS_COLOR[s]+"25",STATUS_COLOR[s],STATUS_COLOR[s]+"40"),fontSize:11,padding:"5px 14px"}}>→ {s}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab==="map" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>🗺️ Incident Map</div>
            <div style={{border:"1px solid #1e3a5f",borderRadius:12,overflow:"hidden"}}>
              <div style={{background:"#0a1929",padding:"7px 12px",fontSize:11,color:"#4a7ca8"}}>📍 Tap pin to view details</div>
              <MiniMap incidents={incidents} selected={selInc} onSelect={inc=>setSelInc(selInc?.id===inc.id?null:inc)} height={320}/>
            </div>
            {selInc && (
              <div style={{...card({borderColor:`${SEVERITY_COLOR[selInc.severity]}35`})}}>
                <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:8}}>
                  <span style={{fontSize:22}}>{TYPE_ICON[selInc.type]}</span>
                  <div><div style={{fontWeight:700}}>{selInc.type} · {selInc.severity}</div><div style={{fontSize:11,color:"#4a7ca8"}}>{selInc.location}</div></div>
                </div>
                <div style={{fontSize:12,color:"#90b8d8",lineHeight:1.6,marginBottom:10}}>{selInc.desc}</div>
                <div style={{display:"flex",gap:8}}>
                  {["Responding","Resolved"].map(s=>(
                    <button key={s} onClick={()=>updateStatus(selInc.id,s)} style={{...btn(STATUS_COLOR[s]+"25",STATUS_COLOR[s],STATUS_COLOR[s]+"40"),fontSize:12}}>→ {s}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {tab==="team" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>👥 Responder Teams</div>
            {responders.map((r,i)=>(
              <div key={r.id} style={card()}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:14}}>{r.name}</div>
                    <div style={{fontSize:11,color:"#4a7ca8"}}>{r.type}</div>
                    {r.incident!=="—" && <div style={{fontSize:11,color:"#ffcc80",marginTop:2}}>📍 {r.incident}</div>}
                  </div>
                  <div style={{textAlign:"right"}}>
                    <Badge label={r.status} color={r.status==="On Scene"?"#ff5252":r.status==="En Route"?"#ff9800":"#4caf50"}/>
                    {r.eta!=="—" && <div style={{fontSize:11,color:"#4a7ca8",marginTop:4}}>ETA: {r.eta}</div>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <BottomNav tabs={TABS} active={tab} onChange={setTab}/>
    </Shell>
  );
}

// ─── ADMIN APP ────────────────────────────────────────────────────────────────
function AdminApp({ onLogout }) {
  const [tab, setTab]           = useState("overview");
  const [incidents, setIncidents] = useState(INITIAL_INCIDENTS);
  const [alerts, setAlerts]     = useState(INITIAL_ALERTS);
  const [toast, setToast]       = useState(null);
  const [selInc, setSelInc]     = useState(null);
  const [newAlert, setNewAlert] = useState("");
  const toast$ = (msg) => { setToast({msg,type:"ok"}); setTimeout(()=>setToast(null),3000); };

  const verifyInc = (id) => { setIncidents(p=>p.map(i=>i.id===id?{...i,verified:true,status:i.status==="Pending"?"Active":i.status}:i)); toast$("✅ Incident verified & activated."); };
  const dismissInc = (id) => { setIncidents(p=>p.filter(i=>i.id!==id)); toast$("🗑️ Incident removed."); };
  const broadcastAlert = () => {
    if(!newAlert.trim()) return;
    setAlerts(p=>[{id:Date.now(),time:new Date().toLocaleTimeString("en-PH",{hour:"2-digit",minute:"2-digit"}),msg:`📢 ADMIN: ${newAlert}`,urgency:"high"},...p]);
    setNewAlert(""); toast$("📢 Alert broadcast to all residents.");
  };

  const pending   = incidents.filter(i=>!i.verified);
  const verified  = incidents.filter(i=>i.verified);
  const statData  = [
    {label:"Total Reports",value:incidents.length,icon:"📋",color:"#29b6f6"},
    {label:"Unverified",   value:pending.length,   icon:"⏳",color:"#ff9800"},
    {label:"Active",       value:verified.filter(i=>i.status==="Active").length,icon:"🔴",color:"#ff4444"},
    {label:"Resolved",     value:incidents.filter(i=>i.status==="Resolved").length,icon:"✅",color:"#4caf50"},
  ];

  const TABS=[{id:"overview",icon:"📊",label:"Overview"},{id:"verify",icon:"✅",label:"Verify"},{id:"map",icon:"🗺️",label:"Map"},{id:"broadcast",icon:"📢",label:"Broadcast"},{id:"tables",icon:"📋",label:"Tables"}];

  return (
    <Shell onLogout={onLogout} roleLabel="Admin" roleColor="#ce93d8" toast={toast}>
      <div style={{flex:1,overflowY:"auto",padding:"14px 14px 72px"}}>

        {tab==="overview" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>📊 Admin Dashboard</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
              {statData.map(s=>(
                <div key={s.label} style={{...card({textAlign:"center",padding:12}),borderColor:`${s.color}25`}}>
                  <div style={{fontSize:20}}>{s.icon}</div><div style={{fontSize:26,fontWeight:800,color:s.color}}>{s.value}</div><div style={{fontSize:11,color:"#4a7ca8"}}>{s.label}</div>
                </div>
              ))}
            </div>
            {/* Severity breakdown */}
            <div style={card()}>
              <div style={{fontSize:12,color:"#4a7ca8",marginBottom:10,fontWeight:600}}>SEVERITY BREAKDOWN</div>
              {["Critical","High","Medium","Low"].map(sev=>{
                const count=incidents.filter(i=>i.severity===sev).length;
                const pct=incidents.length?Math.round(count/incidents.length*100):0;
                return (
                  <div key={sev} style={{marginBottom:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:3}}>
                      <span style={{color:SEVERITY_COLOR[sev]}}>{sev}</span><span style={{color:"#4a7ca8"}}>{count} ({pct}%)</span>
                    </div>
                    <div style={{background:"#071525",borderRadius:4,height:5}}>
                      <div style={{height:"100%",width:`${pct}%`,background:SEVERITY_COLOR[sev],borderRadius:4,transition:"width 1s"}}/>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* Responder status */}
            <div style={card()}>
              <div style={{fontSize:12,color:"#4a7ca8",marginBottom:10,fontWeight:600}}>ACTIVE RESPONDER TEAMS</div>
              {RESPONDERS.map(r=>(
                <div key={r.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"6px 0",borderBottom:"1px solid #0a192960"}}>
                  <div><div style={{fontSize:13,fontWeight:600}}>{r.name}</div><div style={{fontSize:11,color:"#2e5478"}}>{r.type}</div></div>
                  <Badge label={r.status} color={r.status==="On Scene"?"#ff5252":r.status==="En Route"?"#ff9800":"#4caf50"} size={10}/>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==="verify" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div style={{fontSize:16,fontWeight:700}}>✅ Verify Reports</div>
              {pending.length>0 && <Badge label={`${pending.length} Pending`} color="#ff9800"/>}
            </div>
            {pending.length===0 && <div style={{...card(),textAlign:"center",color:"#4a7ca8",padding:24}}>✅ All reports verified.</div>}
            {pending.map(inc=>(
              <div key={inc.id} style={{...card({borderColor:"#ff980035",background:"#ff6d0008"})}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <span style={{fontSize:22}}>{TYPE_ICON[inc.type]}</span>
                    <div><div style={{fontWeight:700}}>{inc.type}</div><div style={{fontSize:11,color:"#4a7ca8"}}>{inc.location}</div></div>
                  </div>
                  <Badge label={inc.severity} color={SEVERITY_COLOR[inc.severity]}/>
                </div>
                <div style={{fontSize:12,color:"#90b8d8",marginBottom:10,lineHeight:1.6}}>{inc.desc}</div>
                <div style={{fontSize:11,color:"#2e5478",marginBottom:10}}>👤 {inc.reporter} · {inc.time}</div>
                <div style={{display:"flex",gap:8}}>
                  <button onClick={()=>verifyInc(inc.id)} style={{...btn("linear-gradient(90deg,#1b5e20,#2e7d32)","#fff","none"),flex:2}}>✅ Verify & Activate</button>
                  <button onClick={()=>dismissInc(inc.id)} style={{...btn("#7f000020","#ff5252","#ff000030"),flex:1}}>🗑️ Dismiss</button>
                </div>
              </div>
            ))}
            <div style={{fontSize:10,color:"#2e5478",letterSpacing:.8,marginTop:4}}>VERIFIED INCIDENTS</div>
            {verified.map(inc=>(
              <div key={inc.id} style={{...card({padding:"10px 12px"}),opacity:.75}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                  <div style={{display:"flex",gap:8,alignItems:"center"}}>
                    <span style={{fontSize:18}}>{TYPE_ICON[inc.type]}</span>
                    <div><div style={{fontSize:13,fontWeight:600}}>{inc.type} · {inc.location}</div><div style={{fontSize:11,color:"#2e5478"}}>{inc.time}</div></div>
                  </div>
                  <div style={{display:"flex",gap:5}}>
                    <Badge label={inc.severity} color={SEVERITY_COLOR[inc.severity]} size={10}/>
                    <Badge label={inc.status} color={STATUS_COLOR[inc.status]} size={10}/>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab==="map" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>🗺️ System-Wide Incident Map</div>
            <div style={{border:"1px solid #1e3a5f",borderRadius:12,overflow:"hidden"}}>
              <MiniMap incidents={incidents} selected={selInc} onSelect={inc=>setSelInc(selInc?.id===inc.id?null:inc)} height={340}/>
            </div>
            {selInc && (
              <div style={{...card({borderColor:`${SEVERITY_COLOR[selInc.severity]}35`})}}>
                <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:8}}>
                  <span style={{fontSize:22}}>{TYPE_ICON[selInc.type]}</span>
                  <div><div style={{fontWeight:700}}>{selInc.type}</div><div style={{fontSize:11,color:"#4a7ca8"}}>{selInc.location}</div></div>
                  <div style={{marginLeft:"auto",display:"flex",gap:5}}><Badge label={selInc.severity} color={SEVERITY_COLOR[selInc.severity]}/><Badge label={selInc.status} color={STATUS_COLOR[selInc.status]}/></div>
                </div>
                <div style={{fontSize:12,color:"#90b8d8",lineHeight:1.6}}>{selInc.desc}</div>
              </div>
            )}
          </div>
        )}

        {tab==="broadcast" && (
          <div style={{display:"flex",flexDirection:"column",gap:12}}>
            <div style={{fontSize:16,fontWeight:700}}>📢 Broadcast Alert</div>
            <div style={card()}>
              <label style={lbl}>Alert Message</label>
              <textarea style={{...input,minHeight:90,resize:"vertical",marginBottom:10}} placeholder="Type emergency message to broadcast to all residents…" value={newAlert} onChange={e=>setNewAlert(e.target.value)}/>
              <button onClick={broadcastAlert} style={{...btn("linear-gradient(90deg,#e53935,#c62828)","#fff","none"),width:"100%",fontSize:14}}>📢 Broadcast to All Residents</button>
            </div>
            <div style={{fontSize:10,color:"#2e5478",letterSpacing:.8}}>BROADCAST HISTORY</div>
            {alerts.map(a=>(
              <div key={a.id} style={{...card({borderLeft:`4px solid ${a.urgency==="critical"?"#ff1744":a.urgency==="high"?"#ff6d00":"#29b6f6"}`})}}>
                <div style={{fontSize:10,color:"#2e5478",marginBottom:4}}>⏱ {a.time}</div>
                <div style={{fontSize:12,lineHeight:1.6}}>{a.msg}</div>
              </div>
            ))}
          </div>
        )}

        {tab==="tables" && (
          <div style={{display:"flex",flexDirection:"column",gap:14}}>
            <div style={{fontSize:16,fontWeight:700}}>📋 System Requirements</div>
            {/* Software */}
            <div style={card()}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:10,color:"#29b6f6"}}>Table 1 · Software Requirements</div>
              {SW_REQUIREMENTS.map((r,i)=>(
                <div key={i} style={{display:"grid",gridTemplateColumns:"1fr 1.6fr",gap:10,padding:"7px 0",borderBottom:"1px solid #0a192960"}}>
                  <div style={{fontSize:12,color:"#90c8f0",fontWeight:600}}>{r.sw}</div>
                  <div style={{fontSize:11,color:"#4a7ca8",lineHeight:1.5}}>{r.purpose}</div>
                </div>
              ))}
            </div>
            {/* Hardware */}
            <div style={card()}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:10,color:"#ff9800"}}>Table 2 · Hardware Requirements</div>
              {HW_REQUIREMENTS.map((r,i)=>(
                <div key={i} style={{display:"grid",gridTemplateColumns:"1fr 1.6fr",gap:10,padding:"7px 0",borderBottom:"1px solid #0a192960"}}>
                  <div style={{fontSize:12,color:"#ffcc80",fontWeight:600}}>{r.hw}</div>
                  <div style={{fontSize:11,color:"#4a7ca8",lineHeight:1.5}}>{r.purpose}</div>
                </div>
              ))}
            </div>
            {/* Definitions */}
            <div style={card()}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:10,color:"#ce93d8"}}>Definition of Key Terms</div>
              {[
                ["Administrator","Authorized user managing accounts, incidents, and system operations."],
                ["Severity Detection","Rule-based logic classifying reports as Low / Medium / High / Critical."],
                ["Geolocation / GPS","Real-time location tracking for accurate incident and user positioning."],
                ["Real-Time Alerts","Instant push notifications sent when emergency reports are verified."],
                ["Rescue Request Prioritization","Ranking of rescue requests by urgency for faster dispatch."],
                ["PWA","Web app with app-like features: offline support, notifications, responsive UI."],
                ["ISO 25010","Quality standard: functionality, usability, reliability, security, performance."],
              ].map(([t,d])=>(
                <div key={t} style={{padding:"7px 0",borderBottom:"1px solid #0a192960"}}>
                  <div style={{fontSize:12,fontWeight:700,color:"#d0a8ff",marginBottom:2}}>{t}</div>
                  <div style={{fontSize:11,color:"#4a7ca8",lineHeight:1.5}}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      <BottomNav tabs={TABS} active={tab} onChange={setTab} badge={{verify:INITIAL_INCIDENTS.filter(i=>!i.verified).length}}/>
    </Shell>
  );
}

// ─── SHELL (wrapper with header + toast) ─────────────────────────────────────
function Shell({ children, onLogout, roleLabel, roleColor, toast }) {
  return (
    <div style={{minHeight:"100vh",background:"#060e18",color:"#d0e8ff",fontFamily:"'Sora','Segoe UI',sans-serif",display:"flex",flexDirection:"column",maxWidth:480,margin:"0 auto"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;600;700;800&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:#060e18}::-webkit-scrollbar-thumb{background:#1e3a5f;border-radius:3px}
        select option{background:#071525}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes slideIn{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}
        @keyframes spin{to{transform:rotate(360deg)}}
        @keyframes blink{0%,100%{opacity:1}50%{opacity:.3}}
        @keyframes toastSlide{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
      `}</style>
      {/* Header */}
      <header style={{background:"linear-gradient(90deg,#060e18,#0a1929)",borderBottom:"1px solid #1e3a5f",height:52,display:"flex",alignItems:"center",padding:"0 14px",gap:10,flexShrink:0}}>
        <div style={{width:32,height:32,borderRadius:"50%",background:"linear-gradient(135deg,#e53935,#ff5722)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>🛡️</div>
        <div style={{flex:1}}>
          <div style={{fontSize:13,fontWeight:700,color:"#fff",lineHeight:1}}>BayananARES</div>
          <div style={{fontSize:9,color:"#2e5478",letterSpacing:.5}}>BARANGAY BAYANAN EMERGENCY SYSTEM</div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          <span style={{fontSize:9,background:`${roleColor}20`,color:roleColor,padding:"2px 8px",borderRadius:20,border:`1px solid ${roleColor}40`,fontWeight:600}}>{roleLabel}</span>
          <button onClick={onLogout} style={{background:"none",border:"none",color:"#2e5478",cursor:"pointer",fontSize:12}}>⏏️</button>
        </div>
      </header>
      {/* Toast */}
      {toast && <div style={{position:"fixed",top:60,right:14,zIndex:999,background:toast.type==="ok"?"#0d3320":"#3b0000",color:toast.type==="ok"?"#69f0ae":"#ff8a80",border:`1px solid ${toast.type==="ok"?"#00e67630":"#ff000030"}`,padding:"9px 14px",borderRadius:10,fontSize:12,animation:"toastSlide .3s ease",maxWidth:280,boxShadow:"0 8px 24px #00000070"}}>{toast.msg}</div>}
      {children}
    </div>
  );
}

// ─── BOTTOM NAV ───────────────────────────────────────────────────────────────
function BottomNav({ tabs, active, onChange, badge={}, pulse=false }) {
  return (
    <nav style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:"linear-gradient(0deg,#060e18 80%,#060e1800)",borderTop:"1px solid #1e3a5f",display:"flex",padding:"6px 0 14px",zIndex:100}}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>onChange(t.id)} style={{flex:1,background:"none",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",gap:2,color:active===t.id?"#29b6f6":"#2e5478",transition:"color .2s",padding:0,fontFamily:"inherit"}}>
          <div style={{position:"relative"}}>
            <span style={{fontSize:18}}>{t.icon}</span>
            {badge[t.id]>0 && <div style={{position:"absolute",top:-3,right:-7,width:14,height:14,borderRadius:"50%",background:"#ff1744",fontSize:8,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center",fontWeight:700}}>{badge[t.id]}</div>}
          </div>
          <span style={{fontSize:9,fontWeight:active===t.id?700:400}}>{t.label}</span>
          {active===t.id && <div style={{width:18,height:2,background:"#29b6f6",borderRadius:2}}/>}
        </button>
      ))}
    </nav>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole] = useState(null);
  if (!role) return <LoginScreen onLogin={setRole}/>;
  if (role==="admin")     return <AdminApp     onLogout={()=>setRole(null)}/>;
  if (role==="responder") return <ResponderApp  onLogout={()=>setRole(null)}/>;
  return <ResidentApp onLogout={()=>setRole(null)}/>;
}
