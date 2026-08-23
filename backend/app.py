"""
RouteIQ - Flask Backend
------------------------
Run with: python app.py

Frontend:
http://localhost:5173

Backend:
http://127.0.0.1:5000

This version matches the original RouteIQ App.jsx frontend.

Authentication:
    Frontend-only login/logout state.
    Flask backend does NOT require authentication.

Case ID format:
    RIQ2026-001
    RIQ2026-002
    RIQ2026-003
    ...

The numeric SQLite ID is kept internally, while the frontend
receives the formatted RouteIQ Case ID.

Owner: Archisha (integration).
Each teammate owns one imported module below -
see classifier.py, scoring.py, routing.py.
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
# CORS
# =========================================================
#
# React frontend runs on port 5173.
# Flask backend runs on port 5000.
#
# This allows the frontend to communicate with Flask.
# =========================================================

CORS(
    app,
    resources={
        r"/*": {
            "origins": [
                "http://localhost:5173",
                "http://127.0.0.1:5173"
            ]
        }
    }
)


# =========================================================
# CASE ID HELPER
# =========================================================

def format_case_id(database_id):
    """
    Convert SQLite numeric ID into RouteIQ Case ID.

    Examples:

        1  -> RIQ2026-001
        2  -> RIQ2026-002
        9  -> RIQ2026-009
        10 -> RIQ2026-010

    The year is taken from the current system date.
    """

    year = datetime.now().year

    return f"RIQ{year}-{int(database_id):03d}"


# =========================================================
# DATABASE INITIALIZATION
# =========================================================

def init_db():

    conn = sqlite3.connect(DB_NAME)

    # -----------------------------------------------------
    # Complaints table
    # -----------------------------------------------------
    #
    # IMPORTANT:
    # We keep the existing database structure.
    #
    # The SQLite "id" remains the internal primary key.
    # The frontend receives a formatted case_id such as:
    #
    # RIQ2026-001
    #
    # We do NOT need to add another database column.
    # -----------------------------------------------------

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

    conn.commit()
    conn.close()


# =========================================================
# SUBMIT COMPLAINT
# =========================================================

@app.route("/submit", methods=["POST"])
def submit_complaint():

    # -----------------------------------------------------
    # READ REQUEST DATA
    # -----------------------------------------------------

    data = request.get_json(silent=True) or {}

    description = data.get(
        "description",
        ""
    )

    amount = data.get(
        "amount",
        0
    )

    txn_id = data.get(
        "txn_id",
        ""
    )

    # -----------------------------------------------------
    # 1. AI CLASSIFICATION
    # -----------------------------------------------------

    category, ml_confidence = predict_category(
        description
    )

    # -----------------------------------------------------
    # 2. CONFIDENCE SCORE
    # -----------------------------------------------------

    confidence, matched_indicators = confidence_score(
        description,
        amount,
        category
    )

    # -----------------------------------------------------
    # 3. RECOVERABILITY SCORE
    # -----------------------------------------------------

    recoverability, recovery_level = recoverability_score(
        category,
        datetime.now().isoformat()
    )

    # -----------------------------------------------------
    # 4. DEPARTMENT ROUTING
    # -----------------------------------------------------

    department = route_department(
        category
    )

    # -----------------------------------------------------
    # 5. TIMESTAMP
    # -----------------------------------------------------

    timestamp = datetime.now().isoformat()

    # -----------------------------------------------------
    # 6. SAVE COMPLAINT TO DATABASE
    # -----------------------------------------------------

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
            recoverability_score,
            department,
            timestamp
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            category,
            description,
            amount,
            txn_id,
            confidence,
            recoverability,
            department,
            timestamp
        )
    )

    # -----------------------------------------------------
    # GET SQLITE INTERNAL ID
    # -----------------------------------------------------

    database_id = cursor.lastrowid

    conn.commit()
    conn.close()

    # -----------------------------------------------------
    # CREATE USER-FACING ROUTEIQ CASE ID
    # -----------------------------------------------------

    case_id = format_case_id(
        database_id
    )

    # -----------------------------------------------------
    # 7. RETURN RESPONSE
    # -----------------------------------------------------
    #
    # App.jsx expects:
    #
    # result.case_id
    # result.category
    # result.confidence_score
    # result.pattern_score
    # result.matched_indicators
    # result.recoverability_score
    # result.department
    # result.timestamp
    #
    # pattern_score is not returned because your current
    # scoring.py does not provide it.
    # -----------------------------------------------------

    return jsonify({
        "success": True,

        # IMPORTANT:
        # This is now RIQ2026-001 instead of 1.
        "case_id": case_id,

        "category": category,

        "ml_confidence": round(
            ml_confidence,
            2
        ),

        "confidence_score": confidence,

        "matched_indicators":
            matched_indicators,

        "recoverability_score":
            recoverability,

        "recovery_level":
            recovery_level,

        "department":
            department,

        "timestamp":
            timestamp
    }), 201


# =========================================================
# COMPLAINT HISTORY
# =========================================================

@app.route("/history", methods=["GET"])
def get_history():

    conn = sqlite3.connect(DB_NAME)

    conn.row_factory = sqlite3.Row

    # -----------------------------------------------------
    # Get all complaints
    # -----------------------------------------------------

    rows = conn.execute(
        """
        SELECT
            id,
            category,
            description,
            amount,
            txn_id,
            confidence_score,
            recoverability_score,
            department,
            timestamp
        FROM complaints
        ORDER BY id DESC
        """
    ).fetchall()

    conn.close()

    # -----------------------------------------------------
    # Format every database ID as a RouteIQ Case ID
    # -----------------------------------------------------
    #
    # Example:
    #
    # database id 2
    #        ↓
    # RIQ2026-002
    #
    # database id 1
    #        ↓
    # RIQ2026-001
    # -----------------------------------------------------

    formatted_history = []

    for row in rows:

        complaint = dict(row)

        database_id = complaint.get("id")

        complaint["case_id"] = format_case_id(
            database_id
        )

        formatted_history.append(
            complaint
        )

    return jsonify(
        formatted_history
    )


# =========================================================
# HEALTH CHECK
# =========================================================

@app.route("/", methods=["GET"])
def health_check():

    return jsonify({
        "status": "RouteIQ backend running",
        "authentication": "frontend-only"
    })


# =========================================================
# OPTIONAL DATABASE CHECK
# =========================================================

@app.route("/health", methods=["GET"])
def health():

    try:

        conn = sqlite3.connect(DB_NAME)

        conn.execute(
            "SELECT 1"
        ).fetchone()

        conn.close()

        return jsonify({
            "success": True,
            "backend": "running",
            "database": "connected"
        })

    except Exception as error:

        return jsonify({
            "success": False,
            "backend": "running",
            "database": "error",
            "message": str(error)
        }), 500


# =========================================================
# START SERVER
# =========================================================

if __name__ == "__main__":

    init_db()

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )