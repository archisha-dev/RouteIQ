import React from "react";

export default function Sidebar({
  active,
  onChange,
  onNew,
  complaintsCount = 0,
  currentUser,
  theme = "dark",
  onToggleTheme,
  onLogout
}) {
  const items = [
    { key: "dashboard", label: "Dashboard", icon: "📊" },
    { key: "my", label: "My Complaints", icon: "📁", badge: complaintsCount > 0 ? complaintsCount : null },
    { key: "track", label: "Track Complaint", icon: "🔍" },
    { key: "routeiq", label: "Analyze & Route (ROUTEIQ)", icon: "⚡" },
    { key: "help", label: "Help & Support", icon: "🛟" },
    { key: "about", label: "About RouteIQ", icon: "ℹ️" },
  ];

  const user = currentUser || {
    name: "Vikram Deshmukh",
    role: "Citizen",
    avatar: "VD"
  };

  return (
    <aside style={{
      width: 260,
      padding: "24px 18px",
      background: "var(--bg-sidebar)",
      color: "var(--text-main)",
      borderRight: "1px solid var(--border-color)",
      display: "flex",
      flexDirection: "column",
      justifyContent: "space-between",
      flexShrink: 0
    }}>
      <div>
        {/* Brand Header */}
        <div
          onClick={() => onChange("dashboard")}
          style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 24, cursor: "pointer" }}
        >
          <div style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            background: "var(--accent-gradient)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: 16,
            color: "#ffffff",
            boxShadow: "var(--accent-glow)"
          }}>
            RQ
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: "-0.01em", color: "var(--text-heading)" }}>
              ROUTEIQ
            </div>
            <div style={{ color: "var(--text-muted)", fontSize: 11, fontWeight: 500 }}>
              Cyber Crime Intelligence
            </div>
          </div>
        </div>

        {/* Primary CTA Button */}
        <button
          type="button"
          onClick={onNew}
          className="btn-primary"
          style={{
            width: "100%",
            padding: "12px 14px",
            marginBottom: 20,
            justifyContent: "flex-start",
            fontSize: 14
          }}
        >
          <span style={{ fontSize: 18 }}>+</span> New Complaint
        </button>

        {/* Navigation Items */}
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {items.map(it => {
            const isActive = active === it.key;

            return (
              <button
                key={it.key}
                type="button"
                onClick={() => onChange(it.key)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "11px 14px",
                  borderRadius: 10,
                  border: "none",
                  background: isActive ? "linear-gradient(90deg, rgba(107, 92, 255, 0.18), rgba(62, 193, 255, 0.06))" : "transparent",
                  color: isActive ? "var(--text-heading)" : "var(--text-muted)",
                  fontWeight: isActive ? 600 : 500,
                  textAlign: "left",
                  cursor: "pointer",
                  borderLeft: isActive ? "3px solid var(--accent-primary)" : "3px solid transparent",
                  transition: "all 0.15s ease"
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 16 }}>{it.icon}</span>
                  <span style={{ fontSize: 13 }}>{it.label}</span>
                </div>

                {it.badge && (
                  <span style={{
                    fontSize: 11,
                    fontWeight: 700,
                    padding: "2px 7px",
                    borderRadius: 10,
                    background: isActive ? "var(--accent-gradient)" : "var(--pill-bg)",
                    color: "#ffffff"
                  }}>
                    {it.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer User Info, Theme Switcher & Logout */}
      <div>
        {/* User Status Card */}
        <div style={{
          padding: "10px 12px",
          borderRadius: 10,
          background: "var(--bg-subtle)",
          border: "1px solid var(--border-color)",
          marginBottom: 10,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, overflow: "hidden" }}>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: "50%",
              background: "var(--accent-gradient)",
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 11,
              fontWeight: 700,
              flexShrink: 0
            }}>
              {user.avatar || user.name.substring(0, 2).toUpperCase()}
            </div>
            <div style={{ overflow: "hidden" }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
                {user.name}
              </div>
              <div style={{ fontSize: 10, color: "var(--text-muted)" }}>
                {user.role}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            title="Sign Out / Logout"
            aria-label="Logout"
            style={{
              background: "transparent",
              border: "none",
              color: "#f87171",
              fontSize: 14,
              cursor: "pointer",
              padding: "4px 6px",
              borderRadius: 6
            }}
          >
            🚪
          </button>
        </div>

        {/* Emergency Helpline Pill */}
        <div style={{
          padding: "10px 12px",
          borderRadius: 10,
          background: "rgba(239, 68, 68, 0.1)",
          border: "1px solid rgba(239, 68, 68, 0.2)",
          marginBottom: 10
        }}>
          <div style={{ fontSize: 11, color: "#f87171", fontWeight: 700 }}>
            🚨 Emergency Helpline
          </div>
          <div style={{ fontSize: 12, fontWeight: 700, color: "var(--text-heading)", marginTop: 2 }}>
            Dial 1930 (24x7 Free)
          </div>
        </div>

        {/* Security Badge */}
        <div style={{
          padding: "10px 12px",
          borderRadius: 10,
          background: "var(--bg-subtle)",
          border: "1px solid var(--border-color)",
          color: "var(--text-muted)"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ fontSize: 13 }}>🔒</span>
            <div style={{ fontWeight: 700, fontSize: 11, color: "var(--text-main)" }}>
              256-Bit Encrypted
            </div>
          </div>
          <div style={{ fontSize: 10, color: "var(--text-dim)", marginTop: 2 }}>
            Law Enforcement Standard
          </div>
        </div>
      </div>
    </aside>
  );
}