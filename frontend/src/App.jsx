import React, { useState, useEffect } from "react";
import { CATEGORIES } from "./data/categories";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Hero from "./components/Hero";
import CategoryCard from "./components/CategoryCard";
import AnalyzeRoute from "./components/AnalyzeRoute";
import ComplaintModal from "./components/ComplaintModal";
import SuccessModal from "./components/SuccessModal";
import MyComplaints from "./components/MyComplaints";
import TrackComplaint from "./components/TrackComplaint";
import HelpSupport from "./components/HelpSupport";
import AboutRouteIQ from "./components/AboutRouteIQ";
import AuthView, { DEMO_CITIZEN } from "./components/AuthView";

const API_BASE_URL = "http://localhost:5000";
const THEME_KEY = "routeiq_theme_pref";
const USER_KEY = "routeiq_auth_user";

function loadThemeFromStorage() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {}
  return window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function loadUserFromStorage() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name) return parsed;
    }
  } catch {}
  return DEMO_CITIZEN;
}

export default function App() {
  const [theme, setTheme] = useState(loadThemeFromStorage);
  const [currentUser, setCurrentUser] = useState(loadUserFromStorage);
  const [view, setView] = useState("dashboard"); // "dashboard" | "my" | "track" | "help" | "about" | "auth" | "routeiq"

  const [complaints, setComplaints] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [preselectCategory, setPreselectCategory] = useState(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [newlyRegisteredComplaint, setNewlyRegisteredComplaint] =
    useState(null);
  const [activeTrackingId, setActiveTrackingId] = useState("");

  const [notifications, setNotifications] = useState([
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
      title: "Case Update",
      desc: "RouteIQ backend connected.",
      time: "1 day ago"
    }
  ]);

  // Apply theme to html root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme]);

  // =========================================================
  // LOAD COMPLAINTS FROM FLASK BACKEND
  // =========================================================
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/history`);

        if (!response.ok) {
          throw new Error("Failed to fetch complaints");
        }

        const data = await response.json();

        const formattedComplaints = data.map((complaint) => ({
          ...complaint,
          id: complaint.case_id,
          matched_indicators: complaint.matched_indicators || [],
          updates: complaint.updates || []
        }));

        setComplaints(formattedComplaints);

        console.log(
          "Complaints loaded from backend:",
          formattedComplaints
        );
      } catch (error) {
        console.error("Failed to load complaints:", error);
      }
    };

    fetchComplaints();
  }, []);

  const toggleTheme = () => {
    setTheme(prev => (prev === "dark" ? "light" : "dark"));
  };

  const handleLogin = (userData) => {
    setCurrentUser(userData);
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(userData));
    } catch {}
    setView("dashboard");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem(USER_KEY);
    } catch {}
  };

  const handleGuestAccess = () => {
    setCurrentUser({
      id: "GUEST-ANON",
      name: "Anonymous Citizen",
      phone: "Confidential",
      email: "anonymous@routeiq-portal.in",
      role: "Guest Citizen",
      badge: null,
      department: null,
      location: "India",
      city: "Online",
      state: "India",
      isVerified: false,
      avatar: "AN"
    });
    setView("dashboard");
  };

  // =========================================================
  // OPEN REGISTRATION MODAL
  // =========================================================

  const handleOpenRegister = (catId = null) => {
    setPreselectCategory(catId);
    setModalOpen(true);
  };

  // =========================================================
  // SUBMIT COMPLAINT TO FLASK BACKEND
  // =========================================================

  const handleFormSubmit = async (complaintData) => {
    try {
      console.log(
        "Sending complaint to backend:",
        complaintData
      );

      // Combine title, description, and specific fields (bank, UPI, fraud type) so pattern analysis captures all indicators
      const specificDetails = complaintData.specificData
        ? Object.entries(complaintData.specificData)
            .filter(([_, v]) => v !== undefined && v !== null && v !== "")
            .map(([k, v]) => `${k}: ${v}`)
            .join(". ")
        : "";

      const fullDescription = [
        complaintData.title,
        complaintData.description,
        specificDetails
      ].filter(Boolean).join(". ");

      const amountVal = 
        complaintData.specificData?.amountLost || 
        complaintData.amount || 
        0;

      const txnIdVal = 
        complaintData.specificData?.transactionId || 
        complaintData.specificData?.upiId || 
        complaintData.txn_id || 
        "";

      const response = await fetch(`${API_BASE_URL}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          description: fullDescription || complaintData.description || "",
          amount: Number(amountVal) || 0,
          txn_id: String(txnIdVal),
          category: complaintData.category || ""
        })
      });

      if (!response.ok) {
        const errorText = await response.text();

        console.error(
          "Backend error:",
          errorText
        );

        throw new Error(
          "Failed to submit complaint"
        );
      }

      const result = await response.json();

      console.log(
        "Backend response:",
        result
      );

      // =====================================================
      // BACKEND IS AUTHORITATIVE FOR THESE FIELDS
      // =====================================================

      const newComplaint = {
        ...complaintData,

        id: result.case_id,

        case_id: result.case_id,
        category: result.category,
        confidence_score: result.confidence_score,
        pattern_score: result.pattern_score,
        matched_indicators:
          result.matched_indicators || [],
        recoverability_score:
          result.recoverability_score,
        department: result.department,
        timestamp: result.timestamp,

        updates: []
      };

      // Add complaint to frontend state
      setComplaints((prev) => [
        newComplaint,
        ...prev
      ]);

      // Add notification
      setNotifications((prev) => [
        {
          id: Date.now(),
          title: `New Case Registered: ${result.case_id}`,
          desc: `Routed to ${result.department}`,
          time: "Just now"
        },
        ...prev
      ]);

      // Show success modal
      setNewlyRegisteredComplaint(
        newComplaint
      );

      setModalOpen(false);
      setSuccessModalOpen(true);

    } catch (error) {
      console.error(
        "Complaint submission failed:",
        error
      );

      alert(
        "Failed to register complaint.\n\n" +
          "Please make sure the RouteIQ Flask backend is running on port 5000."
      );
    }
  };

  // =========================================================
  // ADD COMPLAINT UPDATE
  // =========================================================

  const handleAddComplaintUpdate = (
    complaintId,
    updateObj
  ) => {
    setComplaints((prev) => {
      return prev.map((complaint) => {
        if (complaint.id === complaintId) {
          return {
            ...complaint,

            updates: [
              ...(complaint.updates || []),
              updateObj
            ]
          };
        }

        return complaint;
      });
    });
  };

  // =========================================================
  // TRACK COMPLAINT
  // =========================================================

  const handleTrackComplaint = (id) => {
    setActiveTrackingId(id);
    setView("track");
  };

  // If user is logged out, show Login/Auth view
  if (!currentUser) {
    return (
      <AuthView
        onLogin={handleLogin}
        onGuestAccess={handleGuestAccess}
        currentTheme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      background: "var(--bg-primary)",
      color: "var(--text-main)"
    }}>
      {/* Sidebar */}
      <Sidebar
        active={view}
        onChange={(v) => setView(v)}
        onNew={() => handleOpenRegister(null)}
        complaintsCount={complaints.length}
        currentUser={currentUser}
        theme={theme}
        onToggleTheme={toggleTheme}
        onLogout={handleLogout}
      />

      {/* Main Content */}
      <main
        style={{
          flex: 1,
          padding: "24px 32px",
          overflowY: "auto",
          minWidth: 0
        }}
      >
        {/* Topbar */}
        <Topbar
          onGoHome={() =>
            setView("dashboard")
          }
          onViewChange={(v) =>
            setView(v)
          }
          activeView={view}
          notifications={notifications}
          currentUser={currentUser}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
          onSwitchAccount={() => setCurrentUser(null)}
        />

        {/* =====================================================
            DASHBOARD
        ===================================================== */}

        {view === "dashboard" && (
          <div className="fade-in">
            <Hero
              onRegister={() =>
                handleOpenRegister(null)
              }
              onTrack={() =>
                setView("track")
              }
            />

            {/* Cyber Advisory */}
            <div
              style={{
                marginTop: 18,
                background:
                  "var(--advisory-bg)",
                border:
                  "1px solid var(--advisory-border)",
                borderRadius: 12,
                padding: "12px 18px",
                display: "flex",
                alignItems: "center",
                justifyContent:
                  "space-between",
                gap: 12,
                flexWrap: "wrap"
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10
                }}
              >
                <span
                  style={{
                    fontSize: 20
                  }}
                >
                  📢
                </span>

                <div>
                  <strong
                    style={{
                      color: "#fbbf24",
                      fontSize: 13
                    }}
                  >
                    CYBER ADVISORY:{" "}
                  </strong>

                  <span
                    style={{
                      color: "var(--text-main)",
                      fontSize: 13
                    }}
                  >
                    Surge in fake electricity
                    bill APKs and investment
                    task scams. Never install
                    APK files from unknown SMS.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setView("help")
                }
                style={{
                  background:
                    "transparent",
                  border: "none",
                  color: "var(--accent-secondary)",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer"
                }}
              >
                Read Safety Guide →
              </button>
            </div>

            {/* Category Cards */}
            <section
              aria-labelledby="select-heading"
              style={{
                marginTop: 24
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent:
                    "space-between",
                  alignItems:
                    "flex-end",
                  marginBottom: 14
                }}
              >
                <div>
                  <h3 id="select-heading" style={{ margin: "0 0 4px", fontSize: 18, color: "var(--text-heading)" }}>
                    Select Category of Complaint
                  </h3>
                  <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13 }}>
                    Choose the specialized category below to open tailored crime parameters &amp; instant routing forms.
                  </p>
                </div>
                <div style={{ fontSize: 12, color: "var(--text-dim)" }}>
                  8 Specialized Wings Available
                </div>
              </div>
              <div style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
                gap: 18
              }}>
                {CATEGORIES.map(category => (
                  <CategoryCard
                    key={category.id}
                    category={category}
                    onRegister={(id) => handleOpenRegister(id)}
                  />
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ANALYZE & ROUTE VIEW */}
        {view === "routeiq" && (
          <div className="fade-in">
            <AnalyzeRoute
              onOpenRegister={(catId) => handleOpenRegister(catId)}
            />
          </div>
        )}

        {/* =====================================================
            MY COMPLAINTS
        ===================================================== */}

        {view === "my" && (
          <MyComplaints
            complaints={complaints}
            onNew={() =>
              handleOpenRegister(null)
            }
            onTrack={
              handleTrackComplaint
            }
            onAddUpdate={
              handleAddComplaintUpdate
            }
          />
        )}

        {/* =====================================================
            TRACK COMPLAINT
        ===================================================== */}

        {view === "track" && (
          <TrackComplaint
            complaints={complaints}
            initialTrackingId={
              activeTrackingId
            }
            onGoHome={() =>
              setView("dashboard")
            }
            onNew={() =>
              handleOpenRegister(null)
            }
          />
        )}

        {/* =====================================================
            HELP
        ===================================================== */}

        {view === "help" && (
          <HelpSupport
            onNew={() =>
              handleOpenRegister(null)
            }
          />
        )}

        {/* =====================================================
            ABOUT
        ===================================================== */}

        {view === "about" && (
          <AboutRouteIQ
            onNew={() =>
              handleOpenRegister(null)
            }
          />
        )}

        {/* Footer */}
        <footer style={{
          marginTop: 40,
          paddingTop: 20,
          borderTop: "1px solid var(--border-color)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 12,
          color: "var(--text-dim)",
          fontSize: 12
        }}>
          <div>
            © {new Date().getFullYear()}{" "}
            <strong>RouteIQ</strong> — Unified
            Cyber Crime Intelligence &
            Classification Portal.
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <span style={{ cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setView("help")}>Emergency 1930</span>
            <span style={{ cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setView("about")}>Privacy & Security</span>
            <span style={{ cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setView("dashboard")}>Portal Home</span>
          </div>
        </footer>
      </main>

      {/* =====================================================
          REGISTRATION MODAL
      ===================================================== */}

      <ComplaintModal
        open={modalOpen}
        onClose={() =>
          setModalOpen(false)
        }
        onSubmit={handleFormSubmit}
        prefillCategory={preselectCategory}
        currentUser={currentUser}
      />

      {/* =====================================================
          SUCCESS MODAL
      ===================================================== */}

      <SuccessModal
        open={successModalOpen}
        complaint={
          newlyRegisteredComplaint
        }
        onClose={() =>
          setSuccessModalOpen(false)
        }
        onTrack={
          handleTrackComplaint
        }
        onViewMyComplaints={() =>
          setView("my")
        }
      />
    </div>
  );
}