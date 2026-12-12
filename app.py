
from flask import Flask, jsonify, request, send_from_directory
import pandas as pd
import os
from pathlib import Path
from datetime import datetime

app = Flask(__name__)

BASE_DIR = Path(__file__).resolve().parent
EXCEL_FILE = BASE_DIR / "dataset" / "route_data.xlsx"


def read_excel_data():
    """Read the latest Excel data whenever the API is called."""

    if not EXCEL_FILE.exists():
        raise FileNotFoundError("Excel file not found in dataset folder.")

    df = pd.read_excel(EXCEL_FILE, sheet_name="Sheet1", header=1)

    # Remove extra spaces from column names
    df.columns = [str(col).strip() for col in df.columns]

    return df


def safe_number(value):
    """Convert Excel values into numbers safely."""

    result = pd.to_numeric(value, errors="coerce")

    if pd.isna(result):
        return None

    return float(result)


def get_date_columns(df):
    """Identify date-wise utilization columns."""

    date_columns = []

    for col in df.columns:
        parsed_date = pd.to_datetime(col, errors="coerce")

        if not pd.isna(parsed_date):
            date_columns.append((col, parsed_date))

    return date_columns


@app.route("/")
def home():
    return send_from_directory(BASE_DIR, "index.html")




@app.route("/styles.css")
def styles():
    return send_from_directory(BASE_DIR, "styles.css")


@app.route("/app.js")
def javascript():
    return send_from_directory(BASE_DIR, "app.js")

@app.route("/dataset")
def dataset_page():
    return send_from_directory(
        BASE_DIR / "dataset",
        "route_data.xlsx",
        as_attachment=True
    )

@app.route("/api/route")
def get_route():

    try:
        route_name = request.args.get("route_name", "").strip()
        selected_date = request.args.get("date", "").strip()

        if not route_name or not selected_date:
            return jsonify({
                "error": "Route name and date are required."
            }), 400

        try:
            selected_date = pd.to_datetime(
                selected_date, format="%Y-%m-%d"
            ).date()
        except ValueError:
            return jsonify({
                "error": "Invalid date format."
            }), 400

        df = read_excel_data()

        required_columns = [
            "ROUTE NAME",
            "Formula Utilization",
            "Sum of Bids",
            "Sum of Lost Bids"
        ]

        missing = [
            col for col in required_columns
            if col not in df.columns
        ]

        if missing:
            return jsonify({
                "error": "Missing Excel columns: " + ", ".join(missing)
            }), 500

        # Find the requested route
        matched = df[
            df["ROUTE NAME"].astype(str).str.strip().str.upper()
            == route_name.upper()
        ]

        if matched.empty:
            return jsonify({
                "error": f"Route '{route_name}' not found."
            }), 404

        row = matched.iloc[0]

        # Find daily utilization columns
        date_columns = get_date_columns(df)

        available_dates = [
            date.strftime("%Y-%m-%d")
            for _, date in date_columns
        ]

        selected_column = None

        for col, date in date_columns:
            if date.date() == selected_date:
                selected_column = col
                break

        if selected_column is None:
            return jsonify({
                "error": "Selected date not found in Excel.",
                "available_dates": available_dates
            }), 404

        selected_utilization = safe_number(
            row[selected_column]
        )

        formula_utilization = safe_number(
            row["Formula Utilization"]
        )

        bid_volume = safe_number(row["Sum of Bids"])
        lost_bids = safe_number(row["Sum of Lost Bids"])

        # Prepare all daily utilization records
        daily_data = []

        for col, date in date_columns:
            value = safe_number(row[col])

            daily_data.append({
                "date": date.strftime("%Y-%m-%d"),
                "utilization": value
            })

        # Prepare route profile
        route_profile = {
            "circle": str(row.get("CIRCLE", "")),
            "operator": str(row.get("ROUTEOPER_NEW", "")),
            "route_type": str(row.get("ROUTE TYPE_NEW", "")),
            "direction": str(row.get("POI Direction", "")),
            "vendor": str(row.get("Vendor", "")),
            "opc": safe_number(row.get("OPC")),
            "dpc": safe_number(row.get("DPC")),
            "installed_circuits": safe_number(
                row.get("Sum of Ckts Installed")
            ),
            "erl": safe_number(row.get("Sum of ERL"))
        }

        return jsonify({
            "success": True,
            "route_name": route_name.upper(),
            "selected_date": selected_date.strftime("%Y-%m-%d"),

            "selected_utilization": selected_utilization,
            "formula_utilization": formula_utilization,
            "bid_volume": bid_volume,
            "lost_bids": lost_bids,

            "route_profile": route_profile,
            "daily_utilization": daily_data
        })

    except FileNotFoundError as error:
        return jsonify({"error": str(error)}), 500

    except Exception as error:
        return jsonify({
            "error": f"Unable to read Excel data: {str(error)}"
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
