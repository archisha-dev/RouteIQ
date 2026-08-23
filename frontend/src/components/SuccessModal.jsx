import React, { useState } from "react";

export default function SuccessModal({
  open,
  complaint,
  onClose,
  onTrack,
  onViewMyComplaints
}) {
  const [copied, setCopied] = useState(false);

  if (!open || !complaint) return null;

  // =========================================================
  // CASE ID
  // =========================================================
  const caseId =
    complaint.case_id ||
    complaint.caseId ||
    complaint.id ||
    "N/A";

  // =========================================================
  // COPY CASE ID
  // =========================================================
  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(String(caseId));
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2500);
    } catch (error) {
      console.error("Failed to copy case ID:", error);
    }
  };

  // =========================================================
  // PRINT
  // =========================================================
  const handlePrint = () => {
    window.print();
  };

  // =========================================================
  // FORMAT SCORE
  // =========================================================
  const formatScore = (score) => {
    if (score === null || score === undefined || score === "") {
      return "N/A";
    }

    const number = Number(score);

    if (Number.isNaN(number)) {
      return String(score);
    }

    // Backend returns decimal, e.g. 0.85 -> 85.0%
    if (number >= 0 && number <= 1) {
      return `${(number * 100).toFixed(1)}%`;
    }

    return `${number.toFixed(1)}%`;
  };

  // =========================================================
  // MATCHED INDICATORS
  //
  // Supports:
  // 1. Array
  //    ["pothole", "damaged road"]
  //
  // 2. JSON string
  //    '["pothole", "damaged road"]'
  //
  // 3. Comma-separated string
  //    "pothole, damaged road"
  //
  // 4. Alternate backend names
  // =========================================================
  const getMatchedIndicators = () => {
    const raw =
      complaint.matched_indicators ??
      complaint.matchedIndicators ??
      complaint.indicators ??
      complaint.matched_keywords ??
      complaint.matchedKeywords ??
      [];

    // Already an array
    if (Array.isArray(raw)) {
      return raw
        .filter(
          (item) =>
            item !== null &&
            item !== undefined &&
            String(item).trim() !== ""
        )
        .map((item) => String(item).trim());
    }

    // String
    if (typeof raw === "string") {
      const trimmed = raw.trim();

      if (!trimmed) {
        return [];
      }

      // Try JSON first
      try {
        const parsed = JSON.parse(trimmed);

        if (Array.isArray(parsed)) {
          return parsed
            .filter(
              (item) =>
                item !== null &&
                item !== undefined &&
                String(item).trim() !== ""
            )
            .map((item) => String(item).trim());
        }

        if (typeof parsed === "string" && parsed.trim()) {
          return [parsed.trim()];
        }
      } catch (error) {
        // Not JSON, continue below
      }

      // Try comma-separated values
      if (trimmed.includes(",")) {
        return trimmed
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);
      }

      // Single indicator
      return [trimmed];
    }

    return [];
  };

  const matchedIndicators = getMatchedIndicators();

  // =========================================================
  // DEBUG
  // Remove these console logs later if you want.
  // =========================================================
  console.log("SuccessModal complaint:", complaint);
  console.log("Matched indicators:", matchedIndicators);

  return (
<<<<<<< HEAD
    <div style={{
      position: "fixed",
      inset: 0,
      background: "rgba(3, 7, 18, 0.85)",
      backdropFilter: "blur(10px)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 1100,
      padding: 16
    }}>
      <div className="modal-animate" style={{
        width: 620,
        maxWidth: "100%",
        background: "var(--bg-modal)",
        borderRadius: 16,
        border: "1px solid rgba(16, 185, 129, 0.35)",
        boxShadow: "var(--shadow-modal)",
        overflow: "hidden",
        color: "var(--text-main)"
      }}>
        {/* Success Header Banner */}
        <div style={{
          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.18), rgba(6, 78, 59, 0.15))",
          padding: "24px 20px",
          textAlign: "center",
          borderBottom: "1px solid rgba(16, 185, 129, 0.25)"
        }}>
          <div style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #10b981, #059669)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 28,
            margin: "0 auto 12px",
            boxShadow: "0 0 25px rgba(16, 185, 129, 0.4)",
            color: "#ffffff"
          }}>
            ✓
          </div>
          <h3 style={{ margin: "0 0 6px", fontSize: 20, color: "var(--text-heading)" }}>
            Complaint Successfully Registered!
          </h3>
          <p style={{ margin: 0, fontSize: 13, color: "var(--text-muted)" }}>
            Your complaint has been validated, assigned an official FIR acknowledgment reference, and routed to the cyber investigation wing.
=======
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(3, 7, 18, 0.88)",
        backdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1100,
        padding: 16,
        overflowY: "auto"
      }}
    >
      <div
        className="modal-animate"
        style={{
          width: 700,
          maxWidth: "100%",
          maxHeight: "95vh",
          overflowY: "auto",
          background: "#0d1527",
          borderRadius: 16,
          border: "1px solid rgba(16, 185, 129, 0.3)",
          boxShadow:
            "0 25px 60px rgba(0, 0, 0, 0.9), 0 0 35px rgba(16, 185, 129, 0.2)",
          color: "#f1f5f9"
        }}
      >
        {/* =====================================================
            SUCCESS HEADER
        ====================================================== */}
        <div
          style={{
            background:
              "linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(6, 78, 59, 0.3))",
            padding: "24px 20px",
            textAlign: "center",
            borderBottom: "1px solid rgba(16, 185, 129, 0.2)"
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #10b981, #059669)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 28,
              margin: "0 auto 12px",
              boxShadow: "0 0 25px rgba(16, 185, 129, 0.5)"
            }}
          >
            ✓
          </div>

          <h3
            style={{
              margin: "0 0 6px",
              fontSize: 20,
              color: "#ffffff"
            }}
          >
            Complaint Successfully Registered!
          </h3>

          <p
            style={{
              margin: 0,
              fontSize: 13,
              color: "#94a3b8"
            }}
          >
            Your complaint has been analyzed by RouteIQ and routed to the
            appropriate department.
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
          </p>
        </div>

        {/* =====================================================
            DETAILS
        ====================================================== */}
        <div style={{ padding: "20px 24px" }}>
          {/* ===================================================
              CASE ID
          ==================================================== */}
          <div
            style={{
              background: "rgba(107, 92, 255, 0.08)",
              border: "1px solid rgba(107, 92, 255, 0.25)",
              borderRadius: 12,
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              marginBottom: 16
            }}
          >
            <div>
<<<<<<< HEAD
              <div style={{ fontSize: 11, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 600 }}>
                Unique Tracking Reference
              </div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "var(--accent-secondary)", letterSpacing: "0.02em" }}>
                {complaint.id}
=======
              <div
                style={{
                  fontSize: 11,
                  color: "#94a3b8",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  fontWeight: 600
                }}
              >
                Case ID
              </div>

              <div
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: "#38bdf8",
                  letterSpacing: "0.02em"
                }}
              >
                {caseId}
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
              </div>
            </div>

            <button
              type="button"
              onClick={copyToClipboard}
              style={{
                padding: "8px 14px",
                borderRadius: 8,
<<<<<<< HEAD
                background: copied ? "#10b981" : "var(--pill-bg)",
                color: copied ? "#ffffff" : "var(--text-main)",
                border: "1px solid var(--border-color)",
=======
                background: copied
                  ? "#10b981"
                  : "rgba(255, 255, 255, 0.1)",
                color: "#ffffff",
                border: "none",
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer"
              }}
            >
              {copied ? "✓ Copied!" : "📋 Copy ID"}
            </button>
          </div>

<<<<<<< HEAD
          {/* Key Parameters Grid */}
          <div style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 12,
            background: "var(--bg-subtle)",
            padding: 14,
            borderRadius: 10,
            border: "1px solid var(--border-color)",
            fontSize: 13,
            marginBottom: 18
          }}>
            <div>
              <span style={{ color: "var(--text-dim)" }}>FIR / Acknowledgment No:</span>
              <div style={{ fontWeight: 600, color: "var(--text-heading)" }}>{complaint.ackNumber}</div>
            </div>
            <div>
              <span style={{ color: "var(--text-dim)" }}>Category:</span>
              <div style={{ fontWeight: 600, color: "var(--accent-primary)" }}>{complaint.categoryTitle}</div>
            </div>
            <div>
              <span style={{ color: "var(--text-dim)" }}>Assigned Division:</span>
              <div style={{ fontWeight: 600, color: "var(--text-main)" }}>{complaint.department}</div>
            </div>
            <div>
              <span style={{ color: "var(--text-dim)" }}>Investigating Officer:</span>
              <div style={{ fontWeight: 600, color: "#10b981" }}>{complaint.assignedOfficer}</div>
            </div>
            <div>
              <span style={{ color: "var(--text-dim)" }}>Priority Status:</span>
              <span style={{
                display: "inline-block",
                padding: "2px 8px",
                borderRadius: 10,
                fontSize: 11,
                fontWeight: 700,
                background: complaint.priority === "Critical" ? "rgba(239, 68, 68, 0.15)" : "rgba(245, 158, 11, 0.15)",
                color: complaint.priority === "Critical" ? "#ef4444" : "#d97706",
                marginTop: 2
              }}>
                {complaint.priority} Priority
=======
          {/* ===================================================
              BACKEND RESULTS
          ==================================================== */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              background: "rgba(255, 255, 255, 0.02)",
              padding: 14,
              borderRadius: 10,
              border: "1px solid rgba(255, 255, 255, 0.05)",
              marginBottom: 18
            }}
          >
            {/* CATEGORY */}
            <div>
              <span
                style={{
                  color: "#64748b",
                  fontSize: 12
                }}
              >
                Category
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
              </span>

              <div
                style={{
                  fontWeight: 600,
                  color: "#a5b4fc",
                  marginTop: 4
                }}
              >
                {complaint.category ||
                  complaint.predicted_category ||
                  "N/A"}
              </div>
            </div>

            {/* CONFIDENCE */}
            <div>
<<<<<<< HEAD
              <span style={{ color: "var(--text-dim)" }}>SMS / Email Alert:</span>
              <div style={{ color: "var(--accent-secondary)", fontWeight: 500 }}>Dispatched ✓</div>
            </div>
          </div>

          <div style={{
            fontSize: 12,
            color: "var(--text-muted)",
            background: "var(--bg-subtle)",
            padding: "10px 14px",
            borderRadius: 8,
            border: "1px solid var(--border-color)",
            marginBottom: 20
          }}>
            💡 <strong>Next Step:</strong> Our cyber cell has initiated preliminary verification. You will receive real-time SMS updates. You can track this case anytime using your Tracking ID.
=======
              <span
                style={{
                  color: "#64748b",
                  fontSize: 12
                }}
              >
                Confidence Score
              </span>

              <div
                style={{
                  fontWeight: 700,
                  color: "#34d399",
                  marginTop: 4
                }}
              >
                {formatScore(
                  complaint.confidence_score ??
                    complaint.confidence
                )}
              </div>
            </div>

            {/* PATTERN SCORE */}
            <div>
              <span
                style={{
                  color: "#64748b",
                  fontSize: 12
                }}
              >
                Pattern Score
              </span>

              <div
                style={{
                  fontWeight: 700,
                  color: "#38bdf8",
                  marginTop: 4
                }}
              >
                {formatScore(
                  complaint.pattern_score ??
                    complaint.patternScore
                )}
              </div>
            </div>

            {/* RECOVERABILITY */}
            <div>
              <span
                style={{
                  color: "#64748b",
                  fontSize: 12
                }}
              >
                Recoverability Score
              </span>

              <div
                style={{
                  fontWeight: 700,
                  color: "#fbbf24",
                  marginTop: 4
                }}
              >
                {complaint.recoverability_score ??
                  complaint.recoverabilityScore ??
                  "N/A"}
              </div>
            </div>

            {/* DEPARTMENT */}
            <div>
              <span
                style={{
                  color: "#64748b",
                  fontSize: 12
                }}
              >
                Department
              </span>

              <div
                style={{
                  fontWeight: 600,
                  color: "#e2e8f0",
                  marginTop: 4
                }}
              >
                {complaint.department || "N/A"}
              </div>
            </div>

            {/* TIMESTAMP */}
            <div>
              <span
                style={{
                  color: "#64748b",
                  fontSize: 12
                }}
              >
                Timestamp
              </span>

              <div
                style={{
                  fontWeight: 600,
                  color: "#cbd5e1",
                  marginTop: 4,
                  fontSize: 12
                }}
              >
                {complaint.timestamp
                  ? new Date(
                      complaint.timestamp
                    ).toLocaleString()
                  : complaint.created_at
                  ? new Date(
                      complaint.created_at
                    ).toLocaleString()
                  : "N/A"}
              </div>
            </div>
          </div>

          {/* ===================================================
              MATCHED INDICATORS
          ==================================================== */}
          <div
            style={{
              background: "rgba(56, 189, 248, 0.05)",
              border: "1px solid rgba(56, 189, 248, 0.15)",
              borderRadius: 10,
              padding: 14,
              marginBottom: 18
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10
              }}
            >
              <div
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.04em"
                }}
              >
                Matched Indicators
              </div>

              {matchedIndicators.length > 0 && (
                <div
                  style={{
                    background: "rgba(56, 189, 248, 0.12)",
                    color: "#7dd3fc",
                    padding: "3px 8px",
                    borderRadius: 20,
                    fontSize: 11,
                    fontWeight: 700
                  }}
                >
                  {matchedIndicators.length} matched
                </div>
              )}
            </div>

            {matchedIndicators.length > 0 ? (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8
                }}
              >
                {matchedIndicators.map((indicator, index) => (
                  <span
                    key={`${indicator}-${index}`}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      background:
                        "rgba(56, 189, 248, 0.12)",
                      border:
                        "1px solid rgba(56, 189, 248, 0.3)",
                      color: "#7dd3fc",
                      padding: "7px 10px",
                      borderRadius: 8,
                      fontSize: 12,
                      fontWeight: 500
                    }}
                  >
                    <span
                      style={{
                        marginRight: 6,
                        color: "#38bdf8",
                        fontWeight: 700
                      }}
                    >
                      ✓
                    </span>

                    {indicator}
                  </span>
                ))}
              </div>
            ) : (
              <div
                style={{
                  color: "#64748b",
                  fontSize: 13,
                  padding: "6px 0"
                }}
              >
                No specific indicators matched.
              </div>
            )}
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
          </div>

          {/* ===================================================
              NEXT STEP
          ==================================================== */}
          <div
            style={{
              fontSize: 12,
              color: "#94a3b8",
              background: "rgba(255, 255, 255, 0.02)",
              padding: "10px 14px",
              borderRadius: 8,
              marginBottom: 20
            }}
          >
            💡 <strong>Next Step:</strong> Your complaint has been
            classified and routed by RouteIQ. You can track this case
            anytime using your Case ID.
          </div>

          {/* ===================================================
              BUTTONS
          ==================================================== */}
          <div
            style={{
              display: "flex",
              gap: 10,
              flexWrap: "wrap"
            }}
          >
            {/* TRACK */}
            <button
              type="button"
              onClick={() => {
                onClose();

                if (onTrack) {
                  onTrack(caseId);
                }
              }}
              className="btn-primary"
              style={{
                flex: "1 1 180px"
              }}
            >
              🔍 Track Status Now
            </button>

            {/* VIEW COMPLAINTS */}
            <button
              type="button"
              onClick={() => {
                onClose();

                if (onViewMyComplaints) {
                  onViewMyComplaints();
                }
              }}
              className="btn-secondary"
              style={{
                flex: "1 1 150px"
              }}
            >
              📁 View in My Complaints
            </button>

            {/* PRINT */}
            <button
              type="button"
              onClick={handlePrint}
<<<<<<< HEAD
              className="btn-secondary"
              style={{ padding: "10px 14px", fontSize: 13 }}
=======
              style={{
                padding: "10px 14px",
                borderRadius: 10,
                background: "rgba(255, 255, 255, 0.05)",
                border:
                  "1px solid rgba(255, 255, 255, 0.1)",
                color: "#cbd5e1",
                fontSize: 13,
                fontWeight: 500,
                cursor: "pointer"
              }}
>>>>>>> b1bbb415bca857c435dd8a01983ad764e4cc79cc
            >
              🖨️ Print Slip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}