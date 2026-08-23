import React, { useState, useEffect } from "react";
import { CATEGORIES } from "./data/categories";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import Hero from "./components/Hero";
import CategoryCard from "./components/CategoryCard";
import ComplaintModal from "./components/ComplaintModal";
import SuccessModal from "./components/SuccessModal";
import MyComplaints from "./components/MyComplaints";
import TrackComplaint from "./components/TrackComplaint";
import HelpSupport from "./components/HelpSupport";
import AboutRouteIQ from "./components/AboutRouteIQ";

const API_BASE_URL = "http://localhost:5000";

export default function App() {
  const [view, setView] = useState("dashboard");

  // =========================================================
  // LOGIN / LOGOUT STATE
  // =========================================================

  const [isLoggedOut, setIsLoggedOut] = useState(false);

  // =========================================================
  // APPLICATION STATE
  // =========================================================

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

  // =========================================================
  // LOGOUT
  // =========================================================

  const handleLogout = () => {
    setIsLoggedOut(true);

    // Close any open modals
    setModalOpen(false);
    setSuccessModalOpen(false);

    // Return to dashboard state
    setView("dashboard");
  };

  // =========================================================
  // LOGIN AGAIN
  // =========================================================

  const handleLoginAgain = () => {
    setIsLoggedOut(false);
    setView("dashboard");
  };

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

          // Frontend components use "id"
          // Backend uses "case_id"
          id: complaint.case_id,

          // Make sure matched indicators always exists
          matched_indicators: complaint.matched_indicators || [],

          // Updates are not stored in backend yet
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

      const response = await fetch(`${API_BASE_URL}/submit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          description: complaintData.description || "",
          amount: complaintData.amount || 0,
          txn_id: complaintData.txn_id || ""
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

  // =========================================================
  // LOGGED OUT SCREEN
  // =========================================================

  if (isLoggedOut) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "#070b14",
          color: "#f1f5f9",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            background: "#0d1527",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            borderRadius: 18,
            padding: 32,
            textAlign: "center",
            boxShadow:
              "0 20px 60px rgba(0, 0, 0, 0.6)"
          }}
        >
          {/* Icon */}
          <div
            style={{
              width: 70,
              height: 70,
              margin: "0 auto 18px",
              borderRadius: "50%",
              background:
                "linear-gradient(135deg, #6b5cff, #3ec1ff)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 32,
              boxShadow:
                "0 0 25px rgba(107, 92, 255, 0.35)"
            }}
          >
            👋
          </div>

          {/* Title */}
          <h2
            style={{
              margin: "0 0 10px",
              color: "#ffffff",
              fontSize: 24
            }}
          >
            You have been logged out
          </h2>

          {/* Description */}
          <p
            style={{
              margin: "0 0 26px",
              color: "#94a3b8",
              fontSize: 14,
              lineHeight: 1.6
            }}
          >
            Your RouteIQ session has been ended
            successfully.
          </p>

          {/* Login Again */}
          <button
            type="button"
            onClick={handleLoginAgain}
            style={{
              width: "100%",
              padding: "12px 18px",
              border: "none",
              borderRadius: 9,
              background:
                "linear-gradient(135deg, #6b5cff, #3ec1ff)",
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              boxShadow:
                "0 8px 20px rgba(107, 92, 255, 0.25)"
            }}
          >
            Login Again
          </button>
        </div>
      </div>
    );
  }

  // =========================================================
  // MAIN UI
  // =========================================================

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        background: "#070b14",
        color: "#f1f5f9"
      }}
    >
      {/* Sidebar */}
      <Sidebar
        active={view}
        onChange={(v) => setView(v)}
        onNew={() =>
          handleOpenRegister(null)
        }
        complaintsCount={
          complaints.length
        }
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
          onLogout={handleLogout}
        />

        {/* =====================================================
            DASHBOARD
        ===================================================== */}

        {view === "dashboard" && (
          <div className="fade-in">

            {/* Hero */}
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
                  "linear-gradient(90deg, rgba(245, 158, 11, 0.12) 0%, rgba(107, 92, 255, 0.08) 100%)",
                border:
                  "1px solid rgba(245, 158, 11, 0.25)",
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
                      color: "#e2e8f0",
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
                  color: "#38bdf8",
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
                  <h3
                    id="select-heading"
                    style={{
                      margin:
                        "0 0 4px",
                      fontSize: 18,
                      color: "#ffffff"
                    }}
                  >
                    Select Category of Complaint
                  </h3>

                  <p
                    style={{
                      margin: 0,
                      color: "#94a3b8",
                      fontSize: 13
                    }}
                  >
                    Choose the specialized
                    category below to open
                    tailored crime parameters
                    & instant routing forms.
                  </p>
                </div>

                <div
                  style={{
                    fontSize: 12,
                    color: "#64748b"
                  }}
                >
                  8 Specialized Wings Available
                </div>
              </div>

              {/* Categories Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(280px, 1fr))",
                  gap: 18
                }}
              >
                {CATEGORIES.map(
                  (category) => (
                    <CategoryCard
                      key={category.id}
                      category={category}
                      onRegister={(id) =>
                        handleOpenRegister(id)
                      }
                    />
                  )
                )}
              </div>
            </section>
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

        {/* =====================================================
            FOOTER
        ===================================================== */}

        <footer
          style={{
            marginTop: 40,
            paddingTop: 20,
            borderTop:
              "1px solid rgba(255, 255, 255, 0.05)",
            display: "flex",
            justifyContent:
              "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 12,
            color: "#64748b",
            fontSize: 12
          }}
        >
          <div>
            © {new Date().getFullYear()}{" "}
            <strong>RouteIQ</strong> — Unified
            Cyber Crime Intelligence &
            Classification Portal.
          </div>

          <div
            style={{
              display: "flex",
              gap: 16
            }}
          >
            <span
              style={{
                cursor: "pointer",
                color: "#94a3b8"
              }}
              onClick={() =>
                setView("help")
              }
            >
              Emergency 1930
            </span>

            <span
              style={{
                cursor: "pointer",
                color: "#94a3b8"
              }}
              onClick={() =>
                setView("about")
              }
            >
              Privacy & Security
            </span>

            <span
              style={{
                cursor: "pointer",
                color: "#94a3b8"
              }}
              onClick={() =>
                setView("dashboard")
              }
            >
              Portal Home
            </span>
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
        prefillCategory={
          preselectCategory
        }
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