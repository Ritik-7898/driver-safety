#!/usr/bin/env python3
"""
DriverSafe OS - Full-Stack Production IoT & Diagnostics Backend Server
Author: Team Exhaust (Captain: Ritik Gupta | Member: Pratham Jothe)

Architecture:
  - Framework: Flask 3.1
  - Database: SQLite 3 (WAL mode, relational audit trail)
  - Hardware: USB Serial Driver (Arduino UNO R3 / ATmega328P) via pyserial
  - Telematics: REST APIs + Real-time Server-Sent Events (SSE) Stream
  - Security: Permissions-Policy for Web Serial API & Geolocation, CORS enabled
"""

import os
import sys
import time
import json
import socket
import threading
import webbrowser
from datetime import datetime
from queue import Queue, Empty

from flask import Flask, g, request, jsonify, Response, make_response, send_from_directory

import database
import auth_service
import serial_service
import sms_service
from mongo_service import mongo_service

# Initialize Database Schema & Optional Environment Admin Provisioning
database.init_db()
auth_service.provision_admin_from_env()

DIRECTORY = os.path.dirname(os.path.abspath(__file__))
PORT = 8000

app = Flask(__name__, static_folder=DIRECTORY)
app.config['JSON_SORT_KEYS'] = False

# Queue manager for live SSE streaming to connected frontend clients
sse_subscribers = []
sse_lock = threading.Lock()

def sse_broadcast_callback(packet):
    """Callback invoked by serial_service or /api/telemetry/ingest to push to SSE clients."""
    with sse_lock:
        dead_queues = []
        for q in sse_subscribers:
            try:
                q.put_nowait(packet)
            except Exception:
                dead_queues.append(q)
        for q in dead_queues:
            if q in sse_subscribers:
                sse_subscribers.remove(q)

# Register callback with Hardware Serial Service & Dual SMS Manager
serial_service.hardware_service.add_listener(sse_broadcast_callback)
sms_service.alert_manager.attach_serial_service(serial_service.hardware_service)
sms_service.alert_manager.add_listener(sse_broadcast_callback)

# =====================================================================================
# CORS & SECURITY HEADERS (Web Serial API & Geolocation Permissions + Auth Cookies)
# =====================================================================================
ALLOWED_STATIC_EXTS = {'.html', '.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.json', '.webmanifest'}

@app.after_request
def add_security_headers(response):
    origin = request.headers.get('Origin', '')
    if origin.startswith('http://localhost:') or origin.startswith('http://127.0.0.1:') or origin == 'http://localhost' or origin == 'http://127.0.0.1':
        response.headers['Access-Control-Allow-Origin'] = origin
        response.headers['Access-Control-Allow-Credentials'] = 'true'
    else:
        response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type, Authorization, X-Requested-With'
    response.headers['Permissions-Policy'] = 'serial=(self), geolocation=(self)'
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['Cache-Control'] = 'no-cache, no-store, must-revalidate'
    response.headers['Pragma'] = 'no-cache'
    response.headers['Expires'] = '0'
    return response

# =====================================================================================
# STATIC DASHBOARD ASSETS
# =====================================================================================
@app.route('/')
@app.route('/index.html')
def serve_index():
    return send_from_directory(DIRECTORY, 'index.html')

@app.route('/favicon.ico')
def serve_favicon():
    fav = os.path.join(DIRECTORY, 'favicon.ico')
    if os.path.exists(fav):
        return send_from_directory(DIRECTORY, 'favicon.ico')
    return ('', 204)

@app.route('/<path:filename>')
def serve_static(filename):
    ext = os.path.splitext(filename)[1].lower()
    norm = filename.replace('\\', '/').lstrip('/')
    if ext not in ALLOWED_STATIC_EXTS or norm.startswith('uploads'):
        return jsonify({"status": "error", "message": "Forbidden"}), 403
    return send_from_directory(DIRECTORY, filename)

# =====================================================================================
# 0. AUTHENTICATION, PROFILE, ADMIN OPERATOR MANAGEMENT & MONITORING SESSIONS
# =====================================================================================
@app.route('/api/auth/session', methods=['GET'])
def get_auth_session():
    """Return current authenticated user, setup status, and active monitoring session."""
    setup_required = database.count_admins() == 0
    user = auth_service.get_current_auth_user()
    if not user:
        return jsonify({
            "status": "ok",
            "authenticated": False,
            "setup_required": setup_required,
            "user": None,
            "active_monitoring_session": None
        })

    if user.get('role') == 'ADMIN':
        active_mon = database.get_active_monitoring_session()
    else:
        active_mon = database.get_active_monitoring_session(operator_user_id=user['id'])

    return jsonify({
        "status": "ok",
        "authenticated": True,
        "setup_required": False,
        "user": auth_service.serialize_user(user),
        "active_monitoring_session": auth_service.serialize_monitoring_session(active_mon)
    })

@app.route('/api/auth/setup-admin', methods=['POST', 'OPTIONS'])
def setup_initial_admin():
    """One-time secure initialization when zero Admin accounts exist yet."""
    if request.method == 'OPTIONS':
        return ('', 204)
    if database.count_admins() > 0:
        return jsonify({"status": "error", "message": "Administrator setup is already complete."}), 403

    data = request.get_json(silent=True) or {}
    uid, uid_err = auth_service.validate_user_id(data.get('user_id', ''))
    if uid_err:
        return jsonify({"status": "error", "message": uid_err}), 400
    full_name = str(data.get('full_name') or '').strip()
    if len(full_name) < 2:
        return jsonify({"status": "error", "message": "Full name is required (min 2 characters)."}), 400
    pw_err = auth_service.validate_password(data.get('password', ''), "Password")
    if pw_err:
        return jsonify({"status": "error", "message": pw_err}), 400
    if database.get_user_by_username(uid):
        return jsonify({"status": "error", "message": "That User ID is already in use."}), 409

    user = database.create_user(
        username=uid,
        password_hash=auth_service.hash_password(data['password']),
        role='ADMIN',
        full_name=full_name,
        mobile_number=str(data.get('mobile_number') or '').strip(),
        status='ACTIVE'
    )
    resp = make_response(jsonify({
        "status": "ok",
        "user": auth_service.serialize_user(user),
        "active_monitoring_session": None
    }), 201)
    return auth_service.issue_auth_session_cookie(resp, user['id'], remember_me=False)

@app.route('/api/auth/login', methods=['POST', 'OPTIONS'])
def login_user():
    """Common sign-in endpoint for Admin and Operator; role comes strictly from DB."""
    if request.method == 'OPTIONS':
        return ('', 204)
    data = request.get_json(silent=True) or {}
    raw_uid = str(data.get('user_id') or data.get('username') or '').strip()
    password = data.get('password') or ''
    remember_me = bool(data.get('remember_me', False))

    if not raw_uid or not password:
        return jsonify({"status": "error", "message": "Enter both User ID and password."}), 400

    user = database.get_user_by_username(raw_uid)
    if not user or not auth_service.verify_password(user.get('password_hash'), password):
        return jsonify({"status": "error", "message": "Invalid User ID or password."}), 401

    if str(user.get('status', 'ACTIVE')).upper() != 'ACTIVE':
        return jsonify({"status": "error", "message": "This account is deactivated. Contact your administrator."}), 403

    if user.get('role') == 'ADMIN':
        active_mon = database.get_active_monitoring_session()
    else:
        active_mon = database.get_active_monitoring_session(operator_user_id=user['id'])

    resp = make_response(jsonify({
        "status": "ok",
        "authenticated": True,
        "user": auth_service.serialize_user(user),
        "active_monitoring_session": auth_service.serialize_monitoring_session(active_mon)
    }))
    return auth_service.issue_auth_session_cookie(resp, user['id'], remember_me=remember_me)

@app.route('/api/auth/logout', methods=['POST', 'OPTIONS'])
def logout_user():
    """Revoke server session cookie and end active monitoring session owned by this user."""
    if request.method == 'OPTIONS':
        return ('', 204)
    user = auth_service.get_current_auth_user()
    if user:
        database.stop_monitoring_session(user)
    resp = make_response(jsonify({"status": "ok", "authenticated": False}))
    return auth_service.clear_auth_session_cookie(resp)

@app.route('/api/profile', methods=['GET', 'PUT', 'OPTIONS'])
@auth_service.require_auth
def manage_own_profile():
    """Get or update authenticated user's own profile (strictly guards role/status/vehicle for Operators)."""
    user = g.current_user
    if request.method == 'GET':
        return jsonify({"status": "ok", "profile": auth_service.serialize_user(user)})

    data = request.get_json(silent=True) or {}
    is_admin = str(user.get('role')).upper() == 'ADMIN'

    if not is_admin:
        for restricted in ('role', 'status', 'assigned_vehicle', 'assigned_vehicle_id', 'user_id', 'username'):
            if restricted in data and str(data[restricted] or '') != str(user.get('username' if restricted in ('user_id', 'username') else restricted) or ''):
                return jsonify({"status": "error", "message": "You do not have permission to change role, status, User ID, or assigned vehicle."}), 403

    # Admins editing own profile use optional validation for license/age if omitted
    if is_admin:
        updates = {}
        if 'full_name' in data:
            fn = str(data.get('full_name') or '').strip()
            if len(fn) < 2 or len(fn) > 80:
                return jsonify({"status": "error", "message": "Full name must be between 2 and 80 characters."}), 400
            updates['full_name'] = fn
        if 'mobile_number' in data and str(data.get('mobile_number') or '').strip():
            mob = str(data['mobile_number']).strip()
            import re as _re
            digits = _re.sub(r"[\s\-()+]", "", mob)
            if not digits.isdigit() or not (7 <= len(digits) <= 15):
                return jsonify({"status": "error", "message": "Enter a valid mobile number (7 to 15 digits)."}), 400
            updates['mobile_number'] = mob
        elif 'mobile_number' in data:
            updates['mobile_number'] = ''
        if 'age' in data and str(data.get('age') or '').strip() != '':
            try:
                ai = int(data['age'])
                if ai < 18 or ai > 100:
                    return jsonify({"status": "error", "message": "Age must be between 18 and 100."}), 400
                updates['age'] = ai
            except (TypeError, ValueError):
                return jsonify({"status": "error", "message": "Age must be a whole number."}), 400
        if 'license_number' in data:
            updates['license_number'] = str(data.get('license_number') or '').strip().upper()
        if 'gender' in data:
            updates['gender'] = str(data.get('gender') or '').strip()
        if 'assigned_vehicle_id' in data or 'assigned_vehicle' in data:
            updates['assigned_vehicle_id'] = data.get('assigned_vehicle_id')
            updates['assigned_vehicle'] = data.get('assigned_vehicle') or ''
    else:
        updates, err = auth_service.validate_operator_fields(data, is_create=False, is_admin_editor=False)
        if err:
            return jsonify({"status": "error", "message": err}), 400

    pref_updates, pref_err = auth_service.validate_user_preferences(data)
    if pref_err:
        return jsonify({"status": "error", "message": pref_err}), 400
    updates.update(pref_updates)

    updated = database.update_user(user['id'], updates)
    return jsonify({
        "status": "ok",
        "message": "Profile updated successfully.",
        "profile": auth_service.serialize_user(updated)
    })

@app.route('/api/profile/preferences', methods=['PUT', 'OPTIONS'])
@auth_service.require_auth
def update_own_preferences():
    """Persist authenticated user's preferred_language ('en'|'hi') and preferred_theme ('default'|'dark')."""
    if request.method == 'OPTIONS':
        return ('', 204)
    user = g.current_user
    data = request.get_json(silent=True) or {}
    updates, err = auth_service.validate_user_preferences(data)
    if err:
        return jsonify({"status": "error", "message": err}), 400
    if not updates:
        return jsonify({"status": "error", "message": "Specify preferred_language or preferred_theme."}), 400
    updated = database.update_user(user['id'], updates)
    return jsonify({
        "status": "ok",
        "profile": auth_service.serialize_user(updated)
    })

@app.route('/api/profile/password', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def change_own_password():
    """Change authenticated user's password after verifying current password."""
    if request.method == 'OPTIONS':
        return ('', 204)
    user = g.current_user
    data = request.get_json(silent=True) or {}
    current_pw = data.get('current_password') or ''
    new_pw = data.get('new_password') or ''

    if not auth_service.verify_password(user.get('password_hash'), current_pw):
        return jsonify({"status": "error", "message": "Current password is incorrect."}), 400
    pw_err = auth_service.validate_password(new_pw, "New password")
    if pw_err:
        return jsonify({"status": "error", "message": pw_err}), 400
    if current_pw == new_pw:
        return jsonify({"status": "error", "message": "New password must be different from current password."}), 400

    database.update_user(user['id'], {'password_hash': auth_service.hash_password(new_pw)})
    raw_token = request.cookies.get(auth_service.SESSION_COOKIE_NAME)
    curr_hash = auth_service.hash_session_token(raw_token) if raw_token else None
    database.revoke_user_sessions(user['id'], except_token_hash=curr_hash)
    return jsonify({"status": "ok", "message": "Password changed successfully."})

@app.route('/api/profile/avatar', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def upload_own_avatar():
    """Upload validated PNG/JPG/WebP profile picture for authenticated user."""
    user = g.current_user
    file_obj = request.files.get('avatar') or request.files.get('file')
    avatar_url, err = auth_service.save_validated_avatar(file_obj, user['username'], user.get('profile_image'))
    if err:
        return jsonify({"status": "error", "message": err}), 400
    updated = database.update_user(user['id'], {'profile_image': avatar_url})
    return jsonify({
        "status": "ok",
        "profile_image": avatar_url,
        "profile": auth_service.serialize_user(updated)
    })

@app.route('/api/avatars/<path:filename>', methods=['GET'])
@auth_service.require_auth
def serve_avatar_file(filename):
    """Serve uploaded operator/admin profile images securely."""
    safe_name = os.path.basename(filename)
    if not safe_name or safe_name != filename:
        return jsonify({"status": "error", "message": "Invalid avatar path."}), 400
    if not os.path.isfile(os.path.join(auth_service.AVATAR_UPLOAD_DIR, safe_name)):
        return jsonify({"status": "error", "message": "Avatar not found."}), 404
    return send_from_directory(auth_service.AVATAR_UPLOAD_DIR, safe_name)

def _check_vehicle_allocation(vehicle_id, vehicle_text='', target_status='ACTIVE', exclude_user_db_id=None):
    """Enforce single active operator allocation per registered vehicle."""
    has_raw_id = vehicle_id is not None and str(vehicle_id).strip() != ''
    veh_id, veh_label = database.resolve_vehicle_label(vehicle_id, vehicle_text)
    if has_raw_id and veh_id is None:
        return 400, "Selected vehicle was not found."
    if str(target_status or 'ACTIVE').upper() == 'ACTIVE' and veh_id is not None:
        holder = database.find_vehicle_assignee(veh_id, exclude_user_db_id=exclude_user_db_id)
        if holder:
            return 409, (
                f"Vehicle '{veh_label}' is already assigned to active operator "
                f"{holder['full_name']} ({holder['username']}). Reassign or clear that vehicle first."
            )
    return None, None

# --- ADMIN-ONLY OPERATOR MANAGEMENT APIS ---
@app.route('/api/admin/operators/recent', methods=['GET'])
@auth_service.require_admin
def admin_recent_operators():
    """Return latest registered operators (newest first) and recent registration count (ADMIN only)."""
    try:
        limit = int(request.args.get('limit', 5))
    except (TypeError, ValueError):
        limit = 5
    try:
        days = int(request.args.get('days', 7))
    except (TypeError, ValueError):
        days = 7

    summary = database.get_recent_operators_summary(limit=limit, days=days)
    return jsonify({
        "status": "ok",
        "recent_days": summary["recent_days"],
        "new_registrations_count": summary["new_registrations_count"],
        "total_operators_count": summary["total_operators_count"],
        "awaiting_vehicle_count": summary["awaiting_vehicle_count"],
        "operators": [auth_service.serialize_user(u) for u in summary["operators"]],
    })

@app.route('/api/admin/operators', methods=['GET', 'POST', 'OPTIONS'])
@auth_service.require_admin
def admin_operators():
    """List operators or create a new OPERATOR account (ADMIN only)."""
    if request.method == 'GET':
        search = request.args.get('search', '')
        ops = [auth_service.serialize_user(u) for u in database.list_operators(search=search)]
        return jsonify({"status": "ok", "count": len(ops), "operators": ops})

    if request.content_type and 'multipart/form-data' in request.content_type:
        data = request.form.to_dict()
        file_obj = request.files.get('avatar') or request.files.get('file')
    else:
        data = request.get_json(silent=True) or {}
        file_obj = None

    if 'role' in data and str(data.get('role')).upper() != 'OPERATOR':
        return jsonify({"status": "error", "message": "This endpoint can only create OPERATOR accounts."}), 403

    cleaned, err = auth_service.validate_operator_fields(data, is_create=True, is_admin_editor=True)
    if err:
        return jsonify({"status": "error", "message": err}), 400

    if database.get_user_by_username(cleaned['username']):
        return jsonify({"status": "error", "message": f"Operator ID '{cleaned['username']}' already exists."}), 409

    alloc_code, alloc_err = _check_vehicle_allocation(
        cleaned.get('assigned_vehicle_id'),
        cleaned.get('assigned_vehicle', ''),
        target_status=cleaned.get('status', 'ACTIVE')
    )
    if alloc_err:
        return jsonify({"status": "error", "message": alloc_err}), alloc_code

    avatar_url = ''
    if file_obj and getattr(file_obj, 'filename', ''):
        avatar_url, av_err = auth_service.save_validated_avatar(file_obj, cleaned['username'])
        if av_err:
            return jsonify({"status": "error", "message": av_err}), 400

    created = database.create_user(
        username=cleaned['username'],
        password_hash=cleaned['password_hash'],
        role='OPERATOR',
        full_name=cleaned['full_name'],
        mobile_number=cleaned['mobile_number'],
        age=cleaned['age'],
        license_number=cleaned['license_number'],
        gender=cleaned.get('gender', ''),
        profile_image=avatar_url,
        assigned_vehicle_id=cleaned.get('assigned_vehicle_id'),
        assigned_vehicle=cleaned.get('assigned_vehicle', ''),
        status=cleaned.get('status', 'ACTIVE')
    )
    sse_broadcast_callback({"type": "OPERATORS_UPDATE"})
    return jsonify({
        "status": "ok",
        "message": "Operator created successfully.",
        "operator": auth_service.serialize_user(created)
    }), 201

@app.route('/api/admin/operators/<operator_id>', methods=['PUT', 'OPTIONS'])
@auth_service.require_admin
def admin_update_operator(operator_id):
    """Update operator details, assigned vehicle, status, or password reset (ADMIN only)."""
    target = database.get_user_by_username(operator_id)
    if not target or target.get('role') != 'OPERATOR':
        return jsonify({"status": "error", "message": "Operator not found."}), 404

    data = request.get_json(silent=True) or {}
    if 'role' in data and str(data.get('role')).upper() != 'OPERATOR':
        return jsonify({"status": "error", "message": "Role cannot be elevated to ADMIN."}), 403

    cleaned, err = auth_service.validate_operator_fields(data, is_create=False, is_admin_editor=True)
    if err:
        return jsonify({"status": "error", "message": err}), 400

    if 'username' in cleaned and cleaned['username'].lower() != target['username'].lower():
        if database.get_user_by_username(cleaned['username']):
            return jsonify({"status": "error", "message": f"Operator ID '{cleaned['username']}' already exists."}), 409

    next_status = cleaned.get('status', target.get('status', 'ACTIVE'))
    check_vid = cleaned['assigned_vehicle_id'] if 'assigned_vehicle_id' in cleaned else target.get('assigned_vehicle_id')
    check_vtxt = cleaned['assigned_vehicle'] if 'assigned_vehicle' in cleaned else target.get('assigned_vehicle', '')
    alloc_code, alloc_err = _check_vehicle_allocation(
        check_vid, check_vtxt, target_status=next_status, exclude_user_db_id=target['id']
    )
    if alloc_err:
        return jsonify({"status": "error", "message": alloc_err}), alloc_code

    updated = database.update_user(target['id'], cleaned)
    sse_broadcast_callback({"type": "OPERATORS_UPDATE"})
    return jsonify({
        "status": "ok",
        "message": "Operator updated successfully.",
        "operator": auth_service.serialize_user(updated)
    })

@app.route('/api/admin/operators/<operator_id>/status', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def admin_toggle_operator_status(operator_id):
    """Activate or deactivate an operator account cleanly."""
    target = database.get_user_by_username(operator_id)
    if not target or target.get('role') != 'OPERATOR':
        return jsonify({"status": "error", "message": "Operator not found."}), 404
    data = request.get_json(silent=True) or {}
    new_status = str(data.get('status') or ('INACTIVE' if target.get('status') == 'ACTIVE' else 'ACTIVE')).upper()
    if new_status not in ('ACTIVE', 'INACTIVE'):
        return jsonify({"status": "error", "message": "Invalid status."}), 400

    alloc_code, alloc_err = _check_vehicle_allocation(
        target.get('assigned_vehicle_id'),
        target.get('assigned_vehicle', ''),
        target_status=new_status,
        exclude_user_db_id=target['id']
    )
    if alloc_err:
        return jsonify({"status": "error", "message": alloc_err}), alloc_code

    updated = database.update_user(target['id'], {'status': new_status})
    sse_broadcast_callback({"type": "OPERATORS_UPDATE"})
    return jsonify({"status": "ok", "operator": auth_service.serialize_user(updated)})

@app.route('/api/admin/operators/<operator_id>/avatar', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def admin_upload_operator_avatar(operator_id):
    """Upload or replace an operator's profile picture (ADMIN only)."""
    target = database.get_user_by_username(operator_id)
    if not target or target.get('role') != 'OPERATOR':
        return jsonify({"status": "error", "message": "Operator not found."}), 404
    file_obj = request.files.get('avatar') or request.files.get('file')
    avatar_url, err = auth_service.save_validated_avatar(file_obj, target['username'], target.get('profile_image'))
    if err:
        return jsonify({"status": "error", "message": err}), 400
    updated = database.update_user(target['id'], {'profile_image': avatar_url})
    sse_broadcast_callback({"type": "OPERATORS_UPDATE"})
    return jsonify({
        "status": "ok",
        "profile_image": avatar_url,
        "operator": auth_service.serialize_user(updated)
    })

# --- VEHICLE MONITORING SESSION APIS ---
@app.route('/api/monitoring/current', methods=['GET'])
@auth_service.require_auth
def get_current_monitoring_session():
    """Return active monitoring session (scoped to own for Operator)."""
    user = g.current_user
    if user.get('role') == 'ADMIN':
        sess = database.get_active_monitoring_session()
    else:
        sess = database.get_active_monitoring_session(operator_user_id=user['id'])
    return jsonify({
        "status": "ok",
        "active": sess is not None,
        "session": auth_service.serialize_monitoring_session(sess)
    })

@app.route('/api/monitoring/start', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def start_vehicle_monitoring():
    """Explicitly start a vehicle monitoring session linked to current user."""
    user = g.current_user
    sess = database.start_monitoring_session(user)
    sse_broadcast_callback({"type": "SESSION_UPDATE", "session": auth_service.serialize_monitoring_session(sess)})
    return jsonify({
        "status": "ok",
        "session": auth_service.serialize_monitoring_session(sess)
    }), 201

@app.route('/api/monitoring/stop', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def stop_vehicle_monitoring():
    """Explicitly stop active monitoring session and record end time."""
    user = g.current_user
    sess = database.stop_monitoring_session(user)
    sse_broadcast_callback({"type": "SESSION_UPDATE", "session": None})
    return jsonify({
        "status": "ok",
        "stopped": sess is not None,
        "session": auth_service.serialize_monitoring_session(sess)
    })

@app.route('/api/monitoring/sessions', methods=['GET'])
@auth_service.require_auth
def list_vehicle_monitoring_sessions():
    """List monitoring sessions (Admin sees all or filtered by operator_id; Operator sees own)."""
    user = g.current_user
    limit = int(request.args.get('limit', 50))
    if user.get('role') == 'ADMIN':
        op_id = request.args.get('operator_id') or None
        rows = database.list_monitoring_sessions(operator_id=op_id, limit=limit)
    else:
        rows = database.list_monitoring_sessions(operator_user_id=user['id'], limit=limit)
    return jsonify({
        "status": "ok",
        "count": len(rows),
        "sessions": [auth_service.serialize_monitoring_session(r) for r in rows]
    })

# =====================================================================================
# 1. SYSTEM HEALTH & DIAGNOSTICS APIS
# =====================================================================================
@app.route('/api/status', methods=['GET'])
@app.route('/api/health', methods=['GET'])
@auth_service.require_auth
def get_system_status():
    serial_status = serial_service.hardware_service.get_status()
    latest_reading = database.get_latest_telemetry(include_simulated=False)
    mongo_health = mongo_service.ping(allow_blocking=False)

    return jsonify({
        "status": "ok",
        "app": "DriverSafe OS",
        "team": "Team Exhaust",
        "captain": "Ritik Gupta",
        "member": "Pratham Jothe",
        "version": "2.4.0",
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
        "database": {
            "connected": True,
            "engine": "SQLite3 (WAL mode)",
            "file": database.DB_FILE
        },
        "mongodb_atlas": mongo_health,
        "hardware_serial": {
            "pyserial_available": serial_status["pyserial_installed"],
            "arduino_device": serial_status["arduino_device"],
            "connected": serial_status["connected"],
            "serial_port_open": serial_status["serial_port_open"],
            "connection_state": serial_status["connection_state"],
            "data_state": serial_status["data_state"],
            "port": serial_status["port"],
            "baud_rate": serial_status["baud_rate"],
            "packets_received": serial_status["packets_received"],
            "valid_packets": serial_status["valid_packets"],
            "invalid_packets": serial_status["invalid_packets"],
            "recent_invalid_packets": serial_status["recent_invalid_packets"],
            "available_channels": serial_status["available_channels"],
            "last_packet_time": serial_status["last_packet_time"],
            "last_rx_iso": serial_status["last_rx_iso"],
            "seconds_since_last_packet": serial_status["seconds_since_last_packet"],
            "error_message": serial_status["error_message"]
        },
        "sse_clients": len(sse_subscribers),
        "sensor_diagnostics": serial_status.get("sensor_diagnostics"),
        "telemetry_state": {
            "has_data": latest_reading is not None,
            "last_reading_time": latest_reading["timestamp"] if latest_reading else None
        },
        "backend_serial_owner": True
    })

# =====================================================================================
# 1.5. SERIAL COM PORT HARDWARE INTEGRATION APIS (PHASE 3 SPECIFICATION)
# =====================================================================================
@app.route('/api/serial/ports', methods=['GET'])
@auth_service.require_auth
def get_serial_ports():
    """List available COM ports detected on Windows host."""
    ports = serial_service.hardware_service.list_ports()
    return jsonify({
        "status": "ok",
        "count": len(ports),
        "ports": ports
    })

@app.route('/api/serial/status', methods=['GET'])
@auth_service.require_auth
def get_serial_status():
    """Return live status of the hardware serial connection."""
    status = serial_service.hardware_service.get_status()
    return jsonify({
        "status": "ok",
        **status
    })

@app.route('/api/serial/connect', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def connect_serial_port():
    """Connect to a designated COM port."""
    if request.method == 'OPTIONS':
        return ('', 204)
    data = request.get_json(silent=True) or {}
    port = data.get('port')
    baud = int(data.get('baud', 115200))
    if not port:
        return jsonify({"status": "error", "message": "COM port name required (e.g. COM5)"}), 400

    success, msg = serial_service.hardware_service.connect_to_port(port, baud)
    return jsonify({
        "status": "ok" if success else "error",
        "connected": success,
        "port": port,
        "baud": baud,
        "message": msg
    }), 200 if success else 400

@app.route('/api/serial/disconnect', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def disconnect_serial_port():
    """Disconnect active COM port."""
    if request.method == 'OPTIONS':
        return ('', 204)
    success, msg = serial_service.hardware_service.disconnect_port()
    return jsonify({
        "status": "ok",
        "connected": False,
        "message": msg
    })

@app.route('/api/sensors/latest', methods=['GET'])
@auth_service.require_auth
def get_latest_sensors():
    """Return latest genuine sensor readings from hardware only."""
    serial_status = serial_service.hardware_service.get_status()
    reading = serial_service.hardware_service.last_reading if (serial_status["connected"] and serial_status["data_state"] == "LIVE") else None
    if not reading:
        reading = database.get_latest_telemetry(include_simulated=False)

    activity_logs = serial_service.hardware_service.get_activity_logs(limit=25)
    if reading:
        return jsonify({
            "status": "ok",
            "online": serial_status["connected"] and serial_status["data_state"] == "LIVE",
            "state": serial_status["connection_state"],
            "data_state": serial_status["data_state"],
            "telemetry": reading,
            "activity_logs": activity_logs
        })
    else:
        return jsonify({
            "status": "ok",
            "online": False,
            "state": serial_status["connection_state"],
            "data_state": serial_status["data_state"],
            "telemetry": None,
            "activity_logs": activity_logs,
            "message": "No sensor readings received yet. Connect Arduino hardware to COM port."
        })

@app.route('/api/activity/logs', methods=['GET'])
@auth_service.require_auth
def get_activity_logs():
    """Return live chronological hardware transition event logs."""
    limit = int(request.args.get('limit', 50))
    logs = serial_service.hardware_service.get_activity_logs(limit=limit)
    return jsonify({
        "status": "ok",
        "count": len(logs),
        "logs": logs
    })

# =====================================================================================
# 2. DEVICE MANAGEMENT & VEHICLE APIS
# =====================================================================================
@app.route('/api/devices', methods=['GET'])
@auth_service.require_auth
def list_devices():
    devices = database.get_devices()
    return jsonify({
        "status": "ok",
        "count": len(devices),
        "devices": devices
    })

@app.route('/api/vehicles', methods=['GET'])
@auth_service.require_auth
def list_vehicles():
    conn = database.get_connection()
    try:
        cursor = conn.cursor()
        cursor.execute("SELECT * FROM vehicles ORDER BY id ASC")
        rows = [dict(r) for r in cursor.fetchall()]
        return jsonify({
            "status": "ok",
            "vehicles": rows
        })
    finally:
        conn.close()

# =====================================================================================
# 3. REAL-TIME TELEMETRY & INGESTION APIS
# =====================================================================================
@app.route('/api/telemetry/live', methods=['GET'])
@auth_service.require_auth
def get_live_telemetry():
    """
    Returns live hardware telemetry ONLY when Arduino hardware is connected and actively streaming.
    Never returns simulated or stale readings as live data.
    """
    serial_status = serial_service.hardware_service.get_status()
    is_live = bool(serial_status["connected"] and serial_status["data_state"] == "LIVE")
    reading = serial_service.hardware_service.last_reading if is_live else None

    if reading and is_live:
        return jsonify({
            "status": "ok",
            "online": True,
            "hardware_connected": True,
            "serial_port_open": serial_status["serial_port_open"],
            "connection_state": serial_status["connection_state"],
            "data_state": serial_status["data_state"],
            "valid_packets": serial_status["valid_packets"],
            "invalid_packets": serial_status["invalid_packets"],
            "sensor_diagnostics": serial_status.get("sensor_diagnostics"),
            "source": "HARDWARE",
            "telemetry": reading
        })
    else:
        return jsonify({
            "status": "ok",
            "online": False,
            "hardware_connected": serial_status["connected"],
            "serial_port_open": serial_status["serial_port_open"],
            "connection_state": serial_status["connection_state"],
            "data_state": serial_status["data_state"],
            "valid_packets": serial_status["valid_packets"],
            "invalid_packets": serial_status["invalid_packets"],
            "sensor_diagnostics": serial_status.get("sensor_diagnostics"),
            "error_message": serial_status["error_message"],
            "source": "NONE",
            "telemetry": None,
            "message": "Device disconnected or awaiting live Arduino telemetry."
        })

@app.route('/api/telemetry/ingest', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def ingest_telemetry():
    """
    Ingests genuine sensor telemetry packets from hardware gateways (ESP32 Wi-Fi / cellular bridge).
    Simulation payloads are rejected cleanly in hardware-only mode.
    """
    if request.method == 'OPTIONS':
        return ('', 204)

    payload = request.get_json(silent=True)
    if not isinstance(payload, dict) or not payload:
        return jsonify({"status": "error", "message": "Invalid JSON payload"}), 400

    if payload.get('is_simulated'):
        return jsonify({"status": "error", "message": "Simulation telemetry is disabled in hardware-only mode"}), 400

    dev_str = str(payload.get('controller_type') or payload.get('device') or payload.get('device_id') or '').upper()
    is_esp32_pkt = ('ESP32' in dev_str) or (payload.get('adc_max') == 4095) or (payload.get('adc_bits') == 12)
    max_adc = 4095 if is_esp32_pkt else 1023

    def _valid_adc(v):
        if isinstance(v, bool) or v is None:
            return None
        try:
            iv = int(v)
            return iv if 0 <= iv <= max_adc else None
        except (TypeError, ValueError):
            return None

    raw_us_dist = payload.get('ultrasonic', {}).get('distance_cm') if isinstance(payload.get('ultrasonic'), dict) else payload.get('ultrasonic_distance', payload.get('distance_cm'))
    if raw_us_dist is not None and not isinstance(raw_us_dist, bool):
        try:
            fv_us = float(raw_us_dist)
            raw_us_dist = round(fv_us, 2) if (0.0 < fv_us <= 500.0) else None
        except (TypeError, ValueError):
            raw_us_dist = None
    else:
        raw_us_dist = None

    us_status_in = payload.get('ultrasonic_status') or (payload.get('ultrasonic', {}).get('status') if isinstance(payload.get('ultrasonic'), dict) else None)
    us_obs_in = payload.get('ultrasonic_obstacle') if 'ultrasonic_obstacle' in payload else (payload.get('ultrasonic', {}).get('obstacle') if isinstance(payload.get('ultrasonic'), dict) else None)

    reading = {
        'device_id': payload.get('device_id', 'ESP32_DEVKIT_V1' if is_esp32_pkt else 'ARDUINO_UNO_R3'),
        'vehicle_id': payload.get('vehicle_id', 1),
        'eye_raw': _valid_adc(payload.get('eye_raw')),
        'eye_state': payload.get('eye_state', 'NO_DATA'),
        'eye_closure_ms': payload.get('eye_closure_ms', 0) or 0,
        'ir_obstacle': payload.get('ir_obstacle') if payload.get('ir_obstacle') in (0, 1) else None,
        'mq3_raw': _valid_adc(payload.get('mq3_raw')),
        'mq135_raw': _valid_adc(payload.get('mq135_raw')),
        'distance_cm': raw_us_dist,
        'ultrasonic_distance': raw_us_dist,
        'ultrasonic_status': str(us_status_in).upper().strip() if us_status_in is not None else None,
        'ultrasonic_obstacle': bool(us_obs_in in (True, 1, '1', 'true', 'TRUE', 'DETECTED', 'OBSTACLE')) if us_obs_in is not None else None,
        'speed_kmh': payload.get('speed_kmh', 0.0),
        'motor_state': payload.get('motor_status', payload.get('motor_state', 'STANDBY')),
        'motor_speed': payload.get('motorSpeed', payload.get('motor_speed')),
        'motor_reason': payload.get('alert_message', payload.get('motor_reason', 'Hardware Telemetry')),
        'buzzer': 1 if payload.get('buzzer') in (1, True) else 0,
        'vibration_raw': payload.get('vibrationRaw', payload.get('vibration_raw')),
        'alert': payload.get('alert_code', payload.get('alert', 'NORMAL')),
        'is_simulated': 0
    }

    if all(reading[k] is None for k in ('eye_raw', 'mq3_raw', 'mq135_raw', 'ir_obstacle', 'vibration_raw', 'distance_cm')) and reading['ultrasonic_status'] is None:
        return jsonify({"status": "error", "message": "No valid sensor telemetry fields supplied"}), 400

    # Save genuine hardware telemetry and route through unified packet processor + SSE broadcast
    database.save_telemetry_reading(reading)
    try:
        serial_service.hardware_service._handle_raw_packet(json.dumps(payload))
    except Exception:
        sse_broadcast_callback(reading)

    return jsonify({
        "status": "ok",
        "saved": True,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    }), 201

@app.route('/api/sensors/history', methods=['GET'])
@auth_service.require_auth
def get_sensor_history():
    """Returns recent genuine hardware sensor readings for trend charts."""
    limit = int(request.args.get('limit', 30))
    history = database.get_telemetry_history(limit=limit, include_simulated=False)

    return jsonify({
        "status": "ok",
        "count": len(history),
        "history": history
    })

@app.route('/api/sensors/diagnostics', methods=['GET'])
@auth_service.require_auth
def get_sensors_diagnostics():
    """Return authoritative per-sensor health, timeouts, pin map, and availability metrics."""
    diag = serial_service.hardware_service.get_sensor_diagnostics()
    return jsonify({
        "status": "ok",
        **diag
    })

# =====================================================================================
# 4. GPS & TELEMATICS TRACKING APIS
# =====================================================================================
@app.route('/api/gps/latest', methods=['GET'])
@auth_service.require_auth
def get_latest_gps_location():
    gps = database.get_latest_gps(include_simulated=False)
    if gps:
        return jsonify({
            "status": "ok",
            "available": True,
            "gps": gps
        })
    else:
        return jsonify({
            "status": "ok",
            "available": False,
            "gps": None,
            "message": "GPS fix not currently available from satellite module."
        })

@app.route('/api/gps/history', methods=['GET'])
@auth_service.require_auth
def get_gps_trajectory():
    limit = int(request.args.get('limit', 50))
    records = database.get_gps_history(limit=limit, include_simulated=False)
    return jsonify({
        "status": "ok",
        "count": len(records),
        "trajectory": records
    })

@app.route('/api/gps/update', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def update_gps_location():
    if request.method == 'OPTIONS':
        return ('', 204)

    payload = request.get_json(silent=True) or {}
    lat = payload.get('latitude') if payload.get('latitude') is not None else payload.get('lat')
    lon = payload.get('longitude') if payload.get('longitude') is not None else payload.get('lon')
    if lat is None or lon is None:
        return jsonify({"status": "error", "message": "latitude and longitude required"}), 400

    normalized_gps = {**payload, 'latitude': float(lat), 'longitude': float(lon)}
    database.save_gps_record(normalized_gps)
    return jsonify({"status": "ok", "saved": True}), 201

_geo_reverse_cache = {}

@app.route('/api/gps/reverse', methods=['GET'])
@auth_service.require_auth
def reverse_geocode_gps():
    """Resolve real street/road, locality/area, building & nearby landmarks via OSM Nominatim + Overpass."""
    import urllib.request
    import urllib.parse

    try:
        lat = float(request.args.get('lat'))
        lon = float(request.args.get('lon'))
    except (TypeError, ValueError):
        return jsonify({"status": "error", "message": "Valid lat and lon query params required"}), 400

    cache_key = (round(lat, 4), round(lon, 4))
    cached = _geo_reverse_cache.get(cache_key)
    if cached and (time.time() - cached['ts'] < 300):
        return jsonify({"status": "ok", "cached": True, **cached['data']})

    result = {
        "road": None,
        "area": None,
        "city": None,
        "postcode": None,
        "building": None,
        "fullAddress": None,
        "nearbyRoads": [],
        "nearbyPlaces": [],
        "error": None
    }

    def fetch_nominatim():
        try:
            url = f"https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat={lat}&lon={lon}&zoom=18&addressdetails=1"
            req = urllib.request.Request(url, headers={
                "User-Agent": "DriverSafeOS/2.4 (Automotive IoT Diagnostics)",
                "Accept": "application/json"
            })
            with urllib.request.urlopen(req, timeout=4.5) as resp:
                nom = json.loads(resp.read().decode('utf-8', errors='replace'))
            addr = nom.get('address') or {}
            result['road'] = addr.get('road') or addr.get('pedestrian') or addr.get('residential') or addr.get('highway') or addr.get('footway')
            result['area'] = addr.get('neighbourhood') or addr.get('suburb') or addr.get('quarter') or addr.get('village') or addr.get('town') or addr.get('city_district')
            result['city'] = addr.get('city') or addr.get('town') or addr.get('state_district') or addr.get('state')
            result['postcode'] = addr.get('postcode')
            b_parts = [x for x in [addr.get('house_number'), addr.get('building') or addr.get('amenity') or addr.get('shop') or addr.get('office') or nom.get('name')] if x]
            result['building'] = " • ".join(b_parts) if b_parts else None
            result['fullAddress'] = nom.get('display_name')
        except Exception as e:
            result['error'] = f"Nominatim lookup unavailable: {e}"

    def fetch_overpass():
        try:
            q = f'[out:json][timeout:4];(way(around:220,{lat},{lon})["highway"]["name"];way(around:160,{lat},{lon})["building"];node(around:220,{lat},{lon})["name"]["amenity"];);out body center 25;'
            req = urllib.request.Request(
                "https://overpass-api.de/api/interpreter",
                data=q.encode('utf-8'),
                headers={"User-Agent": "DriverSafeOS/2.4", "Content-Type": "text/plain"},
                method="POST"
            )
            with urllib.request.urlopen(req, timeout=4.5) as resp:
                ov = json.loads(resp.read().decode('utf-8', errors='replace'))
            road_set = []
            places = []
            for el in (ov.get('elements') or []):
                tags = el.get('tags') or {}
                if tags.get('highway') and tags.get('name') and tags['name'] not in road_set:
                    road_set.append(tags['name'])
                c_lat = (el.get('center') or {}).get('lat') or el.get('lat')
                c_lon = (el.get('center') or {}).get('lon') or el.get('lon')
                if tags.get('name') and (tags.get('building') or tags.get('amenity')) and c_lat and c_lon:
                    places.append({
                        "name": tags['name'],
                        "kind": tags.get('amenity') or ('Building' if tags.get('building') == 'yes' else tags.get('building')),
                        "lat": c_lat,
                        "lon": c_lon
                    })
            result['nearbyRoads'] = road_set[:6]
            result['nearbyPlaces'] = places[:8]
        except Exception:
            pass

    t1 = threading.Thread(target=fetch_nominatim)
    t2 = threading.Thread(target=fetch_overpass)
    t1.start()
    t2.start()
    t1.join(timeout=5.0)
    t2.join(timeout=5.0)

    if result['fullAddress'] or result['road'] or result['area']:
        _geo_reverse_cache[cache_key] = {"ts": time.time(), "data": result}

    return jsonify({"status": "ok", "cached": False, **result})

# =====================================================================================
# 5. SAFETY ALERTS & EVENT AUDIT TRAIL APIS
# =====================================================================================
@app.route('/api/alerts', methods=['GET', 'POST', 'OPTIONS'])
@auth_service.require_auth
def list_or_create_safety_alerts():
    user = g.current_user
    if request.method == 'OPTIONS':
        return ('', 204)

    if request.method == 'POST':
        payload = request.get_json(silent=True) or {}
        if not isinstance(payload, dict) or not (payload.get('event') or payload.get('title')):
            return jsonify({"status": "error", "message": "Alert event/title is required"}), 400
        sev = str(payload.get('severity') or payload.get('priority') or 'INFO').upper().strip()
        if sev not in ('CRITICAL', 'WARNING', 'WARN', 'INFO', 'RECOVERY'):
            return jsonify({"status": "error", "message": "Invalid alert severity/priority"}), 400
        alert_in = {
            "vehicle_id": payload.get("vehicle_id", 1),
            "severity": sev,
            "priority": payload.get("priority"),
            "sensor": str(payload.get("sensor") or "Safety Interlock")[:80],
            "pin": str(payload.get("pin") or "SYS")[:20],
            "event": str(payload.get("event") or payload.get("title"))[:160],
            "trigger_value": payload.get("trigger_value", payload.get("triggerValue", "Nominal")),
            "threshold": payload.get("threshold", "N/A"),
            "trigger_reason": str(payload.get("description") or payload.get("trigger_reason") or payload.get("message") or "Threshold condition met")[:300],
            "motor_state": str(payload.get("motor_state") or payload.get("motorState") or "STANDBY")[:30],
            "source": str(payload.get("source") or "HARDWARE")[:30],
            "active_key": payload.get("active_key") or payload.get("activeKey"),
            "sms_status": payload.get("sms_status") or payload.get("smsStatus") or "NOT_REQUIRED",
            "sms_event_id": payload.get("sms_event_id"),
            "operator_user_id": payload.get("operator_user_id") if user.get("role") == "ADMIN" else user["id"],
            "operator_id": payload.get("operator_id") if user.get("role") == "ADMIN" else (user.get("user_id") or user.get("username")),
            "operator_name": payload.get("operator_name") if user.get("role") == "ADMIN" else user.get("full_name"),
        }
        res = database.create_safety_alert_detailed(alert_in, dedup_active=bool(payload.get("dedup_active", True)))
        sse_broadcast_callback({"type": "ALERTS_UPDATE", "alert": res["alert"]})
        return jsonify({
            "status": "ok",
            "id": res["id"],
            "deduplicated": res["deduplicated"],
            "alert": res["alert"],
        }), (200 if res["deduplicated"] else 201)

    severity = request.args.get('severity', 'ALL')
    priority = request.args.get('priority', 'ALL')
    sensor = request.args.get('sensor', 'ALL')
    resolved = request.args.get('resolved', 'ALL')
    search = request.args.get('search', '')
    sort = request.args.get('sort', 'priority')
    limit = min(500, max(1, int(request.args.get('limit', 100))))

    if user.get('role') == 'ADMIN':
        op_id = request.args.get('operator_id') or None
        alerts = database.get_alerts(
            severity=severity, limit=limit, operator_id=op_id,
            priority=priority, sensor=sensor, resolved=resolved, search=search, sort=sort
        )
        summary = database.get_alert_priority_summary(operator_id=op_id)
    else:
        alerts = database.get_alerts(
            severity=severity, limit=limit, operator_user_id=user['id'],
            priority=priority, sensor=sensor, resolved=resolved, search=search, sort=sort
        )
        summary = database.get_alert_priority_summary(operator_user_id=user['id'])

    # Exclude backend initialization entries unless explicitly requested
    if request.args.get('include_system', 'false').lower() != 'true':
        alerts = [a for a in alerts if a.get('source') != 'BACKEND']
    return jsonify({
        "status": "ok",
        "count": len(alerts),
        "summary": summary,
        "alerts": alerts
    })


@app.route('/api/alerts/<int:alert_id>/ack', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def ack_safety_alert(alert_id):
    if request.method == 'OPTIONS':
        return ('', 204)

    user = g.current_user
    actor_uid = user.get('user_id') or user.get('username')
    op_scope = None if user.get('role') == 'ADMIN' else user['id']
    status, updated = database.update_alert_ack_status(alert_id, actor_id=actor_uid, operator_user_id=op_scope)
    if status == 'NOT_FOUND':
        return jsonify({"status": "error", "message": "Alert not found"}), 404
    if status == 'FORBIDDEN':
        return jsonify({"status": "error", "message": "Access denied for this alert"}), 403
    sse_broadcast_callback({"type": "ALERTS_UPDATE", "alert": updated})
    return jsonify({"status": "ok", "acknowledged": True, "alert": updated})


@app.route('/api/alerts/<int:alert_id>/resolve', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def resolve_safety_alert(alert_id):
    if request.method == 'OPTIONS':
        return ('', 204)

    user = g.current_user
    actor_uid = user.get('user_id') or user.get('username')
    op_scope = None if user.get('role') == 'ADMIN' else user['id']
    status, updated = database.resolve_alert_scoped(alert_id, resolved_by=actor_uid, operator_user_id=op_scope)
    if status == 'NOT_FOUND':
        return jsonify({"status": "error", "message": "Alert not found"}), 404
    if status == 'FORBIDDEN':
        return jsonify({"status": "error", "message": "Access denied: unauthorized to resolve this alert"}), 403
    sse_broadcast_callback({"type": "ALERTS_UPDATE", "alert": updated})
    return jsonify({"status": "ok", "resolved": True, "alert": updated})


@app.route('/api/alerts/ack-all', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def ack_all_safety_alerts():
    if request.method == 'OPTIONS':
        return ('', 204)
    user = g.current_user
    actor_uid = user.get('user_id') or user.get('username')
    op_scope = None if user.get('role') == 'ADMIN' else user['id']
    updated_count = database.acknowledge_all_alerts(actor_id=actor_uid, operator_user_id=op_scope)
    sse_broadcast_callback({"type": "ALERTS_UPDATE", "bulk": True})
    return jsonify({"status": "ok", "acknowledged_count": updated_count})


@app.route('/api/alerts/clear-resolved', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def clear_resolved_safety_alerts():
    if request.method == 'OPTIONS':
        return ('', 204)
    deleted_count = database.clear_resolved_alerts()
    sse_broadcast_callback({"type": "ALERTS_UPDATE", "cleared_resolved": True})
    return jsonify({"status": "ok", "cleared_resolved": deleted_count})


# =====================================================================================
# 6b. SMART SAFETY RECOMMENDATIONS API (PERSISTENT HISTORY + AUTO-RESOLUTION)
# =====================================================================================
@app.route('/api/recommendations', methods=['GET'])
@auth_service.require_auth
def list_smart_recommendations():
    user = g.current_user
    status = request.args.get('status', 'ALL')
    severity = request.args.get('severity', 'ALL')
    sensor = request.args.get('sensor', 'ALL')
    limit = min(500, max(1, int(request.args.get('limit', 100))))
    op_scope = None if user.get('role') == 'ADMIN' else user['id']
    recs = database.get_smart_recommendations(
        status=status,
        severity=severity,
        sensor=sensor,
        limit=limit,
        operator_user_id=op_scope
    )
    active_recs = [r for r in recs if r.get('status') == 'ACTIVE']
    return jsonify({
        "status": "ok",
        "count": len(recs),
        "active_count": len(active_recs),
        "recommendations": recs
    })


@app.route('/api/recommendations/sync', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def sync_smart_recommendations_api():
    if request.method == 'OPTIONS':
        return ('', 204)
    payload = request.get_json(silent=True) or {}
    if payload.get('is_simulated'):
        return jsonify({"status": "error", "message": "Simulated recommendation sync is disabled in hardware-only mode"}), 400
    active_recs = payload.get('active', [])
    resolved_keys = payload.get('resolved_keys', [])
    res = database.sync_smart_recommendations(active_recs=active_recs, resolved_keys=resolved_keys, user_ctx=g.current_user)
    if res.get("changed"):
        sse_broadcast_callback({"type": "RECOMMENDATIONS_UPDATE", "synced": True})
    return jsonify({
        "status": "ok",
        "changed": bool(res.get("changed"))
    })


@app.route('/api/recommendations/<int:rec_id>/resolve', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def resolve_smart_recommendation_api(rec_id):
    if request.method == 'OPTIONS':
        return ('', 204)
    user = g.current_user
    op_scope = None if user.get('role') == 'ADMIN' else user['id']
    status, updated = database.resolve_smart_recommendation_by_id(rec_id, operator_user_id=op_scope)
    if status == 'NOT_FOUND':
        return jsonify({"status": "error", "message": "Recommendation not found"}), 404
    if status == 'FORBIDDEN':
        return jsonify({"status": "error", "message": "Access denied for this recommendation"}), 403
    sse_broadcast_callback({"type": "RECOMMENDATIONS_UPDATE", "recommendation": updated})
    return jsonify({"status": "ok", "resolved": True, "recommendation": updated})


@app.route('/api/recommendations/clear-resolved', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def clear_resolved_smart_recommendations_api():
    if request.method == 'OPTIONS':
        return ('', 204)
    deleted = database.clear_resolved_smart_recommendations()
    sse_broadcast_callback({"type": "RECOMMENDATIONS_UPDATE", "cleared_resolved": True})
    return jsonify({"status": "ok", "cleared_resolved": deleted})


@app.route('/api/esp32/wifi', methods=['GET', 'POST', 'OPTIONS'])
@auth_service.require_auth
def esp32_wifi_diagnostics():
    """Return ESP32 Wi-Fi network readiness & diagnostics while USB Serial remains primary."""
    if request.method == 'OPTIONS':
        return ('', 204)
    if request.method == 'POST':
        if g.current_user.get('role') != 'ADMIN':
            return jsonify({"status": "error", "message": "Administrator access required"}), 403
        data = request.get_json(silent=True) or {}
        if 'wifi_enabled' in data:
            database.set_config('esp32_wifi_enabled', 'true' if data['wifi_enabled'] else 'false')
        if 'wifi_ssid' in data:
            database.set_config('esp32_wifi_ssid', str(data['wifi_ssid'] or '').strip()[:64])
        database.set_config('esp32_wifi_mode', 'USB_PRIMARY')

    cfg = database.get_all_config()
    hw_status = serial_service.hardware_service.get_status()
    return jsonify({
        "status": "ok",
        "controller_type": hw_status.get("controller_type", "ESP32_DEVKIT_V1"),
        "transport_primary": "USB_SERIAL",
        "usb_serial": {
            "connected": bool(hw_status.get("connected")),
            "port": hw_status.get("port"),
            "baud_rate": hw_status.get("baud_rate", 115200),
            "data_state": hw_status.get("data_state"),
        },
        "wifi": {
            "configured_enabled": cfg.get("esp32_wifi_enabled", "false") == "true",
            "configured_ssid": cfg.get("esp32_wifi_ssid", ""),
            "mode": cfg.get("esp32_wifi_mode", "USB_PRIMARY"),
            "live": hw_status.get("wifi") or {"connected": False, "ssid": None, "ip": None, "rssi": None},
            "future_remote_ready": True,
        },
    })


@app.route('/api/motor/enable', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def explicit_safe_motor_enable():
    """Explicit safe motor-enable gate; blocks enabling if any critical safety hazard is active."""
    if request.method == 'OPTIONS':
        return ('', 204)
    data = request.get_json(silent=True) or {}
    want_enable = bool(data.get('enabled', False))
    hs = serial_service.hardware_service

    if want_enable:
        latest = hs.last_reading or {}
        alert_up = str(latest.get('alert') or '').upper()
        us_stat = str(latest.get('ultrasonic_status') or '').upper()
        if (
            alert_up in ('ACCIDENT', 'OBSTACLE', 'EYE_CLOSED')
            or latest.get('accident_detected') is True
            or latest.get('ir_obstacle') == 1
            or us_stat == 'CRITICAL'
        ):
            return jsonify({
                "status": "blocked",
                "enabled": False,
                "message": "Cannot enable drive motor while a critical safety hazard is active."
            }), 409

    ok, msg = hs.send_command({"cmd": "enable_motor", "enabled": want_enable})
    if not ok:
        return jsonify({"status": "error", "enabled": False, "message": msg}), 400
    return jsonify({"status": "ok", "enabled": want_enable, "message": msg})


@app.route('/api/motor/command', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def send_esp32_motor_command():
    """Send structured ESP32 command (STOP, FORWARD, MODE_AUTO, MODE_MANUAL, SET_THRESHOLDS) over backend serial."""
    if request.method == 'OPTIONS':
        return ('', 204)
    data = request.get_json(silent=True) or {}
    cmd = str(data.get('command') or '').upper().strip()
    if cmd not in ('STOP', 'FORWARD', 'MODE_AUTO', 'MODE_MANUAL', 'SET_THRESHOLDS'):
        return jsonify({"status": "error", "message": "Unsupported ESP32 command"}), 400
    if cmd == 'SET_THRESHOLDS' and g.current_user.get('role') != 'ADMIN':
        return jsonify({"status": "error", "message": "Only administrators may update hardware thresholds"}), 403
    ok, msg = serial_service.hardware_service.send_command(data)
    if not ok:
        return jsonify({"status": "error", "message": msg}), 400
    return jsonify({"status": "ok", "command": cmd, "message": msg})


@app.route('/api/alerts/clear', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def clear_safety_alerts():
    if request.method == 'OPTIONS':
        return ('', 204)

    database.clear_alerts()
    sse_broadcast_callback({"type": "ALERTS_UPDATE", "cleared": True})
    return jsonify({"status": "ok", "cleared": True})


@app.route('/api/alerts/export.csv', methods=['GET'])
@auth_service.require_auth
def export_alerts_csv():
    user = g.current_user
    if user.get('role') == 'ADMIN':
        op_id = request.args.get('operator_id') or None
        alerts = database.get_alerts(limit=500, operator_id=op_id)
    else:
        alerts = database.get_alerts(limit=500, operator_user_id=user['id'])
    csv_rows = ["AlertID,Timestamp,Priority,Severity,Sensor,Event,TriggerValue,Reason,MotorState,OperatorID,SessionCode,Acknowledged,Resolved,SmsStatus"]
    for a in alerts:
        csv_rows.append(
            f"{a.get('alert_uid') or ''},{a['timestamp']},{a.get('priority') or 'INFO'},{a['severity']},{a['sensor']},{a['event']},{a['trigger_value']},{a['trigger_reason']},{a['motor_state']},{a.get('operator_id') or ''},{a.get('session_code') or ''},{a['acknowledged']},{a.get('resolved', 0)},{a.get('sms_status', 'NOT_REQUIRED')}"
        )
    csv_content = "\n".join(csv_rows)
    return Response(
        csv_content,
        mimetype="text/csv",
        headers={"Content-Disposition": "attachment;filename=driversafe_safety_logs.csv"}
    )

# =====================================================================================
# 6. STATISTICAL ANALYTICS APIS
# =====================================================================================
@app.route('/api/analytics/summary', methods=['GET'])
@auth_service.require_auth
def get_analytics():
    period = request.args.get('period', 'day')
    summary = database.get_analytics_summary(period=period, include_simulated=False)
    serial_status = serial_service.hardware_service.get_status()
    return jsonify({
        "status": "ok",
        "hardware_connected": serial_status["connected"],
        "analytics": summary,
        **summary
    })

# =====================================================================================
# 7. SYSTEM CONFIGURATION & CALIBRATION APIS
# =====================================================================================
@app.route('/api/config', methods=['GET'])
@auth_service.require_auth
def get_configuration():
    config = database.get_all_config()
    diag_cfg = database.get_diagnostics_config()
    thresholds = {
        "eye_blink": int(config.get("threshold_eye", 300)),
        "eye_trigger_less": str(config.get("eye_trigger_less", "true")).lower() == "true",
        "eye_closure_ms": int(config.get("eye_closure_ms", 2500)),
        "mq3_alcohol": int(config.get("threshold_mq3", 400)),
        "mq135_gas": int(config.get("threshold_mq135", 400)),
        "ir_active_low": str(config.get("ir_active_low", "true")).lower() == "true",
        "ultrasonic_warn_cm": int(config.get("us_warn_cm", 60)),
        "ultrasonic_danger_cm": int(config.get("us_danger_cm", 30))
    }
    return jsonify({
        "status": "ok",
        "config": config,
        "thresholds": thresholds,
        "diagnostics_config": diag_cfg
    })

@app.route('/api/config', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def update_configuration():
    if request.method == 'OPTIONS':
        return ('', 204)

    payload = request.get_json(silent=True)
    if not payload or not isinstance(payload, dict):
        return jsonify({"status": "error", "message": "Configuration dictionary required"}), 400

    clean_payload = dict(payload)
    # Normalize and validate configurable diagnostics timeout & optional module settings
    if 'sensor_stale_timeout_ms' in payload or 'staleTimeoutMs' in payload:
        raw_stale = payload.get('sensor_stale_timeout_ms', payload.get('staleTimeoutMs'))
        try:
            stale_ms = int(float(raw_stale))
        except (TypeError, ValueError):
            return jsonify({"status": "error", "message": "Invalid stale timeout value"}), 400
        if stale_ms < 1000 or stale_ms > 60000:
            return jsonify({"status": "error", "message": "Stale timeout must be between 1000 ms and 60000 ms"}), 400
        clean_payload['sensor_stale_timeout_ms'] = str(stale_ms)

    if 'sensor_offline_timeout_ms' in payload or 'offlineTimeoutMs' in payload:
        raw_off = payload.get('sensor_offline_timeout_ms', payload.get('offlineTimeoutMs'))
        try:
            off_ms = int(float(raw_off))
        except (TypeError, ValueError):
            return jsonify({"status": "error", "message": "Invalid offline timeout value"}), 400
        cur_stale = int(clean_payload.get('sensor_stale_timeout_ms', database.get_diagnostics_config()['stale_timeout_ms']))
        if off_ms < cur_stale + 500 or off_ms > 120000:
            return jsonify({"status": "error", "message": "Offline timeout must exceed stale timeout and be <= 120000 ms"}), 400
        clean_payload['sensor_offline_timeout_ms'] = str(off_ms)

    if 'ultrasonic_configured' in payload or 'ultrasonicConfigured' in payload:
        raw_us = payload.get('ultrasonic_configured', payload.get('ultrasonicConfigured'))
        us_bool = raw_us if isinstance(raw_us, bool) else str(raw_us).strip().lower() in ('1', 'true', 'yes', 'on')
        clean_payload['ultrasonic_configured'] = 'true' if us_bool else 'false'

    database.update_config_dict(clean_payload)
    serial_service.hardware_service.reload_diagnostics_config()

    # If Arduino is connected and safety calibration thresholds were modified, sync EEPROM thresholds
    threshold_keys = {'threshold_eye', 'eyeBlink', 'threshold_mq3', 'mq3Alcohol', 'threshold_mq135', 'mq135Gas', 'eye_closure_ms', 'eyeClosureMs', 'us_warn_cm', 'ultrasonicWarnCm', 'us_danger_cm', 'ultrasonicDangerCm'}
    if serial_service.hardware_service.is_connected and any(k in payload for k in threshold_keys):
        serial_service.hardware_service.send_command({
            "cmd": "set_thresholds",
            "eye": int(payload.get("threshold_eye", payload.get("eyeBlink", 300))),
            "eye_closure_ms": int(payload.get("eye_closure_ms", payload.get("eyeClosureMs", 2500))),
            "mq3": int(payload.get("threshold_mq3", payload.get("mq3Alcohol", 400))),
            "mq135": int(payload.get("threshold_mq135", payload.get("mq135Gas", 400))),
            "us_warn": int(payload.get("us_warn_cm", payload.get("ultrasonicWarnCm", 60))),
            "us_danger": int(payload.get("us_danger_cm", payload.get("ultrasonicDangerCm", 30)))
        })

    updated_diag = serial_service.hardware_service.get_sensor_diagnostics()
    sse_broadcast_callback({"type": "SENSOR_HEALTH_UPDATE", "diagnostics": updated_diag})
    return jsonify({
        "status": "ok",
        "updated": True,
        "diagnostics_config": database.get_diagnostics_config(),
        "sensor_diagnostics": updated_diag
    })

# =====================================================================================
# 8. HARDWARE COMMAND DISPATCH API
# =====================================================================================
@app.route('/api/command', methods=['POST', 'OPTIONS'])
@auth_service.require_auth
def dispatch_hardware_command():
    if request.method == 'OPTIONS':
        return ('', 204)

    payload = request.get_json(silent=True)
    if not payload:
        return jsonify({"status": "error", "message": "Command payload required"}), 400

    cmd_name = str(payload.get('cmd') or '').lower()
    if cmd_name in ('set_thresholds', 'reset_defaults') and str(g.current_user.get('role')).upper() != 'ADMIN':
        return jsonify({"status": "error", "message": "Administrator privileges required to alter system calibration."}), 403

    success, msg = serial_service.hardware_service.send_command(payload)
    return jsonify({"status": "ok" if success else "error", "sent": success, "message": msg})

# =====================================================================================
# 8.2. DUAL-CHANNEL EMERGENCY SMS APIS (SIM800L GSM + MSG91 CLOUD GATEWAY)
# =====================================================================================
@app.route('/api/sms/status', methods=['GET'])
@auth_service.require_auth
def get_dual_sms_status():
    """Return full SIM800L status, MSG91 configuration/response state, dual failover state, and settings."""
    status_data = sms_service.alert_manager.get_full_status()
    if str(g.current_user.get('role')).upper() != 'ADMIN':
        status_data = {
            "sim800l": status_data.get("sim800l"),
            "cloud": status_data.get("cloud"),
            "dual_alert": status_data.get("dual_alert")
        }
    return jsonify({
        "status": "ok",
        **status_data
    })

@app.route('/api/sms/check-modem', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def probe_sim800l_modem():
    """Trigger real AT/CPIN?/CSQ/CREG? hardware check over Arduino UNO USB serial."""
    if request.method == 'OPTIONS':
        return ('', 204)
    ready, sim_status = sms_service.alert_manager.sim800l.probe_modem(timeout=6.0)
    return jsonify({
        "status": "ok",
        "ready": ready,
        "sim800l": sim_status,
        **sms_service.alert_manager.get_full_status()
    })

@app.route('/api/sms/contacts', methods=['GET', 'POST', 'OPTIONS'])
@auth_service.require_admin
def manage_emergency_contacts():
    """Get or update authorized emergency contacts and dual SMS routing settings."""
    if request.method == 'OPTIONS':
        return ('', 204)
    if request.method == 'GET':
        return jsonify({
            "status": "ok",
            "settings": sms_service.alert_manager.get_settings(),
            "contacts": database.get_emergency_contacts()
        })

    payload = request.get_json(silent=True) or {}
    ok, msg = sms_service.alert_manager.save_settings(payload)
    return jsonify({
        "status": "ok" if ok else "error",
        "saved": ok,
        "message": msg,
        "settings": sms_service.alert_manager.get_settings(),
        "contacts": database.get_emergency_contacts()
    }), 200 if ok else 400

@app.route('/api/sms/test', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def trigger_test_sms():
    """Execute independent genuine SMS test (SIM800L, MSG91, or DUAL). Never fabricates success."""
    if request.method == 'OPTIONS':
        return ('', 204)
    payload = request.get_json(silent=True) or {}
    channel = str(payload.get('channel', 'DUAL')).upper()
    if channel not in ('SIM800L', 'MSG91', 'DUAL'):
        return jsonify({"status": "error", "message": "Invalid channel. Use SIM800L, MSG91, or DUAL"}), 400
    recipient = payload.get('recipient')
    res = sms_service.alert_manager.run_test_sms(channel, recipient_override=recipient)
    return jsonify({
        "status": "ok" if res.get("ok") else "error",
        "result": res,
        **sms_service.alert_manager.get_full_status()
    })

@app.route('/api/sms/events', methods=['GET'])
@auth_service.require_admin
def get_sms_events():
    """Return recent emergency SMS events, transmission attempts, failure reasons, and delivery reports."""
    limit = int(request.args.get('limit', 40))
    events = database.get_sms_events_with_details(limit=limit)
    return jsonify({
        "status": "ok",
        "count": len(events),
        "events": events
    })

@app.route('/api/sms/webhook/msg91', methods=['POST', 'OPTIONS'])
def msg91_delivery_webhook():
    """Receive real-time Delivery Reports (DLR) from MSG91 webhooks."""
    if request.method == 'OPTIONS':
        return ('', 204)
    expected_secret = os.environ.get('SMS_WEBHOOK_SECRET', '').strip()
    if expected_secret:
        provided = request.headers.get('X-Webhook-Secret') or request.args.get('secret') or ''
        if provided != expected_secret:
            return jsonify({"status": "error", "message": "Invalid webhook secret"}), 403

    payload = request.get_json(silent=True)
    if payload is None:
        return jsonify({"status": "error", "message": "Invalid JSON webhook payload"}), 400

    matched = sms_service.alert_manager.msg91.process_webhook_dlr(payload)
    sse_broadcast_callback({"type": "SMS_UPDATE", "source": "MSG91_DLR", "matched": matched})
    return jsonify({"status": "ok", "matched_attempts": matched})

# =====================================================================================
# 8.5. MONGODB ATLAS CLOUD TELEMATICS APIS
# =====================================================================================
@app.route('/api/mongo/status', methods=['GET'])
@auth_service.require_admin
def get_mongo_status():
    """Returns live connection health and document counts from MongoDB Atlas Cluster0."""
    health = mongo_service.ping()
    return jsonify({
        "status": "ok",
        "mongo": health
    })

@app.route('/api/mongo/sync', methods=['POST', 'OPTIONS'])
@auth_service.require_admin
def trigger_mongo_sync():
    """Forces an immediate ping/heartbeat and returns cluster synchronization state."""
    if request.method == 'OPTIONS':
        return ('', 204)
    health = mongo_service.ping()
    return jsonify({
        "status": "ok",
        "synced": health.get("connected", False),
        "mongo": health,
        "timestamp": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    })

@app.route('/api/mongo/alerts', methods=['GET'])
@auth_service.require_admin
def get_mongo_alerts():
    """Queries safety alerts persisted in MongoDB Atlas."""
    limit = int(request.args.get('limit', 50))
    severity = request.args.get('severity', None)
    alerts = mongo_service.get_alerts(limit=limit, severity=severity)
    return jsonify({
        "status": "ok",
        "count": len(alerts),
        "source": "MongoDB Atlas (driversafe_os.safety_alerts)",
        "alerts": alerts
    })

@app.route('/api/mongo/readings', methods=['GET'])
@auth_service.require_admin
def get_mongo_readings():
    """Queries sensor telematics persisted in MongoDB Atlas."""
    limit = int(request.args.get('limit', 30))
    readings = mongo_service.get_latest_readings(limit=limit)
    return jsonify({
        "status": "ok",
        "count": len(readings),
        "source": "MongoDB Atlas (driversafe_os.sensor_readings)",
        "readings": readings
    })

# =====================================================================================
# 9. REAL-TIME SERVER-SENT EVENTS (SSE) STREAM
# =====================================================================================
@app.route('/api/stream')
@auth_service.require_auth
def sse_stream():
    """
    Server-Sent Events endpoint pushing real-time sensor updates to frontend.
    Enables instant dashboard updates without polling or manual refreshes.
    """
    def event_stream():
        q = Queue(maxsize=50)
        with sse_lock:
            sse_subscribers.append(q)

        try:
            # Send initial connection handshake event
            yield f"data: {json.dumps({'type': 'HANDSHAKE', 'status': 'CONNECTED', 'time': datetime.now().isoformat()})}\n\n"
            while True:
                try:
                    packet = q.get(timeout=15.0)
                    if isinstance(packet, dict) and packet.get('type') == 'SMS_UPDATE':
                        yield f"data: {json.dumps({'type': 'SMS_UPDATE', 'data': packet})}\n\n"
                    elif isinstance(packet, dict) and packet.get('type') == 'SESSION_UPDATE':
                        yield f"data: {json.dumps({'type': 'SESSION_UPDATE', 'data': packet.get('session')})}\n\n"
                    elif isinstance(packet, dict) and packet.get('type') in ('ALERTS_UPDATE', 'OPERATORS_UPDATE', 'SENSOR_HEALTH_UPDATE', 'RECOMMENDATIONS_UPDATE'):
                        yield f"data: {json.dumps(packet)}\n\n"
                    else:
                        yield f"data: {json.dumps({'type': 'TELEMETRY', 'data': packet})}\n\n"
                except Empty:
                    # Heartbeat keep-alive frame every 15s
                    yield f": keep-alive\n\n"
        except GeneratorExit:
            with sse_lock:
                if q in sse_subscribers:
                    sse_subscribers.remove(q)

    return Response(event_stream(), mimetype="text/event-stream")


# =====================================================================================
# SERVER INITIALIZATION & LIFECYCLE
# =====================================================================================
def check_port_in_use(port, host="127.0.0.1"):
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.settimeout(0.5)
        return s.connect_ex((host, port)) == 0

def launch_browser_after_delay(url, delay=0.8):
    def _open():
        time.sleep(delay)
        print(f"[*] Opening dashboard in default browser: {url}")
        try:
            webbrowser.open(url)
        except Exception as e:
            print(f"[!] Browser auto-open failed: {e}. Please open {url} manually.")
    thread = threading.Thread(target=_open, daemon=True)
    thread.start()

def main():
    os.chdir(DIRECTORY)
    requested_port = PORT
    restart_requested = any(arg in sys.argv for arg in ['--restart', '-r', '--force'])

    # Start the hardware serial background service & SMS retry worker
    serial_service.hardware_service.start()
    sms_service.alert_manager.start_retry_worker()

    url = f"http://localhost:{requested_port}/index.html"
    print("=" * 76)
    print("  DRIVERSSAFE OS — PRODUCTION BACKEND & TELEMATICS SERVER")
    print("  Team Exhaust: Ritik Gupta (Captain) | Pratham Jothe (Member)")
    print("=" * 76)
    print(f"[*] Local Web Dashboard:          {url}")
    print(f"[*] SQLite Database Engine:       {database.DB_FILE}")
    print("[*] Web Serial & Geolocation:     PERMISSIONS-POLICY ACTIVE")
    print(f"[*] REST API Health Status:       http://localhost:{requested_port}/api/status")
    print(f"[*] Live Telemetry Endpoint:      http://localhost:{requested_port}/api/telemetry/live")
    print(f"[*] Real-Time SSE Stream:         http://localhost:{requested_port}/api/stream")
    print("=" * 76)

    # Launch browser if not running in headless/daemon mode
    if not any(arg in sys.argv for arg in ['--no-browser', '--daemon', '-d']):
        launch_browser_after_delay(url)

    app.run(host="0.0.0.0", port=requested_port, debug=False, threaded=True)

if __name__ == "__main__":
    main()
