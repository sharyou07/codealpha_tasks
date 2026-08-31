"""
URL Shortener — Flask + Supabase (Postgres)

Serves a small single-page frontend, a JSON API to create short links,
and a redirect route that resolves short codes and tracks click counts.
"""

import os
import re
import secrets
import string
from urllib.parse import urlparse

from dotenv import load_dotenv
from flask import Flask, jsonify, render_template, request, redirect

from supabase import create_client, Client
from postgrest.exceptions import APIError

load_dotenv()

SUPABASE_URL = os.environ.get("SUPABASE_URL")
SUPABASE_KEY = os.environ.get("SUPABASE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise RuntimeError(
        "Missing SUPABASE_URL or SUPABASE_KEY. Copy .env.example to .env "
        "and fill in your Supabase project credentials."
    )

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

app = Flask(__name__)

TABLE = "urls"
SHORT_CODE_LENGTH = 6
SHORT_CODE_ALPHABET = string.ascii_letters + string.digits
MAX_GENERATION_ATTEMPTS = 8

# Postgres unique_violation error code, returned inside APIError.args[0]["code"]
UNIQUE_VIOLATION = "23505"


# --------------------------------------------------------------------------
# Helpers
# --------------------------------------------------------------------------

def is_valid_url(value: str) -> bool:
    """A URL is considered valid if it parses with an http/https scheme
    and has a non-empty network location (domain)."""
    if not value or not isinstance(value, str):
        return False
    value = value.strip()
    if len(value) > 2048:  # sanity limit
        return False
    try:
        parsed = urlparse(value)
    except ValueError:
        return False
    if parsed.scheme not in ("http", "https"):
        return False
    if not parsed.netloc:
        return False
    # Reject obviously malformed hosts like "http://" or "http:// "
    if not re.match(r"^[^\s]+$", parsed.netloc):
        return False
    return True


def generate_short_code(length: int = SHORT_CODE_LENGTH) -> str:
    return "".join(secrets.choice(SHORT_CODE_ALPHABET) for _ in range(length))


def is_unique_violation(exc: APIError) -> bool:
    try:
        return exc.args[0].get("code") == UNIQUE_VIOLATION
    except (IndexError, AttributeError, KeyError, TypeError):
        # Fall back to string matching if the shape of the error changes.
        return "duplicate key value" in str(exc).lower()


# --------------------------------------------------------------------------
# Routes
# --------------------------------------------------------------------------

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/shorten", methods=["POST"])
def shorten_url():
    data = request.get_json(silent=True)
    if data is None:
        return jsonify({"error": "Request body must be valid JSON."}), 400

    original_url = (data.get("url") or "").strip()

    if not original_url:
        return jsonify({"error": "Please provide a URL to shorten."}), 400

    if not is_valid_url(original_url):
        return jsonify({
            "error": "That doesn't look like a valid URL. "
                     "Make sure it starts with http:// or https://"
        }), 400

    # Duplicate submissions: if this exact URL was already shortened,
    # reuse the existing short code instead of creating a new row.
    # This keeps the table free of redundant duplicate mappings and
    # gives the user a stable link for a given long URL.
    try:
        existing = (
            supabase.table(TABLE)
            .select("short_code, original_url")
            .eq("original_url", original_url)
            .limit(1)
            .execute()
        )
    except Exception as exc:  # noqa: BLE001 - surface as a clean 500
        return jsonify({"error": f"Database error while checking for existing link: {exc}"}), 500

    if existing.data:
        row = existing.data[0]
        return jsonify({
            "short_code": row["short_code"],
            "short_url": request.host_url + row["short_code"],
            "original_url": row["original_url"],
            "reused": True,
        }), 200

    # Generate a unique short code, retrying on collision.
    last_error = None
    for _ in range(MAX_GENERATION_ATTEMPTS):
        short_code = generate_short_code()
        try:
            result = (
                supabase.table(TABLE)
                .insert({
                    "short_code": short_code,
                    "original_url": original_url,
                })
                .execute()
            )
            row = result.data[0]
            return jsonify({
                "short_code": row["short_code"],
                "short_url": request.host_url + row["short_code"],
                "original_url": row["original_url"],
                "reused": False,
            }), 201
        except APIError as exc:
            if is_unique_violation(exc):
                last_error = exc
                continue  # short_code collision, try again with a new code
            return jsonify({"error": f"Database error: {exc}"}), 500
        except Exception as exc:  # noqa: BLE001 - connection errors etc.
            return jsonify({"error": f"Could not reach the database: {exc}"}), 500

    return jsonify({
        "error": "Could not generate a unique short code, please try again."
    }), 500


@app.route("/<short_code>")
def redirect_short_code(short_code):
    # Keep this route from swallowing obvious non-shortcode requests.
    if "." in short_code or len(short_code) > 32:
        return "Not found", 404

    try:
        result = (
            supabase.table(TABLE)
            .select("id, original_url, click_count")
            .eq("short_code", short_code)
            .limit(1)
            .execute()
        )
    except Exception as exc:  # noqa: BLE001
        return f"Something went wrong looking up that link: {exc}", 500

    if not result.data:
        return render_template("404.html", short_code=short_code), 404

    row = result.data[0]

    try:
        supabase.table(TABLE).update(
            {"click_count": row["click_count"] + 1}
        ).eq("id", row["id"]).execute()
    except Exception:  # noqa: BLE001
        # Don't block the redirect if the click-count update fails.
        pass

    return redirect(row["original_url"], code=302)


if __name__ == "__main__":
    app.run(debug=True, port=5000)
