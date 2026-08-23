import React, { useState, useEffect } from "react";
import { CATEGORIES, INITIAL_COMPLAINTS } from "./data/categories";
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

const LOCAL_KEY = "routeiq_complaints_v2";
const THEME_KEY = "routeiq_theme_pref";
const USER_KEY = "routeiq_auth_user";

function loadComplaintsFromStorage() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (err) {
    console.warn("Failed to load local complaints:", err);
  }
  return INITIAL_COMPLAINTS;
}

function saveComplaintsToStorage(list) {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
  } catch (err) {
    console.warn("Failed to save local complaints:", err);
  }
}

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
  const [view, setView] = useState("dashboard"); // "dashboard" | "my" | "track" | "help" | "about" | "auth"
  const [complaints, setComplaints] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [preselectCategory, setPreselectCategory] = useState(null);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [newlyRegisteredComplaint, setNewlyRegisteredComplaint] = useState(null);
  const [activeTrackingId, setActiveTrackingId] = useState("");
  const [notifications, setNotifications] = useState([
    { id: 1, title: "1930 Portal Auto-Sync Active", desc: "Inter-bank Rapid Financial Lien protocol operational.", time: "Just now" },
    { id: 2, title: "Security Advisory", desc: "Beware of malicious APK electricity bill extortion SMS.", time: "2 hrs ago" },
    { id: 3, title: "Case Update: RQ-2026-89412", desc: "Assigned to Inspector Rajesh Sharma, Cyber Cell.", time: "1 day ago" }
  ]);

  // Apply theme to html root
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {}
  }, [theme]);

  // Load complaints from storage
  useEffect(() => {
    const data = loadComplaintsFromStorage();
    setComplaints(data);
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

  const handleOpenRegister = (catId = null) => {
    setPreselectCategory(catId);
    setModalOpen(true);
  };

  const handleFormSubmit = (newComplaint) => {
    setComplaints(prev => {
      const updated = [newComplaint, ...prev];
      saveComplaintsToStorage(updated);
      return updated;
    });

    // Add alert notification
    setNotifications(prev => [
      {
        id: Date.now(),
        title: `New Case Registered: ${newComplaint.id}`,
        desc: `Routed to ${newComplaint.department}`,
        time: "Just now"
      },
      ...prev
    ]);

    setNewlyRegisteredComplaint(newComplaint);
    setModalOpen(false);
    setSuccessModalOpen(true);
  };

  const handleAddComplaintUpdate = (complaintId, updateObj) => {
    setComplaints(prev => {
      const next = prev.map(c => {
        if (c.id === complaintId) {
          return {
            ...c,
            updates: [...(c.updates || []), updateObj]
          };
        }
        return c;
      });
      saveComplaintsToStorage(next);
      return next;
    });
  };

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

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: "24px 32px", overflowY: "auto", minWidth: 0 }}>
        {/* Topbar */}
        <Topbar
          onGoHome={() => setView("dashboard")}
          onViewChange={(v) => setView(v)}
          activeView={view}
          notifications={notifications}
          currentUser={currentUser}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={handleLogout}
          onSwitchAccount={() => setCurrentUser(null)}
        />

        {/* DASHBOARD VIEW */}
        {view === "dashboard" && (
          <div className="fade-in">
            <Hero
              onRegister={() => handleOpenRegister(null)}
              onTrack={() => setView("track")}
            />

            

            {/* Category Cards Section */}
            <section aria-labelledby="select-heading" style={{ marginTop: 24 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14 }}>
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

        {/* MY COMPLAINTS VIEW */}
        {view === "my" && (
          <MyComplaints
            complaints={complaints}
            onNew={() => handleOpenRegister(null)}
            onTrack={handleTrackComplaint}
            onAddUpdate={handleAddComplaintUpdate}
          />
        )}

        {/* TRACK COMPLAINT VIEW */}
        {view === "track" && (
          <TrackComplaint
            complaints={complaints}
            initialTrackingId={activeTrackingId}
            onGoHome={() => setView("dashboard")}
            onNew={() => handleOpenRegister(null)}
          />
        )}

        {/* HELP & SUPPORT VIEW */}
        {view === "help" && (
          <HelpSupport
            onNew={() => handleOpenRegister(null)}
          />
        )}

        {/* ABOUT ROUTEIQ VIEW */}
        {view === "about" && (
          <AboutRouteIQ
            onNew={() => handleOpenRegister(null)}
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
            © {new Date().getFullYear()} <strong>RouteIQ</strong> — Unified Cyber Crime Intelligence & Classification Portal.
          </div>
          <div style={{ display: "flex", gap: 16 }}>
            <span style={{ cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setView("help")}>Emergency 1930</span>
            <span style={{ cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setView("about")}>Privacy & Security</span>
            <span style={{ cursor: "pointer", color: "var(--text-muted)" }} onClick={() => setView("dashboard")}>Portal Home</span>
          </div>
        </footer>
      </main>

      {/* DYNAMIC REGISTRATION MODAL */}
      <ComplaintModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleFormSubmit}
        prefillCategory={preselectCategory}
        currentUser={currentUser}
      />

      {/* SUCCESS CONFIRMATION MODAL */}
      <SuccessModal
        open={successModalOpen}
        complaint={newlyRegisteredComplaint}
        onClose={() => setSuccessModalOpen(false)}
        onTrack={handleTrackComplaint}
        onViewMyComplaints={() => setView("my")}
      />
    </div>
  );
}