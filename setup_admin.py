#!/usr/bin/env python3
"""
DriverSafe OS - Initial Administrator Provisioning Utility
Creates an initial ADMIN account securely via interactive prompt or CLI arguments
when no hardcoded credentials exist in source code.
"""

import argparse
import getpass
import sys

import auth_service
import database


def main():
    parser = argparse.ArgumentParser(description="Create initial DriverSafe OS Administrator account")
    parser.add_argument("--user-id", help="Unique Admin User ID (3-32 alphanumeric/-/_ chars)")
    parser.add_argument("--name", help="Administrator full name", default="System Administrator")
    parser.add_argument("--mobile", help="Mobile number", default="")
    parser.add_argument("--password", help="Admin password (omit to prompt securely)")
    args = parser.parse_args()

    database.init_db()

    if database.count_admins() > 0:
        print("[!] An Administrator account already exists in DriverSafe OS.")
        sys.exit(1)

    user_id = args.user_id or input("Admin User ID: ").strip()
    uid, err = auth_service.validate_user_id(user_id)
    if err:
        print(f"[!] {err}")
        sys.exit(1)

    full_name = (args.name or input("Full Name: ").strip() or "System Administrator").strip()
    pw = args.password
    if not pw:
        pw = getpass.getpass("Admin Password (min 6 chars): ")
        confirm = getpass.getpass("Confirm Password: ")
        if pw != confirm:
            print("[!] Passwords do not match.")
            sys.exit(1)

    pw_err = auth_service.validate_password(pw, "Password")
    if pw_err:
        print(f"[!] {pw_err}")
        sys.exit(1)

    if database.get_user_by_username(uid):
        print(f"[!] User ID '{uid}' already exists.")
        sys.exit(1)

    user = database.create_user(
        username=uid,
        password_hash=auth_service.hash_password(pw),
        role="ADMIN",
        full_name=full_name,
        mobile_number=args.mobile,
        status="ACTIVE",
    )
    print(f"[+] Initial Administrator created cleanly: {user['username']} ({user['full_name']})")


if __name__ == "__main__":
    main()
