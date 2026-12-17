"""
DriverSafe OS - Role-Based Authentication, Session & Validation Service
Handles:
  - Salted scrypt password hashing & verification
  - Server-side HTTP-only session cookie lifecycle (expiration + Remember Me + logout)
  - Role-Based Access Control (ADMIN vs OPERATOR) decorators
  - Safe profile & operator input validation
  - Verified profile image upload (magic-byte + size validation)
  - Optional environment-based initial Admin provisioning (never hardcoded)
"""

import hashlib
import os
import re
import secrets
from datetime import datetime, timedelta
from functools import wraps

from flask import g, jsonify, request
from werkzeug.security import check_password_hash, generate_password_hash

import database

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
AVATAR_UPLOAD_DIR = os.path.join(BASE_DIR, "uploads", "avatars")
SESSION_COOKIE_NAME = "driversafe_session"
DEFAULT_SESSION_SECONDS = 12 * 3600
REMEMBER_SESSION_SECONDS = 14 * 24 * 3600
MAX_AVATAR_BYTES = 2 * 1024 * 1024  # 2 MB


def load_dotenv_file(env_path=None):
    """Read key=value pairs from .env without overriding already-set OS environment vars."""
    target = env_path or os.path.join(BASE_DIR, ".env")
    if not os.path.isfile(target):
        return
    try:
        with open(target, "r", encoding="utf-8") as fh:
            for raw_line in fh:
                line = raw_line.strip()
                if not line or line.startswith("#") or "=" not in line:
                    continue
                k, v = line.split("=", 1)
                key = k.strip()
                val = v.strip().strip('"').strip("'")
                if key and key not in os.environ:
                    os.environ[key] = val
    except Exception:
        pass


def hash_password(password):
    """Hash a plaintext password using salted scrypt."""
    return generate_password_hash(password, method="scrypt")


def verify_password(password_hash, password):
    """Verify plaintext password against stored salted hash."""
    if not password_hash or not password:
        return False
    try:
        return check_password_hash(password_hash, password)
    except Exception:
        return False


def hash_session_token(raw_token):
    """Hash raw opaque session token for safe storage in SQLite."""
    return hashlib.sha256(str(raw_token).encode("utf-8")).hexdigest()


def serialize_user(user_row):
    """Return safe public/authenticated user fields (never exposes password hash or internal DB id)."""
    if not user_row:
        return None
    return {
        "user_id": user_row.get("username", ""),
        "role": user_row.get("role", "OPERATOR"),
        "full_name": user_row.get("full_name", ""),
        "mobile_number": user_row.get("mobile_number") or "",
        "age": user_row.get("age"),
        "license_number": user_row.get("license_number") or "",
        "gender": user_row.get("gender") or "",
        "profile_image": user_row.get("profile_image") or "",
        "assigned_vehicle_id": user_row.get("assigned_vehicle_id"),
        "assigned_vehicle": user_row.get("assigned_vehicle") or "",
        "status": user_row.get("status", "ACTIVE"),
        "preferred_language": "hi" if str(user_row.get("preferred_language") or "en").lower() == "hi" else "en",
        "preferred_theme": "dark" if str(user_row.get("preferred_theme") or "default").lower() == "dark" else "default",
        "created_at": str(user_row.get("created_at") or ""),
    }


def validate_user_preferences(data):
    """Validate optional preferred_language ('en'|'hi') and preferred_theme ('default'|'dark')."""
    if not isinstance(data, dict):
        return None, "Invalid request payload."
    updates = {}
    if "preferred_language" in data:
        lang = str(data.get("preferred_language") or "").strip().lower()
        if lang not in ("en", "hi"):
            return None, "Supported languages are English ('en') and Hindi ('hi')."
        updates["preferred_language"] = lang
    if "preferred_theme" in data:
        theme = str(data.get("preferred_theme") or "").strip().lower()
        if theme not in ("default", "dark"):
            return None, "Supported appearance themes are Default ('default') and Dark ('dark')."
        updates["preferred_theme"] = theme
    return updates, None


def serialize_monitoring_session(sess_row):
    """Serialize monitoring session without exposing internal numeric user FK."""
    if not sess_row:
        return None
    return {
        "session_code": sess_row.get("session_code", ""),
        "operator_id": sess_row.get("operator_id", ""),
        "operator_name": sess_row.get("operator_name", ""),
        "assigned_vehicle_id": sess_row.get("assigned_vehicle_id"),
        "assigned_vehicle": sess_row.get("assigned_vehicle") or "",
        "started_at": sess_row.get("started_at"),
        "ended_at": sess_row.get("ended_at"),
        "status": sess_row.get("status", "ENDED"),
        "alerts_count": int(sess_row.get("alerts_count") or 0),
    }


def validate_user_id(user_id):
    """Validate unique User ID / Operator ID format."""
    if not isinstance(user_id, str):
        return None, "User ID must be a valid string."
    cleaned = user_id.strip()
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]{2,31}", cleaned):
        return None, "User ID must be 3 to 32 characters (letters, digits, '-' or '_')."
    return cleaned, None


def validate_password(password, field_label="Password"):
    """Validate minimum password complexity without leaking policy trivia."""
    if not isinstance(password, str) or len(password) < 6:
        return f"{field_label} must be at least 6 characters."
    if len(password) > 128:
        return f"{field_label} must be at most 128 characters."
    return None


def validate_operator_fields(data, is_create=True, is_admin_editor=False):
    """Validate operator/profile form fields and return cleaned updates dict or error string."""
    if not isinstance(data, dict):
        return None, "Invalid request payload."

    cleaned = {}

    if is_create or "full_name" in data:
        full_name = str(data.get("full_name") or "").strip()
        if len(full_name) < 2 or len(full_name) > 80:
            return None, "Full name must be between 2 and 80 characters."
        cleaned["full_name"] = full_name

    if is_create or (is_admin_editor and "user_id" in data):
        raw_uid = data.get("user_id") if "user_id" in data else data.get("username")
        uid, err = validate_user_id(raw_uid or "")
        if err:
            return None, err
        cleaned["username"] = uid

    if is_create:
        pw_err = validate_password(data.get("password"), "Initial password")
        if pw_err:
            return None, pw_err
        cleaned["password_hash"] = hash_password(data["password"])
    elif is_admin_editor and data.get("password"):
        pw_err = validate_password(data.get("password"), "New password")
        if pw_err:
            return None, pw_err
        cleaned["password_hash"] = hash_password(data["password"])

    if is_create or "mobile_number" in data:
        mobile = str(data.get("mobile_number") or "").strip()
        digits = re.sub(r"[\s\-()+]", "", mobile)
        if not digits.isdigit() or not (7 <= len(digits) <= 15):
            return None, "Enter a valid mobile number (7 to 15 digits)."
        cleaned["mobile_number"] = mobile

    if is_create or "age" in data:
        raw_age = data.get("age")
        if raw_age is None or str(raw_age).strip() == "":
            return None, "Age is required."
        try:
            age_int = int(raw_age)
        except (TypeError, ValueError):
            return None, "Age must be a whole number."
        if age_int < 18 or age_int > 100:
            return None, "Age must be between 18 and 100."
        cleaned["age"] = age_int

    if is_create or "license_number" in data:
        lic = str(data.get("license_number") or "").strip()
        if len(lic) < 5 or len(lic) > 32:
            return None, "Driving license number must be between 5 and 32 characters."
        cleaned["license_number"] = lic.upper()

    if "gender" in data:
        gender = str(data.get("gender") or "").strip()
        if gender and gender not in ("Male", "Female", "Other", "Prefer not to say"):
            return None, "Select a valid gender option."
        cleaned["gender"] = gender

    if is_admin_editor:
        if "assigned_vehicle_id" in data or "assigned_vehicle" in data:
            cleaned["assigned_vehicle_id"] = data.get("assigned_vehicle_id")
            cleaned["assigned_vehicle"] = data.get("assigned_vehicle") or ""
        if "status" in data:
            st = str(data.get("status") or "").strip().upper()
            if st not in ("ACTIVE", "INACTIVE"):
                return None, "Account status must be ACTIVE or INACTIVE."
            cleaned["status"] = st

    return cleaned, None


def _detect_image_extension(raw_bytes):
    """Inspect magic bytes to ensure uploaded file is genuinely PNG, JPEG, or WebP."""
    if not raw_bytes or len(raw_bytes) < 12:
        return None
    if raw_bytes[:8] == b"\x89PNG\r\n\x1a\n":
        return "png"
    if raw_bytes[:3] == b"\xff\xd8\xff":
        return "jpg"
    if raw_bytes[:4] == b"RIFF" and raw_bytes[8:12] == b"WEBP":
        return "webp"
    return None


def save_validated_avatar(file_storage, user_key, old_avatar_url=None):
    """Validate uploaded image size/type by magic bytes and save cleanly under uploads/avatars."""
    if not file_storage or not getattr(file_storage, "filename", ""):
        return None, "Select an image file to upload."

    raw_bytes = file_storage.read(MAX_AVATAR_BYTES + 1)
    if not raw_bytes:
        return None, "Uploaded image file is empty."
    if len(raw_bytes) > MAX_AVATAR_BYTES:
        return None, "Profile picture must be 2 MB or smaller."

    ext = _detect_image_extension(raw_bytes)
    if not ext:
        return None, "Only PNG, JPG, or WebP images are allowed."

    os.makedirs(AVATAR_UPLOAD_DIR, exist_ok=True)
    safe_key = re.sub(r"[^A-Za-z0-9_-]", "", str(user_key or "user"))[:24] or "user"
    filename = f"{safe_key}_{secrets.token_hex(12)}.{ext}"
    dest_path = os.path.join(AVATAR_UPLOAD_DIR, filename)

    with open(dest_path, "wb") as out_f:
        out_f.write(raw_bytes)

    # Remove old uploaded file cleanly if it lives inside our avatars dir
    if old_avatar_url and old_avatar_url.startswith("/api/avatars/"):
        old_name = os.path.basename(old_avatar_url)
        old_path = os.path.join(AVATAR_UPLOAD_DIR, old_name)
        if os.path.isfile(old_path):
            try:
                os.remove(old_path)
            except Exception:
                pass

    return f"/api/avatars/{filename}", None


def issue_auth_session_cookie(response, user_db_id, remember_me=False):
    """Create hashed server session and attach secure HttpOnly cookie to Flask response."""
    raw_token = secrets.token_urlsafe(48)
    token_hash = hash_session_token(raw_token)
    ttl = REMEMBER_SESSION_SECONDS if remember_me else DEFAULT_SESSION_SECONDS
    expires_dt = datetime.utcnow() + timedelta(seconds=ttl)
    expires_iso = expires_dt.strftime("%Y-%m-%dT%H:%M:%SZ")

    database.create_auth_session(token_hash, user_db_id, expires_iso, remember_me=bool(remember_me))

    is_https = request.is_secure or request.headers.get("X-Forwarded-Proto", "").lower() == "https"
    response.set_cookie(
        SESSION_COOKIE_NAME,
        raw_token,
        max_age=ttl if remember_me else None,
        expires=expires_dt if remember_me else None,
        httponly=True,
        samesite="Lax",
        secure=is_https,
        path="/",
    )
    return response


def clear_auth_session_cookie(response):
    """Clear session cookie and revoke corresponding DB token."""
    raw_token = request.cookies.get(SESSION_COOKIE_NAME)
    if raw_token:
        database.revoke_auth_session(hash_session_token(raw_token))
    is_https = request.is_secure or request.headers.get("X-Forwarded-Proto", "").lower() == "https"
    response.set_cookie(
        SESSION_COOKIE_NAME,
        "",
        max_age=0,
        expires=0,
        httponly=True,
        samesite="Lax",
        secure=is_https,
        path="/",
    )
    return response


def get_current_auth_user():
    """Return authenticated user dict from HTTP-only session cookie, or None."""
    raw_token = request.cookies.get(SESSION_COOKIE_NAME)
    if not raw_token:
        return None
    return database.get_auth_session_user(hash_session_token(raw_token))


def require_auth(fn):
    """Protect route so only active authenticated users may access it."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if request.method == "OPTIONS":
            return ("", 204)
        user = get_current_auth_user()
        if not user:
            return jsonify({
                "status": "error",
                "code": "AUTH_REQUIRED",
                "message": "Authentication required. Please sign in."
            }), 401
        g.current_user = user
        return fn(*args, **kwargs)
    return wrapper


def require_admin(fn):
    """Protect route so only active ADMIN users may access it."""
    @wraps(fn)
    def wrapper(*args, **kwargs):
        if request.method == "OPTIONS":
            return ("", 204)
        user = get_current_auth_user()
        if not user:
            return jsonify({
                "status": "error",
                "code": "AUTH_REQUIRED",
                "message": "Authentication required. Please sign in."
            }), 401
        if str(user.get("role", "")).upper() != "ADMIN":
            return jsonify({
                "status": "error",
                "code": "FORBIDDEN",
                "message": "Administrator privileges required for this action."
            }), 403
        g.current_user = user
        return fn(*args, **kwargs)
    return wrapper


def provision_admin_from_env():
    """
    If zero Admins exist in SQLite and DRIVERSAFE_ADMIN_ID + DRIVERSAFE_ADMIN_PASSWORD are set,
    provision the initial Admin securely without hardcoding credentials in source code.
    """
    load_dotenv_file()
    if database.count_admins() > 0:
        return False

    admin_id_raw = os.environ.get("DRIVERSAFE_ADMIN_ID", "").strip()
    admin_pw = os.environ.get("DRIVERSAFE_ADMIN_PASSWORD", "")
    admin_name = os.environ.get("DRIVERSAFE_ADMIN_NAME", "System Administrator").strip() or "System Administrator"
    admin_mobile = os.environ.get("DRIVERSAFE_ADMIN_MOBILE", "").strip()

    if not admin_id_raw or not admin_pw:
        return False

    uid, uid_err = validate_user_id(admin_id_raw)
    pw_err = validate_password(admin_pw, "Admin password")
    if uid_err or pw_err:
        return False

    if database.get_user_by_username(uid):
        return False

    database.create_user(
        username=uid,
        password_hash=hash_password(admin_pw),
        role="ADMIN",
        full_name=admin_name,
        mobile_number=admin_mobile,
        status="ACTIVE",
    )
    return True
