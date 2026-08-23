import React, { useState } from "react";

export const DEMO_CITIZEN = {
  id: "USR-88219",
  name: "Vikram Deshmukh",
  phone: "+91 98201 45872",
  email: "vikram.deshmukh@routeiq-demo.in",
  role: "Citizen",
  badge: null,
  department: null,
  location: "Mumbai, Maharashtra",
  city: "Mumbai",
  state: "Maharashtra",
  isVerified: true,
  avatar: "VD"
};

export const DEMO_OFFICER = {
  id: "OFF-40921",
  name: "Insp. Rajesh Sharma",
  phone: "+91 98112 34509",
  email: "r.sharma@cybercell.gov.in",
  role: "Cyber Cell Officer",
  badge: "Badge #4092",
  department: "National Cyber Financial Fraud Unit",
  location: "New Delhi (NCT)",
  city: "New Delhi",
  state: "Delhi (NCT)",
  isVerified: true,
  avatar: "RS"
};

export default function AuthView({ onLogin, onGuestAccess, currentTheme, onToggleTheme }) {
  const [activeTab, setActiveTab] = useState("citizen"); // "citizen" | "officer"
  const [formData, setFormData] = useState({
    name: "",
    contact: "",
    email: "",
    state: "Maharashtra",
    city: "Mumbai",
    badgeNumber: "",
    department: "Cyber Crime Cell",
    otp: "849201"
  });
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState("");

  const handleCustomLogin = (e) => {
    e.preventDefault();
    setError("");

    if (activeTab === "citizen") {
      if (!formData.name.trim()) {
        setError("Please enter your full legal name.");
        return;
      }
      if (!formData.contact.trim() || formData.contact.trim().length < 10) {
        setError("Please enter a valid 10-digit mobile number.");
        return;
      }

      const initials = formData.name.trim().split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
      const newUser = {
        id: `USR-${Math.floor(10000 + Math.random() * 90000)}`,
        name: formData.name.trim(),
        phone: formData.contact.trim(),
        email: formData.email.trim() || `${formData.name.toLowerCase().replace(/\s+/g, ".")}@example.com`,
        role: "Citizen",
        badge: null,
        department: null,
        location: `${formData.city || "Mumbai"}, ${formData.state || "Maharashtra"}`,
        city: formData.city || "Mumbai",
        state: formData.state || "Maharashtra",
        isVerified: true,
        avatar: initials || "UC"
      };

      onLogin(newUser);
    } else {
      if (!formData.name.trim()) {
        setError("Please enter officer name.");
        return;
      }
      if (!formData.badgeNumber.trim()) {
        setError("Please provide official badge / station ID.");
        return;
      }

      const initials = formData.name.trim().split(" ").map(w => w[0]).join("").substring(0, 2).toUpperCase();
      const newOfficer = {
        id: `OFF-${Math.floor(10000 + Math.random() * 90000)}`,
        name: formData.name.trim().startsWith("Insp.") || formData.name.trim().startsWith("SI") ? formData.name.trim() : `Insp. ${formData.name.trim()}`,
        phone: formData.contact.trim() || "+91 98765 43210",
        email: formData.email.trim() || "officer@cybercell.gov.in",
        role: "Cyber Cell Officer",
        badge: `Badge #${formData.badgeNumber.replace(/[^0-9]/g, "") || "4092"}`,
        department: formData.department || "Cyber Investigation Division",
        location: `${formData.city || "New Delhi"}, ${formData.state || "Delhi"}`,
        city: formData.city || "New Delhi",
        state: formData.state || "Delhi",
        isVerified: true,
        avatar: initials || "CO"
      };

      onLogin(newOfficer);
    }
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "var(--bg-primary)",
      color: "var(--text-main)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px 16px",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Ambient background glow effects */}
      <div style={{
        position: "absolute",
        top: "-10%",
        left: "20%",
        width: "500px",
        height: "500px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(107, 92, 255, 0.15) 0%, transparent 70%)",
        filter: "blur(60px)",
        pointerEvents: "none"
      }} />
      <div style={{
        position: "absolute",
        bottom: "-10%",
        right: "20%",
        width: "450px",
        height: "450px",
        borderRadius: "50%",
        background: "radial-gradient(circle, rgba(62, 193, 255, 0.12) 0%, transparent 70%)",
        filter: "blur(60px)",
        pointerEvents: "none"
      }} />

      {/* Top Controls: Theme Switcher */}
      <div style={{
        position: "absolute",
        top: 20,
        right: 24,
        display: "flex",
        alignItems: "center",
        gap: 12,
        zIndex: 20
      }}>
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="Toggle theme"
          style={{
            background: "var(--pill-bg)",
            border: "1px solid var(--border-color)",
            color: "var(--text-main)",
            padding: "8px 14px",
            borderRadius: 20,
            fontSize: 13,
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <span>{currentTheme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}</span>
        </button>
      </div>

      {/* Main Login Card */}
      <div className="modal-animate" style={{
        width: "100%",
        maxWidth: 520,
        background: "var(--bg-modal)",
        border: "1px solid var(--border-color)",
        borderRadius: 20,
        boxShadow: "var(--shadow-modal)",
        overflow: "hidden",
        position: "relative",
        zIndex: 10
      }}>
        {/* Header Branding */}
        <div style={{
          padding: "28px 28px 20px",
          background: "var(--hero-bg)",
          borderBottom: "1px solid var(--border-color)",
          textAlign: "center"
        }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: 14,
            background: "var(--accent-gradient)",
            color: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: 20,
            margin: "0 auto 12px",
            boxShadow: "var(--accent-glow)"
          }}>
            RQ
          </div>

          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            padding: "3px 10px",
            borderRadius: 20,
            background: "rgba(107, 92, 255, 0.15)",
            color: "var(--accent-primary)",
            fontSize: 11,
            fontWeight: 700,
            marginBottom: 8,
            border: "1px solid rgba(107, 92, 255, 0.3)"
          }}>
            🔒 256-BIT ENCRYPTED CITIZEN PORTAL
          </div>

          <h2 style={{ margin: "0 0 4px", fontSize: 22, color: "var(--text-heading)" }}>
            Welcome to RouteIQ
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            Unified Cyber Crime Intelligence, Classification & Incident Management
          </p>
        </div>

        {/* 1-Click Quick Demo Sign-in Row */}
        <div style={{
          padding: "16px 24px",
          background: "var(--bg-subtle)",
          borderBottom: "1px solid var(--border-color)"
        }}>
          <div style={{
            fontSize: 11,
            fontWeight: 700,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.05em",
            marginBottom: 10,
            textAlign: "center"
          }}>
            ⚡ 1-Click Instant Demo Login
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <button
              type="button"
              onClick={() => onLogin(DEMO_CITIZEN)}
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                background: "var(--bg-card)",
                border: "1px solid rgba(107, 92, 255, 0.3)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-primary)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(107, 92, 255, 0.3)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
                <span style={{ fontSize: 14 }}>👤</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>Citizen Demo</span>
              </div>
              <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Vikram Deshmukh (MH)</span>
              <span style={{ fontSize: 10, color: "#10b981", fontWeight: 600, marginTop: 4 }}>● Verified Account ➔</span>
            </button>

            <button
              type="button"
              onClick={() => onLogin(DEMO_OFFICER)}
              style={{
                padding: "10px 12px",
                borderRadius: 10,
                background: "var(--bg-card)",
                border: "1px solid rgba(62, 193, 255, 0.3)",
                display: "flex",
                flexDirection: "column",
                alignItems: "flex-start",
                textAlign: "left",
                cursor: "pointer",
                transition: "all 0.2s ease"
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "var(--accent-secondary)";
                e.currentTarget.style.transform = "translateY(-2px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(62, 193, 255, 0.3)";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6, width: "100%" }}>
                <span style={{ fontSize: 14 }}>👮‍♂️</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>Officer Demo</span>
              </div>
              <span style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 2 }}>Insp. Rajesh Sharma</span>
              <span style={{ fontSize: 10, color: "#38bdf8", fontWeight: 600, marginTop: 4 }}>● Cyber Cell Lead ➔</span>
            </button>
          </div>
        </div>

        {/* Tab Switcher: Custom Sign-in */}
        <div style={{ padding: "20px 24px" }}>
          <div style={{
            display: "flex",
            background: "var(--pill-bg)",
            borderRadius: 10,
            padding: 4,
            marginBottom: 20
          }}>
            <button
              type="button"
              onClick={() => { setActiveTab("citizen"); setError(""); }}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: 8,
                border: "none",
                fontSize: 13,
                fontWeight: 600,
                background: activeTab === "citizen" ? "var(--bg-card)" : "transparent",
                color: activeTab === "citizen" ? "var(--text-heading)" : "var(--text-muted)",
                boxShadow: activeTab === "citizen" ? "0 2px 8px rgba(0,0,0,0.1)" : "none",
                cursor: "pointer"
              }}
            >
              👤 Citizen Sign-In
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab("officer"); setError(""); }}
              style={{
                flex: 1,
                padding: "8px 12px",
                borderRadius: 8,
                border: "none",
                fontSize: 13,
                fontWeight: 600,
                background: activeTab === "officer" ? "var(--bg-card)" : "transparent",
                color: activeTab === "officer" ? "var(--text-heading)" : "var(--text-muted)",
                boxShadow: activeTab === "officer" ? "0 2px 8px rgba(0,0,0,0.1)" : "none",
                cursor: "pointer"
              }}
            >
              🏛️ Cyber Officer Portal
            </button>
          </div>

          {error && (
            <div style={{
              background: "rgba(239, 68, 68, 0.12)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#f87171",
              padding: "10px 14px",
              borderRadius: 8,
              fontSize: 13,
              marginBottom: 16,
              display: "flex",
              alignItems: "center",
              gap: 8
            }}>
              <span>⚠️</span> {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleCustomLogin}>
            <div className="form-group">
              <label>
                {activeTab === "citizen" ? "Full Name *" : "Officer Full Name & Designation *"}
              </label>
              <input
                type="text"
                placeholder={activeTab === "citizen" ? "e.g. Vikram Deshmukh" : "e.g. Insp. Rajesh Sharma"}
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>

            {activeTab === "citizen" ? (
              <>
                <div className="form-group">
                  <label>Mobile Number (For SMS & Tracking OTP) *</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="tel"
                      placeholder="e.g. 9820145872"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setOtpSent(true)}
                      className="btn-secondary"
                      style={{ padding: "8px 12px", fontSize: 12, flexShrink: 0 }}
                    >
                      {otpSent ? "✓ Sent" : "Send OTP"}
                    </button>
                  </div>
                  {otpSent && (
                    <div style={{ fontSize: 11, color: "#34d399", marginTop: 4 }}>
                      ✓ OTP sent to your number. (Demo OTP pre-filled)
                    </div>
                  )}
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="form-group">
                    <label>State / UT</label>
                    <input
                      type="text"
                      value={formData.state}
                      onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>City / District</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    />
                  </div>
                </div>
              </>
            ) : (
              <>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                  <div className="form-group">
                    <label>Official Badge / ID *</label>
                    <input
                      type="text"
                      placeholder="e.g. Badge #4092"
                      value={formData.badgeNumber}
                      onChange={(e) => setFormData({ ...formData, badgeNumber: e.target.value })}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Mobile Number</label>
                    <input
                      type="tel"
                      placeholder="e.g. 9811234509"
                      value={formData.contact}
                      onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Department / Wing</label>
                  <select
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <option value="National Cyber Financial Fraud Unit">National Cyber Financial Fraud Unit</option>
                    <option value="Women & Child Cyber Protection Wing">Women & Child Cyber Protection Wing</option>
                    <option value="Cyber Threat Intelligence & Forensics Cell">Cyber Threat Intelligence & Forensics Cell</option>
                    <option value="Special Crimes & Ransomware Unit">Special Crimes & Ransomware Unit</option>
                  </select>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%", padding: "12px", fontSize: 14, marginTop: 6 }}
            >
              Sign In to RouteIQ Portal →
            </button>
          </form>

          {/* Guest Access Option */}
          <div style={{ textAlign: "center", marginTop: 14 }}>
            <button
              type="button"
              onClick={onGuestAccess}
              style={{
                background: "transparent",
                border: "none",
                color: "var(--text-muted)",
                fontSize: 13,
                cursor: "pointer",
                textDecoration: "underline"
              }}
            >
              Or browse portal as Anonymous Citizen
            </button>
          </div>
        </div>

        {/* Footer info & 1930 Helpline */}
        <div style={{
          padding: "14px 24px",
          background: "var(--bg-subtle)",
          borderTop: "1px solid var(--border-color)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 12,
          color: "var(--text-muted)"
        }}>
          <div>🚨 Emergency 24x7: <strong>1930</strong></div>
          <div>MHA Law Enforcement Compliant</div>
        </div>
      </div>
    </div>
  );
}
