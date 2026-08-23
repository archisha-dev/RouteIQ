import React from "react";

export default function Hero({ onRegister, onTrack }) {
  return (
    <div style={{
      background: "var(--hero-bg)",
      padding: "24px 28px",
      borderRadius: "16px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      border: "1px solid var(--hero-border)",
      boxShadow: "var(--shadow-card)",
      position: "relative",
      overflow: "hidden",
      gap: 20
    }}>
      {/* Background ambient glow */}
      <div style={{
        position: "absolute",
        top: -40,
        left: -40,
        width: 160,
        height: 160,
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(107, 92, 255, 0.2) 0%, transparent 70%)",
        filter: "blur(20px)",
        pointerEvents: "none"
      }} />

      <div style={{ flex: 1, zIndex: 1 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8, flexWrap: "wrap" }}>
          <span style={{
            fontSize: 11,
            fontWeight: 700,
            padding: "3px 10px",
            borderRadius: 20,
            background: "rgba(107, 92, 255, 0.15)",
            color: "var(--accent-primary)",
            border: "1px solid rgba(107, 92, 255, 0.3)",
            display: "inline-flex",
            alignItems: "center",
            gap: 6
          }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent-secondary)", display: "inline-block" }} />
            RouteIQ Intelligence Portal 2.0
          </span>

          <span style={{
            fontSize: 11,
            fontWeight: 600,
            padding: "3px 10px",
            borderRadius: 20,
            background: "rgba(239, 68, 68, 0.12)",
            color: "#f87171",
            border: "1px solid rgba(239, 68, 68, 0.25)"
          }}>
            📞 Helpline: 1930
          </span>
        </div>

        <h2 style={{ margin: 0, fontSize: 24, fontWeight: 700, color: "var(--text-heading)" }}>
          File a Cyber Crime Complaint
        </h2>
        <p style={{ margin: "8px 0 0 0", color: "var(--text-muted)", fontSize: 14, maxWidth: 640, lineHeight: 1.5 }}>
          Provide accurate details and our AI model will immediately analyze, classify, and route your complaint directly to the specialized cyber cell division.
        </p>

<<<<<<< HEAD
        
=======
        {/* Action Button Row */}
        <div style={{ display: "flex", gap: 12, marginTop: 18, flexWrap: "wrap", alignItems: "center" }}>
         <button
  type="button"
  onClick={onRegister}
  className="btn-primary"
  style={{ padding: "10px 20px", fontSize: 14 }}
>
  📝 Register New Complaint
</button>

<button
            type="button"
            onClick={onTrack}
            className="btn-secondary"
            style={{ padding: "10px 18px", fontSize: 14 }}
          >
            🔍 Track Existing Complaint
          </button>
        </div>
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc

         
        {/* Quick Highlights */}
        <div style={{ display: "flex", gap: 20, marginTop: 20, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-main)" }}>
            <span style={{ color: "#10b981", fontWeight: 700 }}>✓</span> Real-time 1930 Portal Integration
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-main)" }}>
            <span style={{ color: "#0284c7", fontWeight: 700 }}>✓</span> End-to-End 256-bit Encryption
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "var(--text-main)" }}>
            <span style={{ color: "#8b5cf6", fontWeight: 700 }}>✓</span> Immediate FIR Acknowledgment
          </div>
        </div>
      </div>

      {/* Cyber Shield Visual Graphic */}
      <div style={{
        width: 140,
        height: 110,
        borderRadius: 14,
        background: "var(--hero-shield-bg)",
        border: "1px solid var(--hero-border)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: "var(--shadow-card)",
        flexShrink: 0
      }}>
        <svg width="52" height="52" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
          <defs>
            <linearGradient id="shieldGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#0284c7" />
            </linearGradient>
          </defs>
          <rect x="8" y="4" width="48" height="56" rx="10" fill="rgba(99, 102, 241, 0.12)" />
          <path d="M32 10L46 16V26C46 39.5 32 47 32 47C32 47 18 39.5 18 26V16L32 10Z" stroke="url(#shieldGrad)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" fill="rgba(99, 102, 241, 0.08)" />
          <rect x="27" y="27" width="10" height="9" rx="2" fill="none" stroke="#0284c7" strokeWidth="1.8" />
          <path d="M29 27V24C29 22.3431 30.3431 21 32 21C33.6569 21 35 22.3431 35 24V27" stroke="#0284c7" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span style={{ fontSize: 10, fontWeight: 700, color: "var(--text-muted)", marginTop: 4, letterSpacing: "0.06em" }}>
          ROUTEIQ SHIELD
        </span>
      </div>
    </div>
  );
}