import React, { useState } from "react";

export default function Topbar({
  onGoHome,
  onViewChange,
  activeView,
<<<<<<< HEAD
  theme = "dark",
  onToggleTheme,
  notifications = [],
  currentUser,
  onLogout,
  onSwitchAccount
=======
  notifications = [],
  onLogout
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
}) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const defaultNotifications =
    notifications.length > 0
      ? notifications
      : [
          {
            id: 1,
            title: "1930 Portal Auto-Sync Active",
            desc: "Inter-bank Rapid Financial Lien protocol operational.",
            time: "Just now"
          },
          {
            id: 2,
            title: "Security Advisory",
            desc: "Beware of malicious APK electricity bill extortion SMS.",
            time: "2 hrs ago"
          },
          {
            id: 3,
            title: "Case Update: RQ-2026-89412",
            desc: "Assigned to Inspector Rajesh Sharma, Cyber Cell.",
            time: "1 day ago"
          }
        ];

  const handleLogout = () => {
    setShowProfile(false);
    setShowNotifications(false);

    // Call the logout function provided by App.jsx
    if (typeof onLogout === "function") {
      onLogout();
    } else {
      console.warn("Logout function was not provided by App.jsx");
    }
  };

  const user = currentUser || {
    name: "Vikram Deshmukh",
    role: "Citizen",
    phone: "+91 98201 45872",
    email: "vikram.d@example.com",
    location: "Mumbai, Maharashtra",
    avatar: "VD",
    isVerified: true
  };

  return (
<<<<<<< HEAD
    <header style={{
      display: "flex",
      justifyContent: "flex-end",
      alignItems: "center",
      marginBottom: 20,
      paddingBottom: 14,
      borderBottom: "1px solid var(--border-color)",
      position: "relative",
      zIndex: 50
    }}>
=======
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 20,
        paddingBottom: 14,
        borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
        position: "relative",
        zIndex: 50
      }}
    >
      {/* Navigation Breadcrumbs */}
      <div
        style={{
          display: "flex",
          gap: 14,
          alignItems: "center",
          flexWrap: "wrap"
        }}
      >
        {/* Home */}
        <button
          type="button"
          onClick={onGoHome}
          style={{
            background: "transparent",
            border: "none",
            color:
              activeView === "dashboard" ? "#ffffff" : "#94a3b8",
            fontWeight: activeView === "dashboard" ? 700 : 500,
            fontSize: 14,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: 6
          }}
        >
          <span>🏠</span> Home
        </button>
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc

      {/* Right Controls: Helpline · Bell · Theme · Profile — all in one line */}
      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>

<<<<<<< HEAD
        {/* 1930 Helpline Pill — leftmost in row */}
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: 6,
          padding: "6px 14px",
          borderRadius: 20,
          background: "rgba(239, 68, 68, 0.12)",
          border: "1px solid rgba(239, 68, 68, 0.25)",
          color: "#f87171",
          fontSize: 12,
          fontWeight: 700,
          whiteSpace: "nowrap"
        }}>
          <span>📞</span> 1930 Helpline
        </div>

        {/* Theme Toggle Button */}
        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          aria-label="Toggle Theme"
          style={{
            background: "var(--pill-bg)",
            border: "1px solid var(--border-color)",
            color: "var(--text-main)",
            width: 38,
            height: 38,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            fontSize: 17,
            transition: "all 0.2s ease"
          }}
        >
          {theme === "dark" ? "☀️" : "🌙"}
        </button>

        {/* Notification Bell */}
=======
        {/* My Complaints */}
        <button
          type="button"
          onClick={() => onViewChange("my")}
          style={{
            background: "transparent",
            border: "none",
            color: activeView === "my" ? "#ffffff" : "#94a3b8",
            fontWeight: activeView === "my" ? 700 : 500,
            fontSize: 14,
            cursor: "pointer"
          }}
        >
          My Complaints
        </button>

        <span style={{ color: "rgba(255, 255, 255, 0.2)" }}>/</span>

        {/* Track Status */}
        <button
          type="button"
          onClick={() => onViewChange("track")}
          style={{
            background: "transparent",
            border: "none",
            color: activeView === "track" ? "#ffffff" : "#94a3b8",
            fontWeight: activeView === "track" ? 700 : 500,
            fontSize: 14,
            cursor: "pointer"
          }}
        >
          Track Status
        </button>

        <span style={{ color: "rgba(255, 255, 255, 0.2)" }}>/</span>

        {/* Help */}
        <button
          type="button"
          onClick={() => onViewChange("help")}
          style={{
            background: "transparent",
            border: "none",
            color: activeView === "help" ? "#ffffff" : "#94a3b8",
            fontWeight: activeView === "help" ? 700 : 500,
            fontSize: 14,
            cursor: "pointer"
          }}
        >
          Help & FAQs
        </button>
      </div>

      {/* Right Controls */}
      <div
        style={{
          display: "flex",
          gap: 12,
          alignItems: "center"
        }}
      >
        {/* Helpline */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            padding: "6px 12px",
            borderRadius: 20,
            background: "rgba(239, 68, 68, 0.15)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#fca5a5",
            fontSize: 12,
            fontWeight: 700
          }}
        >
          <span>📞</span> 1930 Helpline
        </div>

        {/* Notifications */}
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfile(false);
            }}
            aria-label="View notifications"
            style={{
              background: "var(--pill-bg)",
              border: "1px solid var(--border-color)",
              color: "var(--text-main)",
              width: 38,
              height: 38,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              position: "relative",
              fontSize: 16
            }}
          >
            🔔
<<<<<<< HEAD
            <span style={{
              position: "absolute",
              top: 6,
              right: 6,
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--accent-secondary)",
              boxShadow: "0 0 8px var(--accent-secondary)"
            }} />
          </button>

          {/* Notifications Dropdown Panel */}
          {showNotifications && (
            <div className="modal-animate" style={{
              position: "absolute",
              top: 48,
              right: 0,
              width: 320,
              background: "var(--bg-modal)",
              border: "1px solid var(--border-color)",
              borderRadius: 12,
              padding: "14px",
              boxShadow: "var(--shadow-dropdown)",
              zIndex: 100
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: "var(--text-heading)" }}>Live Cyber Alerts</span>
                <span style={{ fontSize: 11, color: "var(--accent-secondary)" }}>{defaultNotifications.length} updates</span>
              </div>
              <div style={{ display: "grid", gap: 8 }}>
=======

            <span
              style={{
                position: "absolute",
                top: 6,
                right: 6,
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#38bdf8",
                boxShadow: "0 0 8px #38bdf8"
              }}
            />
          </button>

          {/* Notification Dropdown */}
          {showNotifications && (
            <div
              className="modal-animate"
              style={{
                position: "absolute",
                top: 48,
                right: 0,
                width: 320,
                background: "#0d1527",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: 12,
                padding: "14px",
                boxShadow: "0 15px 35px rgba(0, 0, 0, 0.6)",
                zIndex: 100
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10
                }}
              >
                <span
                  style={{
                    fontSize: 13,
                    fontWeight: 700,
                    color: "#ffffff"
                  }}
                >
                  Live Cyber Alerts
                </span>

                <span
                  style={{
                    fontSize: 11,
                    color: "#38bdf8"
                  }}
                >
                  {defaultNotifications.length} updates
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gap: 8
                }}
              >
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
                {defaultNotifications.map((n, i) => (
                  <div
                    key={n.id || i}
                    style={{
                      padding: "8px 10px",
                      borderRadius: 8,
<<<<<<< HEAD
                      background: "var(--bg-subtle)",
                      border: "1px solid var(--border-color)",
                      fontSize: 12
                    }}
                  >
                    <div style={{ fontWeight: 600, color: "var(--text-heading)" }}>{n.title}</div>
                    <div style={{ color: "var(--text-muted)", fontSize: 11, marginTop: 2 }}>{n.desc}</div>
                    <div style={{ color: "var(--text-dim)", fontSize: 10, marginTop: 4 }}>{n.time}</div>
=======
                      background: "rgba(255, 255, 255, 0.03)",
                      border:
                        "1px solid rgba(255, 255, 255, 0.04)",
                      fontSize: 12
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 600,
                        color: "#f8fafc"
                      }}
                    >
                      {n.title}
                    </div>

                    <div
                      style={{
                        color: "#94a3b8",
                        fontSize: 11,
                        marginTop: 2
                      }}
                    >
                      {n.desc}
                    </div>

                    <div
                      style={{
                        color: "#64748b",
                        fontSize: 10,
                        marginTop: 4
                      }}
                    >
                      {n.time}
                    </div>
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

<<<<<<< HEAD
        

        {/* User Profile Avatar with Dropdown */}
=======
        {/* Profile */}
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
        <div style={{ position: "relative" }}>
          <button
            type="button"
            onClick={() => {
              setShowProfile(!showProfile);
              setShowNotifications(false);
            }}
            aria-label="User profile menu"
            style={{
              width: 38,
              height: 38,
              borderRadius: "50%",
<<<<<<< HEAD
              background: "var(--accent-gradient)",
=======
              background:
                "linear-gradient(135deg, #6b5cff 0%, #3ec1ff 100%)",
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: 13,
              border: "none",
              cursor: "pointer",
              boxShadow: "0 0 12px rgba(107, 92, 255, 0.4)"
            }}
          >
            {user.avatar || user.name.substring(0, 2).toUpperCase()}
          </button>

          {/* Profile Dropdown */}
          {showProfile && (
<<<<<<< HEAD
            <div className="modal-animate" style={{
              position: "absolute",
              top: 48,
              right: 0,
              width: 280,
              background: "var(--bg-modal)",
              border: "1px solid var(--border-color)",
              borderRadius: 14,
              padding: "16px",
              boxShadow: "var(--shadow-dropdown)",
              zIndex: 100,
              color: "var(--text-main)"
            }}>
              {/* Profile Card Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: "50%",
                  background: "var(--accent-gradient)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#ffffff",
                  flexShrink: 0
                }}>
                  {user.avatar || user.name.substring(0, 2).toUpperCase()}
                </div>
                <div style={{ overflow: "hidden" }}>
                  <div style={{ fontWeight: 700, fontSize: 13, color: "var(--text-heading)", whiteSpace: "nowrap", textOverflow: "ellipsis", overflow: "hidden" }}>
                    {user.name}
                  </div>
                  <div style={{ fontSize: 11, color: user.role === "Citizen" ? "#10b981" : "#38bdf8", fontWeight: 600 }}>
                    ● {user.role === "Citizen" ? "Verified Citizen" : (user.badge || "Cyber Official")}
=======
            <div
              className="modal-animate"
              style={{
                position: "absolute",
                top: 48,
                right: 0,
                width: 260,
                background: "#0d1527",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                borderRadius: 12,
                padding: "16px",
                boxShadow: "0 15px 35px rgba(0, 0, 0, 0.6)",
                zIndex: 100
              }}
            >
              {/* User Information */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 12
                }}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: "50%",
                    background:
                      "linear-gradient(135deg, #6b5cff, #3ec1ff)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700,
                    fontSize: 13,
                    color: "#fff"
                  }}
                >
                  VD
                </div>

                <div>
                  <div
                    style={{
                      fontWeight: 700,
                      fontSize: 13,
                      color: "#ffffff"
                    }}
                  >
                    Vikram Deshmukh
                  </div>

                  <div
                    style={{
                      fontSize: 11,
                      color: "#34d399"
                    }}
                  >
                    ● Verified Citizen
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
                  </div>
                </div>
              </div>

<<<<<<< HEAD
              {/* User Metadata */}
              <div style={{
                fontSize: 12,
                color: "var(--text-muted)",
                borderTop: "1px solid var(--border-color)",
                paddingTop: 10,
                display: "grid",
                gap: 4
              }}>
                <div><strong>Phone:</strong> <span style={{ color: "var(--text-main)" }}>{user.phone || "Not set"}</span></div>
                {user.email && <div><strong>Email:</strong> <span style={{ color: "var(--text-main)" }}>{user.email}</span></div>}
                {user.department && <div><strong>Dept:</strong> <span style={{ color: "var(--text-main)" }}>{user.department}</span></div>}
                <div><strong>Location:</strong> <span style={{ color: "var(--text-main)" }}>{user.location || "India"}</span></div>
              </div>

              {/* Theme Toggle in Menu */}
              <div style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: "1px solid var(--border-color)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}>
                <span style={{ fontSize: 12, color: "var(--text-muted)" }}>Current Theme: {theme === "dark" ? "Dark Mode 🌙" : "Light Mode 🌟"}</span>
                <button
                  type="button"
                  onClick={onToggleTheme}
                  style={{
                    background: "var(--pill-bg)",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-main)",
                    padding: "4px 10px",
                    borderRadius: 6,
                    fontSize: 12,
                    display: "flex",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  {theme === "dark" ? "☀️ Light" : "🌙 Dark"}
                </button>
              </div>

              {/* Actions: Switch Account / Sign Out */}
              <div style={{
                marginTop: 12,
                paddingTop: 10,
                borderTop: "1px solid var(--border-color)",
                display: "grid",
                gap: 6
              }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfile(false);
                    if (onSwitchAccount) onSwitchAccount();
                  }}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "var(--bg-subtle)",
                    border: "1px solid var(--border-color)",
                    color: "var(--text-main)",
                    fontSize: 12,
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6
                  }}
                >
                  <span>🔄</span> Switch Account
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setShowProfile(false);
                    if (onLogout) onLogout();
                  }}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: 8,
                    background: "rgba(239, 68, 68, 0.12)",
                    border: "1px solid rgba(239, 68, 68, 0.25)",
                    color: "#f87171",
                    fontSize: 12,
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239, 68, 68, 0.2)"; }}
                  onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239, 68, 68, 0.12)"; }}
                >
                  🔴 Sign Out / Exit Session
=======
              {/* Contact Information */}
              <div
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  borderTop:
                    "1px solid rgba(255, 255, 255, 0.05)",
                  paddingTop: 10
                }}
              >
                <div>
                  <strong>Phone:</strong> +91 98201 45872
                </div>

                <div style={{ marginTop: 4 }}>
                  <strong>Location:</strong> Mumbai, Maharashtra
                </div>
              </div>

              {/* Logout */}
              <div
                style={{
                  borderTop:
                    "1px solid rgba(255, 255, 255, 0.08)",
                  marginTop: 14,
                  paddingTop: 12
                }}
              >
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: 8,
                    border:
                      "1px solid rgba(239, 68, 68, 0.2)",
                    background: "rgba(239, 68, 68, 0.08)",
                    color: "#fca5a5",
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: "pointer",
                    textAlign: "left",
                    display: "flex",
                    alignItems: "center",
                    gap: 8
                  }}
                >
                  🚪 Logout
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}