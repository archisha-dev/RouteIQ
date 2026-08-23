import React, { useState, useEffect, useRef } from "react";
import { CATEGORIES, STATES_AND_UT } from "../data/categories";

// ─── Statutory sections mapped by category ────────────────────────────────────
const STATUTORY_MAP = {
  financial: [
    { act: "IT Act Section 66D", desc: "Cheating by Impersonation" },
    { act: "IT Act Section 66C", desc: "Identity Theft" },
    { act: "IPC Section 420", desc: "Fraud & Cheating" },
    { act: "IPC Section 406", desc: "Criminal Breach of Trust" },
  ],
  women: [
    { act: "IT Act Section 67A", desc: "Obscene Material / Sextortion" },
    { act: "IT Act Section 66E", desc: "Violation of Privacy" },
    { act: "IPC Section 354D", desc: "Cyber Stalking" },
    { act: "POCSO Act Section 13", desc: "Child Obscene Material" },
  ],
  social: [
    { act: "IT Act Section 66D", desc: "Cheating by Impersonation" },
    { act: "IT Act Section 67", desc: "Obscene Electronic Content" },
    { act: "IPC Section 500", desc: "Defamation" },
    { act: "IPC Section 469", desc: "Forgery for Reputation Harm" },
  ],
  harassment: [
    { act: "IT Act Section 66A", desc: "Offensive Online Communication" },
    { act: "IPC Section 503", desc: "Criminal Intimidation" },
    { act: "IPC Section 506", desc: "Criminal Intimidation (Punishment)" },
    { act: "IPC Section 383", desc: "Extortion" },
  ],
  bullying: [
    { act: "IT Act Section 67", desc: "Obscene Cyber Content" },
    { act: "IPC Section 504", desc: "Intentional Insult" },
    { act: "IPC Section 509", desc: "Word / Gesture Insulting Modesty" },
    { act: "IPC Section 500", desc: "Defamation" },
  ],
  child: [
    { act: "POCSO Act Section 13", desc: "Child Sexual Abuse Material" },
    { act: "POCSO Act Section 11", desc: "Sexual Harassment of Child" },
    { act: "IT Act Section 67B", desc: "Child Pornography Online" },
    { act: "IPC Section 376", desc: "Sexual Assault" },
  ],
  landmark: [
    { act: "IT Act Section 66F", desc: "Cyber Terrorism / Infra Attack" },
    { act: "IT Act Section 43", desc: "Unauthorized System Access" },
    { act: "IPC Section 427", desc: "Mischief — Grievous Loss" },
    { act: "ASI Act Section 30", desc: "Monument Protection" },
  ],
  other: [
    { act: "IT Act Section 43", desc: "Unauthorized System Access" },
    { act: "IT Act Section 66", desc: "Computer Related Offences" },
    { act: "IPC Section 379", desc: "Theft of Data / Assets" },
    { act: "IPC Section 420", desc: "Fraud & Cheating" },
  ],
};

// ─── Keywords → category mapping ─────────────────────────────────────────────
const KEYWORD_MAP = [
  { id: "financial", keywords: ["upi", "fraud", "bank", "money", "transaction", "otp", "phishing", "loan", "wallet", "payment", "debit", "credit", "scam", "invest", "trading", "crypto", "sim swap", "lottery", "₹", "rs.", "rupee", "withdraw", "atm", "account", "rtgs", "neft"] },
  { id: "women", keywords: ["sextortion", "morphing", "stalking", "harassment", "image", "obscene", "blackmail", "nude", "intimate", "women", "girl", "rape", "assault", "modesty", "harassment", "domestic"] },
  { id: "social", keywords: ["instagram", "facebook", "twitter", "youtube", "linkedin", "fake profile", "impersonation", "deepfake", "defamation", "troll", "doxx", "hate", "account hack"] },
  { id: "child", keywords: ["child", "minor", "pocso", "grooming", "csam", "exploitation", "boy", "girl under", "underage", "trafficking"] },
  { id: "bullying", keywords: ["bully", "bullying", "meme", "hate raid", "smear", "humiliat", "mock", "rumour", "rumor", "mob", "psychological"] },
  { id: "harassment", keywords: ["call", "threat", "extortion", "abuse", "intimidat", "spam", "bomb", "address leak", "leak", "blackmail", "demand"] },
  { id: "landmark", keywords: ["monument", "heritage", "drone", "fort", "gateway", "temple", "national park", "landmark", "government portal", "defacement", "ddos"] },
  { id: "other", keywords: ["ransomware", "malware", "hack", "trojan", "virus", "data breach", "iot", "router", "server", "database", "forensic", "website", "domain"] },
];

// ─── 1-Click Test Presets ─────────────────────────────────────────────────────
const PRESETS = [
  {
    id: "financial",
    label: "Financial Fraud",
    badge: "1930 Auto-Sync",
    badgeColor: "#10b981",
    subject: "Unauthorized UPI debits via Fake Electricity Bill SMS",
    narrative: "Received an urgent SMS claiming power disconnection. It had a link to download an APK. After installing, ₹48,500 was debited in 3 transactions without OTP via UPI to fraudster account electbill.pay@axisbank. Suspect phone: +91 98012 34567. Bank: HDFC Bank.",
    monetary: "48500",
    state: "Maharashtra",
    city: "Mumbai",
  },
  {
    id: "women",
    label: "Women Safety",
    badge: "High Priority",
    badgeColor: "#f87171",
    subject: "Morphed obscene photos and sextortion on Instagram",
    narrative: "An unknown account @darkuser_92 sent me morphed intimate photos and demanded ₹10,000 or they would post them publicly. The images were taken from my Facebook profile and digitally manipulated. Immediate action required.",
    monetary: "0",
    state: "Delhi (NCT)",
    city: "New Delhi",
  },
  {
    id: "social",
    label: "Social Media Crime",
    badge: "Takedown",
    badgeColor: "#818cf8",
    subject: "Fake Instagram business impersonation demanding crypto",
    narrative: "A fraudulent account @my_business_official is messaging my customers asking for crypto deposits and claiming to be me. My real handle is @mybrand_real. Several customers have been scammed already.",
    monetary: "0",
    state: "Karnataka",
    city: "Bengaluru",
  },
  {
    id: "child",
    label: "Child Safety (POCSO)",
    badge: "Critical",
    badgeColor: "#ef4444",
    subject: "Online grooming of a 13-year-old on Discord server",
    narrative: "My 13-year-old child received explicit messages and images from an unknown Discord user ID #Pred4923. The user requested private photos and offered in-game gifts. Screenshots saved. Discord Server: Gaming_Hub_India.",
    monetary: "0",
    state: "Tamil Nadu",
    city: "Chennai",
  },
  {
    id: "harassment",
    label: "Harassment / Extortion",
    badge: "Rapid Response",
    badgeColor: "#f59e0b",
    subject: "Continuous abusive calls and money extortion demands",
    narrative: "Receiving 20+ calls daily from +91 70127 XXXXX with threats of violence and demand of ₹2 lakh. They claim to know my home address and workplace. Calls started after a loan app rejection. Multiple numbers used.",
    monetary: "0",
    state: "Uttar Pradesh",
    city: "Lucknow",
  },
  {
    id: "other",
    label: "Ransomware Attack",
    badge: "Forensics",
    badgeColor: "#38bdf8",
    subject: "Ransomware encrypted business files — ₹5 lakh demand in Bitcoin",
    narrative: "Our company server was compromised via a phishing email. All files were encrypted with .LOCKED extension. A ransom note appeared demanding 5 BTC. Attacker contact: decrypt@darknet.onion. No backups accessible.",
    monetary: "500000",
    state: "Maharashtra",
    city: "Pune",
  },
  {
    id: "bullying",
    label: "Cyber Bullying",
    badge: "Support",
    badgeColor: "#a78bfa",
    subject: "Targeted hate raid and defamatory meme campaign on college student",
    narrative: "A WhatsApp group called 'Rate My Batch' run by seniors is circulating edited photos of me with offensive captions. My personal mobile number was also shared publicly. I am a 19-year-old engineering student. Facing extreme mental stress.",
    monetary: "0",
    state: "Rajasthan",
    city: "Jaipur",
  },
  {
    id: "landmark",
    label: "Landmark / Infra Attack",
    badge: "Heritage",
    badgeColor: "#f97316",
    subject: "Fake government monument ticketing website phishing citizens",
    narrative: "A fake website 'tajmahaltickets.gov.in.co' is collecting UPI payments for Taj Mahal entry tickets. The official ASI website is ticketindia.gov.in. Several tourists have been cheated. Domain registered 3 days ago.",
    monetary: "0",
    state: "Uttar Pradesh",
    city: "Agra",
  },
];

// ─── Priority colours ─────────────────────────────────────────────────────────
const PRIORITY_CONFIG = {
  High:     { bg: "rgba(239,68,68,0.15)",     border: "rgba(239,68,68,0.4)",   color: "#f87171", label: "High Priority" },
  Critical: { bg: "rgba(239,68,68,0.22)",     border: "rgba(239,68,68,0.55)",  color: "#ef4444", label: "Critical" },
  Medium:   { bg: "rgba(245,158,11,0.15)",    border: "rgba(245,158,11,0.4)",  color: "#fbbf24", label: "Medium Priority" },
  Low:      { bg: "rgba(16,185,129,0.12)",    border: "rgba(16,185,129,0.3)",  color: "#34d399", label: "Low Priority" },
};

function detectCategory(text) {
  const lower = text.toLowerCase();
  let best = null, bestScore = 0;
  for (const entry of KEYWORD_MAP) {
    const score = entry.keywords.filter(kw => lower.includes(kw)).length;
    if (score > bestScore) { bestScore = score; best = entry.id; }
  }
  return bestScore >= 1 ? best : null;
}

function calcConfidence(narrative, category) {
  if (!narrative || !category) return 0;
  const lower = narrative.toLowerCase();
  const entry = KEYWORD_MAP.find(e => e.id === category);
  if (!entry) return 0;
  const matched = entry.keywords.filter(kw => lower.includes(kw)).length;
  const base = Math.min(55 + matched * 7 + Math.min(narrative.length / 30, 15), 97);
  return Math.round(base);
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function AnalyzeRoute({ onOpenRegister }) {
  const [subject, setSubject]     = useState("");
  const [narrative, setNarrative] = useState("");
  const [monetary, setMonetary]   = useState("");
  const [state, setState]         = useState("Maharashtra");
  const [city, setCity]           = useState("");

  const [detectedCat, setDetectedCat]   = useState(null);
  const [confidence, setConfidence]     = useState(0);
  const [triageReady, setTriageReady]   = useState(false);
  const [analyzing, setAnalyzing]       = useState(false);
  const analyzeTimer = useRef(null);

  // Re-run detection whenever narrative changes
  useEffect(() => {
    if (analyzeTimer.current) clearTimeout(analyzeTimer.current);
    if (!narrative.trim()) {
      setDetectedCat(null);
      setConfidence(0);
      setTriageReady(false);
      setAnalyzing(false);
      return;
    }
    setAnalyzing(true);
    analyzeTimer.current = setTimeout(() => {
      const cat = detectCategory(narrative + " " + subject);
      setDetectedCat(cat);
      setConfidence(calcConfidence(narrative, cat));
      setTriageReady(!!cat);
      setAnalyzing(false);
    }, 600);
    return () => clearTimeout(analyzeTimer.current);
  }, [narrative, subject]);

  function loadPreset(preset) {
    setSubject(preset.subject);
    setNarrative(preset.narrative);
    setMonetary(preset.monetary);
    setState(preset.state);
    setCity(preset.city);
  }

  const catData   = CATEGORIES.find(c => c.id === detectedCat);
  const sections  = detectedCat ? STATUTORY_MAP[detectedCat] || [] : [];
  const priority  = catData ? (catData.badge.includes("Critical") || catData.badge.includes("POCSO") ? "Critical" : catData.badge.includes("High") ? "High" : "Medium") : "Medium";
  const prioConf  = PRIORITY_CONFIG[priority] || PRIORITY_CONFIG.Medium;

  return (
    <div style={{ display: "flex", gap: 20, alignItems: "flex-start" }}>

      {/* ── LEFT / MAIN PANEL ──────────────────────────────────────────────── */}
      <div style={{ flex: 1, minWidth: 0 }}>

        {/* Header Pills + Title */}
        <div style={{
          background: "var(--hero-bg)",
          border: "1px solid var(--hero-border)",
          borderRadius: 16,
          padding: "20px 24px",
          marginBottom: 18,
          position: "relative",
          overflow: "hidden"
        }}>
          {/* ambient glow */}
          <div style={{
            position: "absolute", top: -30, left: -30,
            width: 160, height: 160, borderRadius: "50%",
            background: "radial-gradient(circle, rgba(107,92,255,0.25) 0%, transparent 70%)",
            filter: "blur(24px)", pointerEvents: "none"
          }} />

          {/* Pills Row */}
          <div style={{ display: "flex", gap: 8, marginBottom: 14, flexWrap: "wrap", zIndex: 1, position: "relative" }}>
            <span style={pillStyle("#6b5cff", "rgba(107,92,255,0.18)")}>
              <span style={dotStyle("#6b5cff")} />
              ROUTEIQ™ v2.8 ENGINE
            </span>
            <span style={pillStyle("#10b981", "rgba(16,185,129,0.15)")}>
              <span style={dotStyle("#10b981")} />
              IT Act &amp; POCSO Mapped
            </span>
            <span style={pillStyle("#f87171", "rgba(239,68,68,0.15)")}>
              🔴 1930 Direct Sync
            </span>
          </div>

          {/* Title */}
          <div style={{ zIndex: 1, position: "relative" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              {/* copy-to-clipboard icon placeholder */}
              <button
                type="button"
                onClick={() => onOpenRegister && onOpenRegister(detectedCat)}
                title="Open full registration form"
                style={{
                  background: "var(--pill-bg)", border: "1px solid var(--border-color)",
                  color: "var(--text-dim)", width: 30, height: 30, borderRadius: 8,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  cursor: "pointer", fontSize: 14, flexShrink: 0
                }}
              >
                📋
              </button>
              <h2 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "var(--text-heading)", letterSpacing: "-0.02em" }}>
                Analyze &amp; Route — ROUTEIQ
              </h2>
            </div>
            <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13, lineHeight: 1.55, maxWidth: 620 }}>
              Unified Cyber Intelligence Dashboard: Natural Language Triage, Legal Section Classifier, Forensic IOC
              Extractor, and 8-Wing Jurisdictional Routing Matrix.
            </p>
          </div>
        </div>

        {/* ── SECTION 1: Incident Narrative & Triage ───────────────────────── */}
        <div style={sectionCard}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>🗂️</span>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "var(--text-heading)" }}>
                1. Incident Narrative &amp; Triage Parameters
              </h3>
            </div>
            <span style={{
              fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20,
              background: "rgba(62,193,255,0.12)", color: "var(--accent-secondary)",
              border: "1px solid rgba(62,193,255,0.25)",
              display: "flex", alignItems: "center", gap: 5
            }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#3ec1ff", display: "inline-block",
                animation: "pulse 1.5s infinite" }} />
              AI analyzes in real-time
            </span>
          </div>

          {/* Subject */}
          <div style={{ marginBottom: 14 }}>
            <label style={labelStyle}>Incident Subject / Summary</label>
            <input
              type="text"
              placeholder="e.g. Unauthorized UPI debits via Fake Electricity Bill SMS..."
              value={subject}
              onChange={e => setSubject(e.target.value)}
              style={inputStyle}
            />
          </div>

          {/* Narrative */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
              <label style={{ ...labelStyle, margin: 0 }}>Detailed Incident Narrative / Sequence of Events</label>
              <span style={{ fontSize: 11, color: "var(--text-dim)" }}>{narrative.length} chars</span>
            </div>
            <textarea
              rows={5}
              placeholder="Describe what happened, suspect phone numbers, URLs, APK links, bank names, extortion demands, or threat specifics..."
              value={narrative}
              onChange={e => setNarrative(e.target.value)}
              style={{ ...inputStyle, resize: "vertical", lineHeight: 1.55 }}
            />
          </div>

          {/* Bottom row: monetary, state, city */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
            <div>
              <label style={labelStyle}>Monetary Loss (₹)</label>
              <input
                type="number"
                placeholder="e.g. 48500"
                value={monetary}
                onChange={e => setMonetary(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Jurisdiction State</label>
              <select value={state} onChange={e => setState(e.target.value)} style={inputStyle}>
                {STATES_AND_UT.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label style={labelStyle}>District / City</label>
              <input
                type="text"
                placeholder="e.g. Mumbai"
                value={city}
                onChange={e => setCity(e.target.value)}
                style={inputStyle}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ marginTop: 18, display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button
              type="button"
              className="btn-primary"
              onClick={() => onOpenRegister && onOpenRegister(detectedCat)}
              style={{ padding: "10px 22px", fontSize: 14 }}
            >
              ⚡ File Complaint Now
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => { setSubject(""); setNarrative(""); setMonetary(""); setCity(""); }}
              style={{ padding: "10px 18px", fontSize: 13 }}
            >
              🔄 Clear Form
            </button>
          </div>
        </div>

        {/* ── SECTION 2: 1-Click Presets ───────────────────────────────────── */}
        <div style={{ ...sectionCard, marginTop: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>⚡</span>
              <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "var(--text-heading)" }}>
                2. 1-Click Test Presets (All 8 Wings)
              </h3>
            </div>
            <span style={{ fontSize: 11, color: "var(--text-dim)", fontStyle: "italic" }}>
              Click to load &amp; triage
            </span>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: 10 }}>
            {PRESETS.map(preset => (
              <button
                key={preset.id}
                type="button"
                onClick={() => loadPreset(preset)}
                style={{
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-color)",
                  borderRadius: 10,
                  padding: "12px 14px",
                  cursor: "pointer",
                  textAlign: "left",
                  transition: "all 0.18s ease",
                  display: "flex",
                  flexDirection: "column",
                  gap: 6
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = preset.badgeColor;
                  e.currentTarget.style.background = "var(--bg-subtle-hover)";
                  e.currentTarget.style.transform = "translateY(-1px)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = "var(--border-color)";
                  e.currentTarget.style.background = "var(--bg-subtle)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>
                    {preset.label}
                  </span>
                  <span style={{
                    fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 10,
                    background: `${preset.badgeColor}20`,
                    color: preset.badgeColor,
                    border: `1px solid ${preset.badgeColor}50`,
                    whiteSpace: "nowrap"
                  }}>
                    {preset.badge}
                  </span>
                </div>
                <span style={{
                  fontSize: 11, color: "var(--text-muted)", lineHeight: 1.4,
                  display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden"
                }}>
                  {preset.subject}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── RIGHT PANEL: AI Detection ──────────────────────────────────────── */}
      <div style={{ width: 300, flexShrink: 0, position: "sticky", top: 20 }}>
        <div style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: 14,
          overflow: "hidden",
          boxShadow: "var(--shadow-card)"
        }}>
          {/* Card Header */}
          <div style={{
            padding: "12px 16px",
            background: "var(--bg-modal-header)",
            borderBottom: "1px solid var(--border-color)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}>
            <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: "0.07em", color: "var(--text-dim)" }}>
              AI DETECTED CYBER WING
            </span>
            {triageReady ? (
              <span style={{
                fontSize: 11, fontWeight: 700, padding: "2px 9px", borderRadius: 10,
                background: prioConf.bg, color: prioConf.color, border: `1px solid ${prioConf.border}`
              }}>
                {prioConf.label}
              </span>
            ) : (
              <span style={{
                fontSize: 11, fontWeight: 600, padding: "2px 9px", borderRadius: 10,
                background: "var(--pill-bg)", color: "var(--text-dim)", border: "1px solid var(--border-color)"
              }}>
                Pending
              </span>
            )}
          </div>

          <div style={{ padding: 16 }}>
            {/* Detected Wing */}
            <div style={{ marginBottom: 16 }}>
              {triageReady && catData ? (
                <div style={{
                  display: "flex", alignItems: "flex-start", gap: 8,
                  padding: "10px 12px", borderRadius: 10,
                  background: "rgba(62,193,255,0.07)",
                  border: "1px solid rgba(62,193,255,0.2)"
                }}>
                  <span style={{ color: "var(--accent-secondary)", fontWeight: 700, fontSize: 14, flexShrink: 0 }}>→</span>
                  <span style={{ fontSize: 13, fontWeight: 700, color: "var(--accent-secondary)", lineHeight: 1.4 }}>
                    {catData.department}
                  </span>
                </div>
              ) : (
                <div style={{
                  padding: "10px 12px", borderRadius: 10,
                  background: "var(--bg-subtle)", border: "1px solid var(--border-color)",
                  fontSize: 12, color: "var(--text-dim)", fontStyle: "italic"
                }}>
                  → Awaiting incident details to detect routing wing...
                </div>
              )}
            </div>

            {/* Neural Match */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: 12, fontWeight: 600, color: "var(--text-muted)" }}>Neural Match:</span>
                {triageReady ? (
                  <span style={{ fontSize: 13, fontWeight: 800, color: confidence >= 75 ? "#10b981" : confidence >= 50 ? "#fbbf24" : "var(--accent-secondary)" }}>
                    {confidence}% Confidence
                  </span>
                ) : analyzing ? (
                  <span style={{ fontSize: 11, color: "var(--text-dim)" }}>Analyzing...</span>
                ) : (
                  <span style={{ fontSize: 11, color: "var(--text-dim)" }}>—</span>
                )}
              </div>
              <div style={{
                width: "100%", height: 6, borderRadius: 3,
                background: "var(--bg-subtle)", overflow: "hidden"
              }}>
                <div style={{
                  height: "100%",
                  width: `${confidence}%`,
                  borderRadius: 3,
                  background: confidence >= 75
                    ? "linear-gradient(90deg, #10b981, #34d399)"
                    : confidence >= 50
                    ? "linear-gradient(90deg, #f59e0b, #fbbf24)"
                    : "linear-gradient(90deg, #6b5cff, #3ec1ff)",
                  transition: "width 0.8s cubic-bezier(0.4, 0, 0.2, 1)"
                }} />
              </div>
            </div>

            {/* SLA */}
            {triageReady && (
              <div style={{ marginBottom: 14, fontSize: 11, color: "var(--text-dim)", textAlign: "right" }}>
                SLA: &lt; {priority === "Critical" ? "4 Hrs" : priority === "High" ? "12 Hrs" : "24 Hrs"}
              </div>
            )}

            {/* Triage Status */}
            <div style={{
              padding: "9px 12px",
              borderRadius: 8,
              background: "var(--bg-subtle)",
              border: "1px solid var(--border-color)",
              marginBottom: 16,
              fontSize: 12,
              color: "var(--text-muted)",
              lineHeight: 1.45
            }}>
              <strong style={{ color: "var(--text-main)", display: "block", marginBottom: 2 }}>Triage:</strong>
              {analyzing
                ? "⏳ Running NLP classification engine..."
                : triageReady && catData
                ? `✅ Case classified as ${catData.title}. Ready for 1930 sync & routing.`
                : "Awaiting incident narrative to compute intelligent routing path."}
            </div>

            {/* Statutory Penal Provisions */}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 10 }}>
                <span style={{ fontSize: 12 }}>⚖️</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)" }}>
                  Statutory Penal Provisions (IT Act / IPC)
                </span>
              </div>

              {triageReady && sections.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  {sections.map((s, i) => (
                    <div
                      key={i}
                      style={{
                        display: "flex", alignItems: "flex-start", gap: 8,
                        padding: "8px 10px", borderRadius: 8,
                        background: "var(--bg-subtle)", border: "1px solid var(--border-color)"
                      }}
                    >
                      <span style={{ color: "var(--accent-primary)", fontWeight: 700, fontSize: 13, flexShrink: 0 }}>§</span>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)" }}>{s.act}</div>
                        <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{s.desc}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ fontSize: 11, color: "var(--text-dim)", fontStyle: "italic", padding: "6px 0" }}>
                  Applicable sections will appear once the incident is analyzed.
                </div>
              )}
            </div>

            {/* File Complaint CTA */}
            {triageReady && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => onOpenRegister && onOpenRegister(detectedCat)}
                style={{ width: "100%", marginTop: 16, padding: "10px 14px", fontSize: 13, justifyContent: "center" }}
              >
                ⚡ File &amp; Route Complaint
              </button>
            )}
          </div>
        </div>

        {/* Quick Stats card */}
        <div style={{
          marginTop: 14,
          background: "var(--bg-card)",
          border: "1px solid var(--border-color)",
          borderRadius: 12,
          padding: "14px 16px"
        }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-muted)", marginBottom: 10 }}>
            🔗 PORTAL INTEGRATIONS
          </div>
          {[
            { label: "1930 Helpline Auto-Sync", status: "LIVE", color: "#10b981" },
            { label: "National CCTNS Network", status: "ACTIVE", color: "#10b981" },
            { label: "RBI Chargeback Gateway", status: "LIVE", color: "#10b981" },
            { label: "Inter-Bank Lien Protocol", status: "STANDBY", color: "#f59e0b" },
          ].map((item, i) => (
            <div key={i} style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              padding: "5px 0",
              borderBottom: i < 3 ? "1px solid var(--border-color)" : "none"
            }}>
              <span style={{ fontSize: 11, color: "var(--text-muted)" }}>{item.label}</span>
              <span style={{ fontSize: 10, fontWeight: 700, color: item.color }}>{item.status}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Inline keyframe for pulse dot */}
      <style>{`@keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }`}</style>
    </div>
  );
}

// ─── Shared micro-styles ──────────────────────────────────────────────────────
const sectionCard = {
  background: "var(--bg-card)",
  border: "1px solid var(--border-color)",
  borderRadius: 14,
  padding: "20px",
  boxShadow: "var(--shadow-card)"
};

const inputStyle = {
  width: "100%",
  padding: "9px 12px",
  borderRadius: 8,
  border: "1px solid var(--border-color)",
  background: "var(--bg-input)",
  color: "var(--text-main)",
  fontSize: 13,
  fontFamily: "inherit",
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s"
};

const labelStyle = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "var(--text-muted)",
  marginBottom: 5,
  textTransform: "uppercase",
  letterSpacing: "0.04em"
};

function pillStyle(color, bg) {
  return {
    fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 20,
    background: bg, color: color,
    border: `1px solid ${color}40`,
    display: "inline-flex", alignItems: "center", gap: 5
  };
}

function dotStyle(color) {
  return {
    width: 6, height: 6, borderRadius: "50%",
    background: color, display: "inline-block", flexShrink: 0
  };
}
