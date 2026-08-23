"""
RouteIQ - Flask Backend
------------------------
Run with: python app.py

Frontend:
http://localhost:5173 / http://localhost:5174

Backend:
http://127.0.0.1:5000

Authentication:
    Frontend-only login/logout state.
    Flask backend does NOT require authentication.

Case ID format:
    RIQ2026-001
    RIQ2026-002
    RIQ2026-003
"""

from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime

from classifier import predict_category
from scoring import confidence_score, recoverability_score
from routing import route_department


app = Flask(__name__)

# =========================================================
# CONFIGURATION
# =========================================================

DB_NAME = "routeiq.db"


# =========================================================
# CORS - Allow all origins so frontend on any port connects
# =========================================================

CORS(app, resources={r"/*": {"origins": "*"}})


# =========================================================
# CASE ID HELPER
# =========================================================

def format_case_id(database_id):
    """Convert SQLite numeric ID into RouteIQ Case ID."""
    year = datetime.now().year
    return f"RIQ{year}-{int(database_id):03d}"


# =========================================================
# DATABASE INITIALIZATION
# =========================================================

def init_db():
    conn = sqlite3.connect(DB_NAME)
    conn.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            category TEXT,
            description TEXT,
            amount REAL,
            txn_id TEXT,
            confidence_score REAL,
            recoverability_score TEXT,
            department TEXT,
            timestamp TEXT
        )
    """)
    # Add optional columns if they do not already exist
    for col, col_type in [("pattern_score", "REAL"), ("matched_indicators", "TEXT")]:
        try:
            conn.execute(f"ALTER TABLE complaints ADD COLUMN {col} {col_type}")
        except sqlite3.OperationalError:
            pass
    conn.commit()
    conn.close()


# =========================================================
# SUBMIT COMPLAINT
# =========================================================

@app.route("/submit", methods=["POST"])
def submit_complaint():
    data = request.get_json(silent=True) or {}

    description = data.get("description", "")
    amount = float(data.get("amount", 0) or 0)
    txn_id = data.get("txn_id", "")

    # 1. AI CLASSIFICATION
    category, ml_confidence = predict_category(description)
    if not category or category == "Unknown":
        category = data.get("category", "financial")

    # 2. PATTERN SCORE & MATCHED INDICATORS
    pattern_score, matched_indicators = confidence_score(
        description,
        amount,
        category
    )

    # 3. RECOVERABILITY SCORE
    recoverability, recovery_level = recoverability_score(
        category,
        datetime.now().isoformat()
    )

    # 4. DEPARTMENT ROUTING
    department = route_department(category)

    # 5. TIMESTAMP
    timestamp = datetime.now().isoformat()

    # Calculate model confidence percentage
    conf_val = float(ml_confidence or 0.75)
    if conf_val <= 1.0:
        model_conf_pct = round(conf_val * 100, 1)
    else:
        model_conf_pct = round(conf_val, 1)

    # 6. SAVE COMPLAINT TO DATABASE
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.execute(
        """
        INSERT INTO complaints
        (
            category,
            description,
            amount,
            txn_id,
            confidence_score,
            pattern_score,
            matched_indicators,
            recoverability_score,
            department,
            timestamp
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            category,
            description,
            amount,
            txn_id,
            model_conf_pct,
            pattern_score,
            ", ".join(matched_indicators),
            recoverability,
            department,
            timestamp
        )
    )

    database_id = cursor.lastrowid
    conn.commit()
    conn.close()

    case_id = format_case_id(database_id)

    return jsonify({
        "success": True,
        "case_id": case_id,
        "category": category,
        "ml_confidence": round(conf_val, 2),
        "confidence_score": model_conf_pct,
        "pattern_score": pattern_score,
        "matched_indicators": matched_indicators,
        "recoverability_score": recoverability,
        "recovery_level": recovery_level,
        "department": department,
        "timestamp": timestamp
    }), 201


# =========================================================
# COMPLAINT HISTORY
# =========================================================

@app.route("/history", methods=["GET"])
def get_history():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row

    rows = conn.execute(
        """
        SELECT *
        FROM complaints
        ORDER BY id DESC
        """
    ).fetchall()

    conn.close()

    formatted_history = []

    for row in rows:
        complaint = dict(row)
        database_id = complaint.get("id")
        complaint["case_id"] = format_case_id(database_id)

        # Ensure pattern score and matched indicators exist
        desc = complaint.get("description", "")
        amt = complaint.get("amount", 0)
        cat = complaint.get("category", "financial")

        pat_score, indicators = confidence_score(desc, amt, cat)
        if not complaint.get("pattern_score"):
            complaint["pattern_score"] = pat_score

        if not complaint.get("matched_indicators"):
            complaint["matched_indicators"] = indicators
        elif isinstance(complaint["matched_indicators"], str):
            complaint["matched_indicators"] = [
                i.strip() for i in complaint["matched_indicators"].split(",") if i.strip()
            ]

        formatted_history.append(complaint)

    return jsonify(formatted_history)


# =========================================================
# HEALTH CHECK
# =========================================================

@app.route("/", methods=["GET"])
def health_check():
    return jsonify({
        "status": "RouteIQ backend running",
        "authentication": "frontend-only"
    })


@app.route("/health", methods=["GET"])
def health():
    try:
        conn = sqlite3.connect(DB_NAME)
        conn.execute("SELECT 1").fetchone()
        conn.close()
        return jsonify({"success": True, "database": "connected"})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


if __name__ == "__main__":
    init_db()
    app.run(host="127.0.0.1", port=5000, debug=True)