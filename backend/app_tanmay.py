from flask import Flask, request, jsonify
from flask_cors import CORS
import sqlite3
from datetime import datetime

from classifier import predict_category
from scoring import confidence_score, recoverability_score
from routing import route_department

app = Flask(__name__)
CORS(app)

DB_NAME = "routeiq_tanmay.db"


def init_db():
    conn = sqlite3.connect(DB_NAME)

    conn.execute("""
    CREATE TABLE IF NOT EXISTS complaints (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        case_id TEXT UNIQUE,
        category TEXT,
        description TEXT,
        amount REAL,
        txn_id TEXT,
        confidence_score REAL,
        pattern_score REAL,
        recoverability_score TEXT,
        department TEXT,
        timestamp TEXT
    )
    """)

    conn.commit()
    conn.close()


@app.route("/submit", methods=["POST"])
def submit_complaint():

    data = request.get_json()

    description = data.get("description", "")
    amount = data.get("amount", 0)
    txn_id = data.get("txn_id", "")

       # Generate case ID
    conn = sqlite3.connect(DB_NAME)
    cursor = conn.execute("SELECT COUNT(*) FROM complaints")
    case_number = cursor.fetchone()[0] + 1
    conn.close()

    case_id = f"RIQ{datetime.now().year}-{case_number:03d}"

    # ---------------------------------
    # 1. CLASSIFIER - Suyash
    # ---------------------------------

    category, model_confidence = predict_category(description)

    # ---------------------------------
    # 2. SCORING - Aryan
    # ---------------------------------

    pattern_score, matched_indicators = confidence_score(
        description,
        amount,
        category
    )

    recoverability_value, recoverability_label = recoverability_score(
        category,
        datetime.now().isoformat()
    )

    # ---------------------------------
    # 3. ROUTING - Tanmay
    # ---------------------------------

    department = route_department(category)
    # Timestamp
    timestamp = datetime.now().isoformat()

    # ---------------------------------
    # 4. SAVE TO DATABASE
    # ---------------------------------

    conn = sqlite3.connect(DB_NAME)

    conn.execute(
        """
        INSERT INTO complaints
        (
            case_id,
            category,
            description,
            amount,
            txn_id,
            confidence_score,
            pattern_score,
            recoverability_score,
            department,
            timestamp
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            case_id,
            category,
            description,
            amount,
            txn_id,
            model_confidence,
            pattern_score,
            recoverability_label,
            department,
            timestamp
        )
    )

    conn.commit()
    conn.close()

    # ---------------------------------
    # 5. RETURN RESULT
    # ---------------------------------

    return jsonify({
        "case_id": case_id,
        "category": category,
        "confidence_score": round(float(model_confidence), 2),
        "pattern_score": pattern_score,
        "matched_indicators": matched_indicators,
        "recoverability_score": recoverability_label,
        "department": department,
        "timestamp": timestamp
    })


@app.route("/history", methods=["GET"])
def get_history():

    conn = sqlite3.connect(DB_NAME)

    conn.row_factory = sqlite3.Row

    rows = conn.execute(
        "SELECT * FROM complaints ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return jsonify([dict(row) for row in rows])


@app.route("/results/<case_id>", methods=["GET"])
def get_result(case_id):

    conn = sqlite3.connect(DB_NAME)

    conn.row_factory = sqlite3.Row

    row = conn.execute(
        "SELECT * FROM complaints WHERE case_id = ?",
        (case_id,)
    ).fetchone()

    conn.close()

    if row is None:
        return jsonify({
            "error": "Case not found"
        }), 404

    result = dict(row)

    # Add matched indicators to individual case result
    description = result.get("description", "")
    amount = result.get("amount", 0)
    category = result.get("category", "")

    _, matched_indicators = confidence_score(
        description,
        amount,
        category
    )

    result["matched_indicators"] = matched_indicators

    return jsonify(result)


@app.route("/", methods=["GET"])
def health_check():

    return jsonify({
        "status": "RouteIQ backend running"
    })


if __name__ == "__main__":
    init_db()

    app.run(
        debug=True,
        port=5000
    )