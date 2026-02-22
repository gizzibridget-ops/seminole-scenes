import { useState, useMemo, useEffect } from "react";

// ─── ACCENT PALETTE (cycles through for API events) ──────────────────────────
const ACCENTS = [
  { accent: "#C2D4BB", dot: "#7A9E6E" },
  { accent: "#DFC5A8", dot: "#B07A4A" },
  { accent: "#C8BDDC", dot: "#7B6BAA" },
  { accent: "#E8D99A", dot: "#B0943A" },
  { accent: "#A8C4D4", dot: "#3A7A9E" },
  { accent: "#BDDAB8", dot: "#5A9A54" },
  { accent: "#D4BB88", dot: "#8A6A22" },
  { accent: "#D4A8B8", dot: "#9A4A6A" },
];

// Maps Localist event type names → our category labels
const TYPE_MAP = {
  "academic": "Academic", "lecture": "Academic", "conference": "Academic",
  "workshop": "Academic", "seminar": "Academic", "class": "Academic",
  "social": "Social", "networking": "Social", "reception": "Social",
  "arts": "Cultural", "culture": "Cultural", "exhibit": "Cultural",
  "performance": "Cultural", "music": "Cultural", "theatre": "Cultural",
  "sport": "Wellness", "recreation": "Wellness", "fitness": "Wellness",
  "health": "Wellness", "wellness": "Wellness",
  "food": "Food", "dining": "Food",
  "technology": "Tech", "tech": "Tech", "stem": "Tech",
  "design": "Design", "art": "Design",
};

function guessCategory(eventTypes = [], title = "") {
  for (const t of eventTypes) {
    const name = (t.name || "").toLowerCase();
    for (const [key, cat] of Object.entries(TYPE_MAP)) {
      if (name.includes(key)) return cat;
    }
  }
  const t = title.toLowerCase();
  if (t.includes("yoga") || t.includes("fitness") || t.includes("run")) return "Wellness";
  if (t.includes("food") || t.includes("lunch") || t.includes("dinner") || t.includes("pancake")) return "Food";
  if (t.includes("hack") || t.includes("code") || t.includes("tech") || t.includes("cs ")) return "Tech";
  if (t.includes("design") || t.includes("art") || t.includes("gallery")) return "Design";
  if (t.includes("dance") || t.includes("party") || t.includes("social") || t.includes("swap") || t.includes("market")) return "Social";
  if (t.includes("gala") || t.includes("culture") || t.includes("heritage")) return "Cultural";
  return "Academic";
}

function mapApiEvent(e, index) {
  const instance = e.event_instances?.[0]?.event_instance;
  const rawDate = instance?.start;
  let date = "";
  let time = "";
  if (rawDate) {
    const d = new Date(rawDate);
    date = d.toISOString().slice(0, 10);
    time = d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  }
  const category = guessCategory(e.event_types, e.title || "");
  const { accent, dot } = ACCENTS[index % ACCENTS.length];
  const rawTags = e.keywords ? e.keywords.split(",").map(t => t.trim()).filter(Boolean) : [];
  // Strip HTML from description
  const desc = (e.description_text || e.description || "")
    .replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 280);
  return {
    id: e.id,
    title: (e.title || "Untitled Event").slice(0, 80),
    org: e.group_name || e.department_name || e.org_group_name || "FSU",
    category,
    date,
    time,
    location: e.location_name || e.address || "FSU Campus",
    description: desc || "No description available.",
    tags: rawTags.slice(0, 5),
    accent,
    dot,
    mapX: 36 + (index * 7.3 + 11) % 30,
    mapY: 36 + (index * 5.7 + 8) % 26,
    url: e.url || null,
  };
}

// ─── FALLBACK DATA (shown if API is unreachable or blocked by CORS) ───────────
const FALLBACK_EVENTS = [
  {
    id: 1,
    title: "Rooftop Study Sesh + Free Coffee",
    org: "Honors Student Union",
    category: "Academic",
    date: "2026-02-24",
    time: "6:00 PM",
    location: "Strozier Library, 4th Floor",
    mapX: 52, mapY: 44,
    description: "Finals got you cooked? Come study with us. Free Panera coffee, good vibes, and people who actually want to focus. Study rooms reserved all night.",
    tags: ["free food", "studying", "library"],
    accent: "#C2D4BB",
    dot: "#7A9E6E",
  },
  {
    id: 2,
    title: "Salsa Night at the Student Union",
    org: "FSU Latin Dance Club",
    category: "Social",
    date: "2026-02-25",
    time: "8:00 PM",
    location: "Student Union Ballroom",
    mapX: 47, mapY: 55,
    description: "No experience needed, no partner needed — just show up. We'll teach you the basics in 30 mins then open the floor. Latinx music all night.",
    tags: ["dancing", "free", "social", "beginner friendly"],
    accent: "#DFC5A8",
    dot: "#B07A4A",
  },
  {
    id: 3,
    title: "UX Portfolio Critique Night",
    org: "FSU Design Club",
    category: "Design",
    date: "2026-02-26",
    time: "7:00 PM",
    location: "Fine Arts Building, Rm 212",
    mapX: 35, mapY: 40,
    description: "Bring your Figma files, your WIPs, your side projects — anything. Alumni designers from Nike, Apple, and local agencies giving real feedback. This one's actually useful.",
    tags: ["design", "portfolio", "networking", "UX"],
    accent: "#C8BDDC",
    dot: "#7B6BAA",
  },
  {
    id: 4,
    title: "Midnight Pancakes on the Civic",
    org: "FSU Student Government",
    category: "Food",
    date: "2026-02-27",
    time: "11:30 PM",
    location: "Civic Center Plaza",
    mapX: 60, mapY: 60,
    description: "SGA said free pancakes at midnight and we're not asking questions. Stack up, bring friends, eat pancakes. That's it. That's the event.",
    tags: ["free food", "late night", "SGA"],
    accent: "#E8D99A",
    dot: "#B0943A",
  },
  {
    id: 5,
    title: "Tech for Good Hackathon",
    org: "CS Student Association",
    category: "Tech",
    date: "2026-03-01",
    time: "9:00 AM",
    location: "Love Building, CS Wing",
    mapX: 42, mapY: 35,
    description: "48-hour hackathon focused on social impact. Teams of 2–4. Prizes, swag, and recruiters from Google and Microsoft in attendance. Beginners welcome — seriously.",
    tags: ["hackathon", "tech", "prizes", "recruiting"],
    accent: "#A8C4D4",
    dot: "#3A7A9E",
  },
  {
    id: 6,
    title: "Sunset Yoga on Landis Green",
    org: "FSU Wellness Center",
    category: "Wellness",
    date: "2026-03-02",
    time: "6:30 PM",
    location: "Landis Green",
    mapX: 50, mapY: 50,
    description: "Free outdoor yoga every Sunday. Mats provided. All levels. Actually a great way to decompress — and the sunset from Landis hits different.",
    tags: ["wellness", "outdoor", "free", "beginner friendly"],
    accent: "#BDDAB8",
    dot: "#5A9A54",
  },
  {
    id: 7,
    title: "Black Excellence Gala",
    org: "NAACP FSU Chapter",
    category: "Cultural",
    date: "2026-03-05",
    time: "7:00 PM",
    location: "Ruby Diamond Concert Hall",
    mapX: 44, mapY: 62,
    description: "Annual gala celebrating Black excellence at FSU and beyond. Guest speakers, live performances, and a scholarship ceremony. Dress to impress.",
    tags: ["cultural", "formal", "scholarship", "performance"],
    accent: "#D4BB88",
    dot: "#8A6A22",
  },
  {
    id: 8,
    title: "Thrift + Swap Market",
    org: "FSU Sustainability Club",
    category: "Social",
    date: "2026-03-07",
    time: "12:00 PM",
    location: "Oglesby Union Courtyard",
    mapX: 48, mapY: 57,
    description: "Bring clothes you're done with, swap for stuff you actually want. Zero dollars needed. Very sustainable, very cute. DJ outside the whole time.",
    tags: ["thrifting", "sustainability", "free", "fashion"],
    accent: "#D4A8B8",
    dot: "#9A4A6A",
  },
  {
    id: 9,
    title: "Chi Omega Philanthropy Carnival",
    org: "Chi Omega — FSU",
    category: "Philanthropy",
    date: "2026-03-04",
    time: "4:00 PM",
    location: "Landis Green",
    mapX: 51, mapY: 49,
    description: "Games, food, and fun all in the name of Make-A-Wish Foundation. Tickets go directly to granting wishes for kids with critical illnesses. Come out and bring your friends.",
    tags: ["greek life", "make-a-wish", "carnival", "fundraiser"],
    accent: "#E8C8B8",
    dot: "#B05A2A",
    cause: "Make-A-Wish Foundation",
    ticketPrice: "$5 entry",
    dressCode: "Casual",
  },
  {
    id: 10,
    title: "Alpha Phi Glow Run 5K",
    org: "Alpha Phi — FSU",
    category: "Philanthropy",
    date: "2026-03-08",
    time: "7:00 PM",
    location: "FSU Track & Field, Speicher Center",
    mapX: 66, mapY: 38,
    description: "Run or walk a glow-in-the-dark 5K benefiting the Alpha Phi Foundation's cardiac and women's health programs. Glow kits included. Post-race DJ set and snacks.",
    tags: ["greek life", "5k", "glow run", "cardiac health", "fundraiser"],
    accent: "#E8C8B8",
    dot: "#B05A2A",
    cause: "Alpha Phi Foundation — Cardiac & Women's Health",
    ticketPrice: "$15 registration",
    dressCode: "White or neon (glow kit provided)",
  },
];

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const CATEGORIES = ["All", "Academic", "Social", "Design", "Food", "Tech", "Wellness", "Cultural", "Philanthropy"];
const CAT_COLORS = {
  Academic: "#7A9E6E", Social: "#9A4A6A", Design: "#7B6BAA",
  Food: "#B07A4A", Tech: "#3A7A9E", Wellness: "#5A9A54", Cultural: "#8A6A22",
  Philanthropy: "#B05A2A",
};

const formatDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-US", {
  weekday: "short", month: "short", day: "numeric",
});
const isToday = (d) => new Date(d + "T00:00:00").toDateString() === new Date().toDateString();
const isSoon = (d) => { const diff = new Date(d + "T00:00:00") - new Date(); return diff > 0 && diff < 3 * 86400000; };

// ─── MAP ──────────────────────────────────────────────────────────────────────
function CampusMap({ events, saved, onPin, activePin }) {
  return (
    <div style={{ position: "relative", width: "100%", paddingBottom: "46%", background: "#EDE8E0", overflow: "hidden" }}>
      <svg viewBox="0 0 100 100" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} preserveAspectRatio="xMidYMid slice">
        <rect width="100" height="100" fill="#EDE8E0" />
        <ellipse cx="50" cy="50" rx="20" ry="16" fill="#D8E8D0" opacity="0.7" />
        <rect x="62" y="38" width="16" height="12" rx="1" fill="#D0E4CC" opacity="0.6" />
        {[[28,27,70,2],[28,68,70,2],[28,27,2,43],[80,27,2,43],[38,27,2,43],[56,27,2,43]].map(([x,y,w,h],i) => <rect key={i} x={x} y={y} width={w} height={h} fill="#E0DAD0" rx={0.5} />)}
        {[[48,39,9,7,"#D4CEC6"],[43,51,11,8,"#D4CEC6"],[31,36,8,7,"#D4CEC6"],[38,30,9,6,"#D4CEC6"],[45,46,9,6,"#D4CEC6"],[40,58,9,7,"#D4CEC6"],[57,56,8,7,"#D4CEC6"],[45,54,8,5,"#D4CEC6"],[63,39,15,11,"#D8E4D0"]].map(([x,y,w,h,fill],i) => (
          <rect key={i} x={x} y={y} width={w} height={h} fill={fill} rx={0.8} stroke="white" strokeWidth={0.5} />
        ))}
        {[[52.5,44,"Strozier"],[48.5,56,"Union"],[35,40.5,"Fine Arts"],[42.5,34,"Love"],[49.5,50,"Landis"],[44.5,63,"Ruby D"],[61,61,"Civic"],[49,57.5,"Oglesby"],[70.5,46,"Doak"]].map(([x,y,name],i) => (
          <text key={i} x={x} y={y} textAnchor="middle" fill="#B0AAA4" fontSize={2} fontFamily="sans-serif">{name}</text>
        ))}
        <path d="M38 50 Q50 46 62 50" stroke="#D8D2C8" strokeWidth={0.8} fill="none" strokeDasharray="1.5,1" />
        <path d="M50 35 L50 65" stroke="#D8D2C8" strokeWidth={0.8} fill="none" strokeDasharray="1.5,1" />
        {events.map(ev => {
          const isActive = activePin === ev.id;
          return (
            <g key={ev.id} onClick={() => onPin(ev)} style={{ cursor: "pointer" }}>
              {isActive && <circle cx={ev.mapX} cy={ev.mapY} r={8} fill={ev.dot} opacity={0.12} />}
              <circle cx={ev.mapX} cy={ev.mapY} r={isActive ? 3.5 : 2.6} fill={isActive ? ev.dot : "#5A5550"} stroke="white" strokeWidth={0.9} opacity={0.9} />
              {saved.includes(ev.id) && !isActive && <circle cx={ev.mapX + 2.5} cy={ev.mapY - 2.5} r={1.2} fill="#C4A060" stroke="white" strokeWidth={0.4} />}
              {isActive && <text x={ev.mapX} y={ev.mapY - 6} textAnchor="middle" fill={ev.dot} fontSize={2.2} fontFamily="sans-serif" fontWeight="bold">{ev.title.split(" ")[0]}</text>}
            </g>
          );
        })}
        <circle cx={4} cy={95} r={1.2} fill="#5A5550" /><text x={7} y={95.8} fill="#B0A8A0" fontSize={2} fontFamily="sans-serif">Event</text>
        <circle cx={20} cy={95} r={1.2} fill="#3A3530" /><text x={23} y={95.8} fill="#B0A8A0" fontSize={2} fontFamily="sans-serif">Selected</text>
        <circle cx={38} cy={95} r={1.2} fill="#C4A060" /><text x={41} y={95.8} fill="#B0A8A0" fontSize={2} fontFamily="sans-serif">Saved</text>
      </svg>
    </div>
  );
}

// ─── CARD ─────────────────────────────────────────────────────────────────────
function EventCard({ event, saved, onSave, onClick }) {
  const [hov, setHov] = useState(false);
  const soon = isSoon(event.date) || isToday(event.date);
  return (
    <div onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        background: "white", border: "1px solid #E8E2DA", borderRadius: 14,
        overflow: "hidden", cursor: "pointer", display: "flex", flexDirection: "column",
        transform: hov ? "translateY(-4px)" : "none",
        boxShadow: hov ? "0 16px 48px rgba(0,0,0,0.08)" : "0 1px 4px rgba(0,0,0,0.03)",
        transition: "transform 0.25s cubic-bezier(0.16,1,0.3,1), box-shadow 0.25s cubic-bezier(0.16,1,0.3,1)",
      }}>
      <div style={{ height: 78, background: event.accent, display: "flex", alignItems: "flex-end", justifyContent: "space-between", padding: "0 18px 11px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:7 }}>
          <span style={{ fontSize: "0.57rem", letterSpacing: "0.18em", textTransform: "uppercase", fontWeight: 700, color: "rgba(0,0,0,0.28)", fontFamily: "'Karla', sans-serif" }}>{event.category}</span>
          {event.category === "Philanthropy" && (
            <span style={{ fontSize:"0.52rem", letterSpacing:"0.1em", textTransform:"uppercase", fontWeight:700, background:"rgba(0,0,0,0.1)", color:"rgba(0,0,0,0.4)", padding:"2px 6px", borderRadius:3, fontFamily:"'Karla', sans-serif" }}>Greek Life</span>
          )}
        </div>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: event.dot, opacity: 0.75 }} />
      </div>
      <div style={{ padding: "15px 18px 11px", flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
        <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "1.08rem", fontWeight: 600, lineHeight: 1.22, letterSpacing: "-0.01em", color: "#1C1A18" }}>{event.title}</h3>
        <p style={{ fontSize: "0.68rem", color: "#9A948E", fontFamily: "'Karla', sans-serif", fontWeight: 500 }}>{event.org}</p>
        {event.cause && (
          <p style={{ fontSize:"0.7rem", color:event.dot, fontFamily:"'Karla', sans-serif", fontWeight:700, letterSpacing:"0.02em" }}>
            Benefiting {event.cause}
          </p>
        )}
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <span style={{ fontSize: "0.73rem", color: "#6B6560", fontFamily: "'Karla', sans-serif" }}>{event.location}</span>
          <span style={{ fontSize: "0.73rem", color: "#6B6560", fontFamily: "'Karla', sans-serif" }}>{event.time}</span>
          {event.ticketPrice && (
            <span style={{ fontSize:"0.73rem", color:"#1C1A18", fontFamily:"'Karla', sans-serif", fontWeight:700 }}>{event.ticketPrice}</span>
          )}
        </div>
        <p style={{ fontSize: "0.77rem", color: "#9A948E", lineHeight: 1.65, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden", fontFamily: "'Karla', sans-serif" }}>{event.description}</p>
        <div style={{ display: "flex", gap: 4, flexWrap: "wrap", marginTop: 1 }}>
          {event.tags.slice(0, 3).map(t => (
            <span key={t} style={{ fontSize: "0.6rem", padding: "2px 8px", background: "#F5F2EE", borderRadius: 20, color: "#8A8480", fontFamily: "'Karla', sans-serif" }}>{t}</span>
          ))}
        </div>
      </div>
      <div style={{ padding: "10px 18px", borderTop: "1px solid #F0EDE8", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: "0.68rem", fontWeight: 700, color: soon ? event.dot : "#9A948E", fontFamily: "'Karla', sans-serif", letterSpacing: "0.02em" }}>
          {isToday(event.date) ? "Today" : isSoon(event.date) ? "Soon · " : ""}{formatDate(event.date)}
        </span>
        <button onClick={e => { e.stopPropagation(); onSave(event.id); }} style={{
          background: saved ? "#1C1A18" : "transparent",
          border: "1px solid " + (saved ? "#1C1A18" : "#DDD8D0"),
          borderRadius: 4, padding: "3px 11px",
          fontSize: "0.6rem", cursor: "pointer",
          color: saved ? "white" : "#9A948E",
          transition: "all 0.18s", fontFamily: "'Karla', sans-serif",
          fontWeight: 700, letterSpacing: "0.07em", textTransform: "uppercase",
        }}>{saved ? "Saved" : "Save"}</button>
      </div>
    </div>
  );
}

// ─── FORM ─────────────────────────────────────────────────────────────────────
function SubmitForm({ onSubmit, onClose }) {
  const ACCENTS = ["#C2D4BB","#DFC5A8","#C8BDDC","#E8D99A","#A8C4D4","#BDDAB8","#D4BB88","#D4A8B8","#E8C8B8"];
  const DOT_MAP = { "#C2D4BB":"#7A9E6E","#DFC5A8":"#B07A4A","#C8BDDC":"#7B6BAA","#E8D99A":"#B0943A","#A8C4D4":"#3A7A9E","#BDDAB8":"#5A9A54","#D4BB88":"#8A6A22","#D4A8B8":"#9A4A6A","#E8C8B8":"#B05A2A" };
  const [form, setForm] = useState({ title:"", org:"", category:"Social", date:"", time:"", location:"", description:"", tags:"", accent:ACCENTS[0], dot:DOT_MAP[ACCENTS[0]], cause:"", ticketPrice:"", dressCode:"" });
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const inp = { width:"100%", padding:"10px 13px", border:"1px solid #E8E2DA", borderRadius:7, fontSize:"0.83rem", fontFamily:"'Karla', sans-serif", outline:"none", color:"#1C1A18", background:"#FAFAF8", boxSizing:"border-box" };
  const lbl = { display:"block", fontSize:"0.59rem", fontWeight:700, letterSpacing:"0.15em", textTransform:"uppercase", color:"#9A948E", marginBottom:5, fontFamily:"'Karla', sans-serif" };
  const isPhilanthropy = form.category === "Philanthropy";
  const handleSubmit = () => {
    if (!form.title || !form.date || !form.location) { alert("Fill in title, date, and location."); return; }
    if (isPhilanthropy && !form.cause) { alert("Please add the charity or cause you're supporting."); return; }
    onSubmit({ ...form, tags: form.tags.split(",").map(t=>t.trim()).filter(Boolean), mapX:36+Math.random()*30, mapY:36+Math.random()*26 });
    onClose();
  };
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(28,26,24,0.55)", backdropFilter:"blur(8px)", zIndex:300, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }} onClick={onClose}>
      <div style={{ background:"white", borderRadius:16, width:"100%", maxWidth:470, maxHeight:"90vh", overflowY:"auto", padding:"26px 22px", boxShadow:"0 24px 80px rgba(0,0,0,0.18)" }} onClick={e=>e.stopPropagation()}>
        <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.65rem", fontWeight:600, letterSpacing:"-0.01em", marginBottom:4 }}>
          {isPhilanthropy ? "Post a Philanthropy Event" : "Post an Event"}
        </h2>
        <p style={{ fontSize:"0.76rem", color:"#9A948E", marginBottom:20, lineHeight:1.6, fontFamily:"'Karla', sans-serif" }}>
          {isPhilanthropy ? "Spread the word about your org's philanthropy. Every ticket helps." : "Got something happening on campus? Put it on the map."}
        </p>
        {[["Event name","title","What's it called?"],["Hosted by","org","Sorority, fraternity, or org"],["Location","location","Building + venue"],["Time","time","e.g. 7:00 PM"]].map(([label,key,ph]) => (
          <div key={key} style={{ marginBottom:12 }}>
            <label style={lbl}>{label}</label>
            <input style={inp} placeholder={ph} value={form[key]} onChange={e=>set(key,e.target.value)} onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} />
          </div>
        ))}
        <div style={{ display:"flex", gap:10, marginBottom:12 }}>
          <div style={{ flex:1 }}><label style={lbl}>Date</label><input style={inp} type="date" value={form.date} onChange={e=>set("date",e.target.value)} /></div>
          <div style={{ flex:1 }}><label style={lbl}>Category</label>
            <select style={{ ...inp, cursor:"pointer" }} value={form.category} onChange={e=>{ set("category",e.target.value); if(e.target.value==="Philanthropy"){ set("accent","#E8C8B8"); set("dot","#B05A2A"); }}}>
              {CATEGORIES.filter(c=>c!=="All").map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        {/* Philanthropy-specific fields */}
        {isPhilanthropy && (
          <div style={{ marginBottom:14, padding:"14px", background:"#FDF5F0", borderRadius:8, border:"1px solid #EDD5C0" }}>
            <p style={{ fontSize:"0.62rem", letterSpacing:"0.14em", textTransform:"uppercase", fontWeight:700, color:"#B05A2A", fontFamily:"'Karla', sans-serif", marginBottom:12 }}>Philanthropy Details</p>
            <div style={{ marginBottom:10 }}>
              <label style={lbl}>Cause / Charity supporting *</label>
              <input style={inp} placeholder="e.g. Make-A-Wish Foundation" value={form.cause} onChange={e=>set("cause",e.target.value)} onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} />
            </div>
            <div style={{ display:"flex", gap:10 }}>
              <div style={{ flex:1 }}>
                <label style={lbl}>Ticket / Entry price</label>
                <input style={inp} placeholder="e.g. $10, Free" value={form.ticketPrice} onChange={e=>set("ticketPrice",e.target.value)} onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} />
              </div>
              <div style={{ flex:1 }}>
                <label style={lbl}>Dress code</label>
                <input style={inp} placeholder="e.g. Casual, Semi-formal" value={form.dressCode} onChange={e=>set("dressCode",e.target.value)} onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} />
              </div>
            </div>
          </div>
        )}

        <div style={{ marginBottom:12 }}><label style={lbl}>Description — sell it</label><textarea style={{ ...inp, resize:"vertical", minHeight:80, lineHeight:1.65 }} placeholder={isPhilanthropy ? "What's the event, what are you raising money for, why should people come?" : "Why should people actually show up?"} value={form.description} onChange={e=>set("description",e.target.value)} onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} /></div>
        <div style={{ marginBottom:16 }}><label style={lbl}>Tags (comma separated)</label><input style={inp} placeholder={isPhilanthropy ? "fundraiser, greek life, tickets..." : "free food, beginner friendly..."} value={form.tags} onChange={e=>set("tags",e.target.value)} onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} /></div>
        {!isPhilanthropy && (
          <div style={{ marginBottom:22 }}>
            <label style={lbl}>Card color</label>
            <div style={{ display:"flex", gap:7 }}>
              {ACCENTS.slice(0,-1).map(c=>(
                <button key={c} onClick={()=>{set("accent",c); set("dot",DOT_MAP[c]);}} style={{ width:24, height:24, borderRadius:"50%", background:c, border:"none", cursor:"pointer", outline:form.accent===c?"2.5px solid #1C1A18":"none", outlineOffset:2, boxShadow:"0 0 0 1px #E8E2DA" }} />
              ))}
            </div>
          </div>
        )}
        <button onClick={handleSubmit} style={{ width:"100%", padding:"11px", background: isPhilanthropy ? "#B05A2A" : "#1C1A18", color:"white", border:"none", borderRadius:7, fontSize:"0.72rem", fontWeight:700, cursor:"pointer", fontFamily:"'Karla', sans-serif", letterSpacing:"0.1em", textTransform:"uppercase" }}>Post Event</button>
        <button onClick={onClose} style={{ width:"100%", padding:"8px", background:"none", border:"none", color:"#9A948E", fontSize:"0.72rem", cursor:"pointer", marginTop:4, fontFamily:"'Karla', sans-serif" }}>Cancel</button>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function FSUEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingLive, setUsingLive] = useState(false);
  const [saved, setSaved] = useState([]);
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("grid");
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [activePin, setActivePin] = useState(null);
  const [toast, setToast] = useState(null);
  const [sortBy, setSortBy] = useState("date");

  useEffect(() => {
    const FSU_API = "https://calendar.fsu.edu/api/2/events?days=30&pp=24";
    // We use a CORS proxy so the browser doesn't block the request.
    // allorigins is a free, open CORS proxy — safe for portfolio/demo use.
    const PROXY = `https://api.allorigins.win/get?url=${encodeURIComponent(FSU_API)}`;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

    fetch(PROXY, { signal: controller.signal })
      .then(res => {
        if (!res.ok) throw new Error("proxy error");
        return res.json();
      })
      .then(wrapper => {
        // allorigins wraps the response in { contents: "..." }
        const data = JSON.parse(wrapper.contents);
        if (!data?.events?.length) throw new Error("no events");
        const mapped = data.events
          .map(({ event: e }, i) => mapApiEvent(e, i))
          .filter(e => e.date); // drop events with no date
        setEvents(mapped);
        setUsingLive(true);
      })
      .catch(() => {
        // API unreachable or CORS blocked — fall back gracefully
        setEvents(FALLBACK_EVENTS);
        setUsingLive(false);
      })
      .finally(() => {
        clearTimeout(timeout);
        setLoading(false);
      });

    return () => { controller.abort(); clearTimeout(timeout); };
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(()=>setToast(null), 2000); };
  const toggleSave = (id) => { setSaved(s => { const next = s.includes(id)?s.filter(x=>x!==id):[...s,id]; showToast(next.includes(id)?"Saved":"Removed"); return next; }); };
  const addEvent = (data) => { setEvents(e=>[{...data,id:Date.now()},...e]); showToast("Event posted"); };

  const filtered = useMemo(() => {
    let list = events;
    if (category !== "All") list = list.filter(e=>e.category===category);
    if (search) { const q=search.toLowerCase(); list=list.filter(e=>e.title.toLowerCase().includes(q)||e.description.toLowerCase().includes(q)||e.location.toLowerCase().includes(q)||e.tags.some(t=>t.includes(q))||e.org.toLowerCase().includes(q)); }
    if (view==="saved") list=list.filter(e=>saved.includes(e.id));
    return list.sort((a,b)=>sortBy==="date"?new Date(a.date)-new Date(b.date):a.title.localeCompare(b.title));
  }, [events,category,search,view,saved,sortBy]);

  const lbl = { fontSize:"0.57rem", letterSpacing:"0.2em", textTransform:"uppercase", fontWeight:700, color:"#9A948E", fontFamily:"'Karla', sans-serif", marginBottom:4, display:"block" };

  return (
    <div style={{ minHeight:"100vh", background:"#F7F4EF", color:"#1C1A18", fontFamily:"'Karla', sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,600&family=Karla:wght@300;400;500;700&display=swap" rel="stylesheet" />

      {/* NAV */}
      <nav style={{ position:"sticky", top:0, zIndex:50, background:"rgba(247,244,239,0.95)", backdropFilter:"blur(16px)", borderBottom:"1px solid #E8E2DA", padding:"0 32px", height:58, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {/* Custom FSU-inspired wordmark */}
          <svg width="148" height="32" viewBox="0 0 148 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            {/* Garnet square icon */}
            <rect width="30" height="30" x="0" y="1" rx="5" fill="#782F40"/>
            {/* Gold accent bar */}
            <rect x="5" y="5" width="20" height="3" rx="1" fill="#CEB888"/>
            {/* Stylized S letterform */}
            <text x="15" y="24" textAnchor="middle" fontFamily="Georgia, serif" fontSize="17" fontWeight="700" fontStyle="italic" fill="#CEB888">S</text>
            {/* Wordmark */}
            <text x="38" y="16" fontFamily="Georgia, serif" fontSize="13" fontWeight="700" fontStyle="italic" fill="#782F40" letterSpacing="-0.3">Seminole</text>
            <text x="38" y="28" fontFamily="Georgia, serif" fontSize="10" fontWeight="400" fill="#9A948E" letterSpacing="2.5">SCENES</text>
          </svg>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          <button onClick={()=>setView(v=>v==="saved"?"grid":"saved")} style={{ background:view==="saved"?"#1C1A18":"transparent", color:view==="saved"?"white":"#9A948E", border:"1px solid #E8E2DA", borderRadius:6, padding:"6px 13px", fontSize:"0.67rem", fontWeight:700, cursor:"pointer", fontFamily:"'Karla', sans-serif", letterSpacing:"0.05em", transition:"all 0.18s" }}>
            Saved{saved.length>0?` (${saved.length})`:""}
          </button>
          <button onClick={()=>setShowForm(true)} style={{ background:"#1C1A18", color:"white", border:"none", borderRadius:6, padding:"6px 13px", fontSize:"0.67rem", fontWeight:700, cursor:"pointer", fontFamily:"'Karla', sans-serif", letterSpacing:"0.05em" }}>
            + Post Event
          </button>
        </div>
      </nav>

      {/* HERO */}
      <div style={{ padding:"50px 32px 38px", borderBottom:"1px solid #E8E2DA", background:"#F7F4EF", position:"relative", overflow:"hidden" }}>
        <div style={{ position:"absolute", bottom:-20, right:-10, fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(100px,18vw,190px)", fontStyle:"italic", fontWeight:600, color:"rgba(28,26,24,0.04)", pointerEvents:"none", lineHeight:1, userSelect:"none" }}>FSU</div>
        <div style={{ position:"relative", zIndex:1, maxWidth:600 }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:15 }}>
            <p style={{ fontSize:"0.6rem", letterSpacing:"0.2em", textTransform:"uppercase", color:"#9A948E", fontWeight:700, fontFamily:"'Karla', sans-serif", margin:0 }}>Tallahassee, FL — Campus Events</p>
            {!loading && (
              <span style={{ fontSize:"0.58rem", letterSpacing:"0.1em", textTransform:"uppercase", fontWeight:700, fontFamily:"'Karla', sans-serif", padding:"2px 8px", borderRadius:4, background:usingLive?"#C2D4BB":"#F0EDE8", color:usingLive?"#3A6A2E":"#9A948E" }}>
                {usingLive ? "Live" : "Demo"}
              </span>
            )}
          </div>
          <h1 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"clamp(2.2rem,5.5vw,3.8rem)", fontWeight:600, lineHeight:1.05, letterSpacing:"-0.02em", marginBottom:11 }}>
            What's happening<br /><em style={{ color:"#7B6BAA" }}>at FSU</em> this week?
          </h1>
          <p style={{ fontSize:"0.88rem", color:"#9A948E", lineHeight:1.75, maxWidth:400, marginBottom:28, fontFamily:"'Karla', sans-serif" }}>Events from clubs, orgs, and students who actually go here. No Instagram DMs required.</p>
          <div style={{ display:"flex", gap:34, flexWrap:"wrap" }}>
            {[[events.length,"Events listed"],[events.filter(e=>isSoon(e.date)||isToday(e.date)).length,"This week"],[CATEGORIES.length-1,"Categories"],[saved.length,"Saved"]].map(([num,l])=>(
              <div key={l}>
                <div style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.85rem", fontWeight:600, fontStyle:"italic", lineHeight:1, color:"#1C1A18" }}>{num}</div>
                <div style={{ fontSize:"0.58rem", letterSpacing:"0.14em", textTransform:"uppercase", color:"#9A948E", fontWeight:700, marginTop:3, fontFamily:"'Karla', sans-serif" }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEARCH + FILTERS */}
      <div style={{ background:"white", borderBottom:"1px solid #E8E2DA", position:"sticky", top:58, zIndex:40 }}>
        <div style={{ padding:"12px 32px 0" }}>
          <input style={{ width:"100%", padding:"10px 14px", border:"1px solid #E8E2DA", borderRadius:7, fontSize:"0.82rem", fontFamily:"'Karla', sans-serif", outline:"none", color:"#1C1A18", background:"#FAFAF8", boxSizing:"border-box" }}
            placeholder="Search events, locations, tags..."
            value={search} onChange={e=>setSearch(e.target.value)}
            onFocus={e=>e.target.style.borderColor="#B0A898"} onBlur={e=>e.target.style.borderColor="#E8E2DA"} />
        </div>
        <div style={{ padding:"10px 32px 12px", display:"flex", gap:5, overflowX:"auto", scrollbarWidth:"none", alignItems:"center" }}>
          {CATEGORIES.map(cat=>(
            <button key={cat} onClick={()=>{setCategory(cat); if(view==="saved")setView("grid");}} style={{ flexShrink:0, padding:"5px 12px", borderRadius:5, border:"1px solid "+(category===cat?"#1C1A18":"#E8E2DA"), background:category===cat?"#1C1A18":"transparent", color:category===cat?"white":"#6B6560", fontSize:"0.67rem", fontWeight:700, letterSpacing:"0.04em", cursor:"pointer", transition:"all 0.15s", whiteSpace:"nowrap", fontFamily:"'Karla', sans-serif", display:"flex", alignItems:"center", gap:5 }}>
              {cat!=="All"&&<span style={{ width:5, height:5, borderRadius:"50%", background:category===cat?"white":CAT_COLORS[cat], flexShrink:0, display:"inline-block" }} />}
              {cat}
            </button>
          ))}
          <div style={{ marginLeft:"auto", display:"flex", gap:5, flexShrink:0, alignItems:"center" }}>
            <select value={sortBy} onChange={e=>setSortBy(e.target.value)} style={{ fontSize:"0.67rem", border:"1px solid #E8E2DA", borderRadius:5, padding:"5px 9px", background:"white", cursor:"pointer", fontFamily:"'Karla', sans-serif", color:"#6B6560", outline:"none", fontWeight:700 }}>
              <option value="date">By date</option>
              <option value="name">A – Z</option>
            </select>
            <div style={{ display:"flex", border:"1px solid #E8E2DA", borderRadius:5, overflow:"hidden" }}>
              {[["grid","Grid"],["map","Map"]].map(([v,label])=>(
                <button key={v} onClick={()=>setView(v)} style={{ padding:"5px 11px", border:"none", background:view===v?"#1C1A18":"transparent", color:view===v?"white":"#9A948E", fontSize:"0.67rem", fontWeight:700, cursor:"pointer", transition:"all 0.15s", fontFamily:"'Karla', sans-serif", letterSpacing:"0.04em" }}>{label}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth:1180, margin:"0 auto", padding:"22px 32px 80px" }}>
        {view==="saved"&&(
          <div style={{ marginBottom:16, padding:"10px 15px", background:"white", border:"1px solid #E8E2DA", borderRadius:7, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
            <span style={{ fontSize:"0.76rem", fontWeight:700 }}>Saved — {saved.length}</span>
            <button onClick={()=>setView("grid")} style={{ background:"none", border:"none", color:"#9A948E", fontSize:"0.68rem", cursor:"pointer", fontFamily:"'Karla', sans-serif", fontWeight:700, letterSpacing:"0.04em" }}>Back to all</button>
          </div>
        )}

        {view==="map"&&(
          <div style={{ background:"white", borderRadius:12, border:"1px solid #E8E2DA", overflow:"hidden", marginBottom:20 }}>
            <div style={{ padding:"12px 18px", borderBottom:"1px solid #E8E2DA", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <span style={{ fontSize:"0.66rem", fontWeight:700, letterSpacing:"0.1em", textTransform:"uppercase" }}>FSU Campus Map</span>
              <span style={{ fontSize:"0.66rem", color:"#9A948E" }}>{filtered.length} event{filtered.length!==1?"s":""} — tap a pin</span>
            </div>
            <CampusMap events={filtered} saved={saved} onPin={ev=>{setActivePin(ev.id);setSelectedEvent(ev);}} activePin={activePin} />
            {activePin&&(()=>{const ev=filtered.find(e=>e.id===activePin); return ev?(
              <div onClick={()=>setSelectedEvent(ev)} style={{ padding:"12px 18px", borderTop:"1px solid #E8E2DA", display:"flex", gap:10, alignItems:"center", cursor:"pointer" }}>
                <div style={{ width:6, height:6, borderRadius:"50%", background:ev.dot, flexShrink:0 }} />
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:"'Cormorant Garamond', serif", fontWeight:600, fontSize:"0.96rem" }}>{ev.title}</div>
                  <div style={{ fontSize:"0.68rem", color:"#9A948E", marginTop:1 }}>{ev.location} · {formatDate(ev.date)}</div>
                </div>
                <span style={{ fontSize:"0.66rem", color:"#6B6560", fontWeight:700, letterSpacing:"0.04em" }}>View →</span>
              </div>
            ):null; })()}
          </div>
        )}

        {loading ? (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(285px, 1fr))", gap:11 }}>
            {Array.from({length:6}).map((_,i) => (
              <div key={i} style={{ background:"white", border:"1px solid #E8E2DA", borderRadius:14, overflow:"hidden", opacity: 1 - i * 0.1 }}>
                <div style={{ height:78, background:"#F0EDE8", animation:"pulse 1.5s ease-in-out infinite" }} />
                <div style={{ padding:"15px 18px 18px", display:"flex", flexDirection:"column", gap:10 }}>
                  <div style={{ height:16, background:"#F5F2EE", borderRadius:4, width:"80%", animation:"pulse 1.5s ease-in-out infinite" }} />
                  <div style={{ height:11, background:"#F5F2EE", borderRadius:4, width:"50%", animation:"pulse 1.5s ease-in-out infinite" }} />
                  <div style={{ height:11, background:"#F5F2EE", borderRadius:4, width:"65%", animation:"pulse 1.5s ease-in-out infinite" }} />
                  <div style={{ height:30, background:"#F5F2EE", borderRadius:4, width:"100%", animation:"pulse 1.5s ease-in-out infinite" }} />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length===0?(
          <div style={{ textAlign:"center", padding:"80px 24px", color:"#9A948E" }}>
            <p style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.35rem", fontStyle:"italic", marginBottom:7 }}>Nothing here yet.</p>
            <p style={{ fontSize:"0.78rem", lineHeight:1.7 }}>{view==="saved"?"You haven't saved anything yet. Go explore.":"Try different filters, or be the one to post something."}</p>
          </div>
        ):(
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(285px, 1fr))", gap:11 }}>
            {filtered.map(ev=>(
              <EventCard key={ev.id} event={ev} saved={saved.includes(ev.id)} onSave={toggleSave} onClick={()=>{setSelectedEvent(ev);setActivePin(ev.id);}} />
            ))}
          </div>
        )}
      </div>

      {/* MODAL */}
      {selectedEvent&&(
        <div onClick={()=>{setSelectedEvent(null);setActivePin(null);}} style={{ position:"fixed", inset:0, background:"rgba(28,26,24,0.48)", backdropFilter:"blur(8px)", zIndex:200, display:"flex", alignItems:"flex-end", justifyContent:"center" }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:"white", borderRadius:"18px 18px 0 0", width:"100%", maxWidth:560, maxHeight:"86vh", overflowY:"auto", padding:"22px 24px 48px", boxShadow:"0 -16px 60px rgba(0,0,0,0.1)" }}>
            <div style={{ width:30, height:3, background:"#E8E2DA", borderRadius:2, margin:"0 auto 22px" }} />
            <div style={{ height:4, background:selectedEvent.accent, borderRadius:3, marginBottom:20 }} />
            <span style={{ ...lbl, color:selectedEvent.dot, marginBottom:5 }}>{selectedEvent.category}</span>
            <h2 style={{ fontFamily:"'Cormorant Garamond', serif", fontSize:"1.8rem", fontWeight:600, lineHeight:1.1, letterSpacing:"-0.02em", marginBottom:4 }}>{selectedEvent.title}</h2>
            <p style={{ fontSize:"0.72rem", color:"#9A948E", marginBottom: selectedEvent.cause ? 8 : 20 }}>{selectedEvent.org}</p>
            {selectedEvent.cause && (
              <div style={{ marginBottom:20, padding:"10px 14px", background:"#FDF5F0", borderRadius:7, border:"1px solid #EDD5C0" }}>
                <span style={{ fontSize:"0.58rem", letterSpacing:"0.14em", textTransform:"uppercase", fontWeight:700, color:selectedEvent.dot, fontFamily:"'Karla', sans-serif", display:"block", marginBottom:3 }}>Benefiting</span>
                <p style={{ fontSize:"0.86rem", color:"#1C1A18", fontWeight:500, margin:0 }}>{selectedEvent.cause}</p>
              </div>
            )}
            {[["When",`${formatDate(selectedEvent.date)} at ${selectedEvent.time}`],["Where",selectedEvent.location]].map(([l,v])=>(
              <div key={l} style={{ marginBottom:13 }}><span style={lbl}>{l}</span><p style={{ fontSize:"0.86rem", color:"#1C1A18" }}>{v}</p></div>
            ))}
            {selectedEvent.ticketPrice && (
              <div style={{ marginBottom:13 }}><span style={lbl}>Tickets / Entry</span><p style={{ fontSize:"0.86rem", color:"#1C1A18", fontWeight:700 }}>{selectedEvent.ticketPrice}</p></div>
            )}
            {selectedEvent.dressCode && (
              <div style={{ marginBottom:13 }}><span style={lbl}>Dress Code</span><p style={{ fontSize:"0.86rem", color:"#1C1A18" }}>{selectedEvent.dressCode}</p></div>
            )}
            <div style={{ marginBottom:17 }}><span style={lbl}>About</span><p style={{ fontSize:"0.86rem", color:"#6B6560", lineHeight:1.78 }}>{selectedEvent.description}</p></div>
            <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:22 }}>
              {selectedEvent.tags.map(t=><span key={t} style={{ fontSize:"0.6rem", padding:"2px 9px", background:"#F5F2EE", borderRadius:20, color:"#8A8480" }}>{t}</span>)}
            </div>
            <div style={{ display:"flex", gap:8 }}>
              <button onClick={()=>toggleSave(selectedEvent.id)} style={{ flex:1, padding:"11px", background:saved.includes(selectedEvent.id)?"#1C1A18":selectedEvent.dot, color:"white", border:"none", borderRadius:7, fontSize:"0.7rem", fontWeight:700, cursor:"pointer", fontFamily:"'Karla', sans-serif", letterSpacing:"0.08em", textTransform:"uppercase", transition:"all 0.2s" }}>
                {saved.includes(selectedEvent.id)?"Saved":"Save this event"}
              </button>
              <button onClick={()=>{setSelectedEvent(null);setActivePin(null);}} style={{ padding:"11px 17px", background:"transparent", border:"1px solid #E8E2DA", borderRadius:7, fontSize:"0.7rem", cursor:"pointer", color:"#9A948E", fontFamily:"'Karla', sans-serif", fontWeight:700 }}>Close</button>
            </div>
          </div>
        </div>
      )}

      {showForm&&<SubmitForm onSubmit={addEvent} onClose={()=>setShowForm(false)} />}

      {toast&&(
        <div style={{ position:"fixed", bottom:22, left:"50%", transform:"translateX(-50%)", background:"#1C1A18", color:"white", padding:"8px 18px", borderRadius:5, fontSize:"0.66rem", fontWeight:700, zIndex:999, letterSpacing:"0.1em", textTransform:"uppercase", fontFamily:"'Karla', sans-serif", boxShadow:"0 8px 28px rgba(0,0,0,0.18)", animation:"fadeUp 0.2s ease", whiteSpace:"nowrap" }}>
          {toast}
        </div>
      )}

      <style>{`
        @keyframes fadeUp { from{opacity:0;transform:translateX(-50%) translateY(8px)} to{opacity:1;transform:translateX(-50%) translateY(0)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
        *{box-sizing:border-box}
        ::-webkit-scrollbar{width:0;height:0}
        input::placeholder,textarea::placeholder{color:#B0A898}
      `}</style>
    </div>
  );
}
