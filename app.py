
"""Orbit API: jobs, registration, authentication, applications and password reset."""

from pathlib import Path
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from urllib.parse import quote
import hashlib
import hmac
import os
import re
import secrets
import smtplib
import sqlite3
import json
import logging

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
from pydantic import BaseModel, Field

from jobfeed.feed import load, search

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

DATA_FILE = BASE_DIR / "data" / "jobs.json"
DB_FILE = BASE_DIR / "launchpad.db"

DATABASE_URL = os.getenv("DATABASE_URL", "").strip()
USE_POSTGRES = bool(DATABASE_URL)

if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)

SECRET_KEY = os.getenv(
    "LAUNCHPAD_SECRET_KEY",
    "development-only-change-this-secret-before-deployment"
)
ALGORITHM = "HS256"
TOKEN_EXPIRE_DAYS = 7

ORBIT_EMAIL = os.getenv("ORBIT_EMAIL", "").strip()
ORBIT_EMAIL_PASSWORD = os.getenv("ORBIT_EMAIL_PASSWORD", "").replace(" ", "")
ORBIT_FRONTEND_URL = os.getenv(
    "ORBIT_FRONTEND_URL", "http://localhost:5173"
).rstrip("/")

app = FastAPI(
    title="Orbit Jobs API",
    description="Job feed with user authentication, application tracking and password reset.",
    version="3.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer(auto_error=False)
logger = logging.getLogger("orbit")


# --------------------------------------------------
# Database connection
# --------------------------------------------------

def get_db():
    if USE_POSTGRES:
        import psycopg
        from psycopg.rows import dict_row

        return psycopg.connect(DATABASE_URL, row_factory=dict_row)

    connection = sqlite3.connect(DB_FILE)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA foreign_keys = ON")
    return connection


def db_execute(connection, query, params=()):
    if USE_POSTGRES:
        query = query.replace("?", "%s")
    return connection.execute(query, params)


def init_database():
    connection = get_db()

    try:
        if USE_POSTGRES:
            statements = [
                """
                CREATE TABLE IF NOT EXISTS users (
                    id BIGSERIAL PRIMARY KEY,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
                """,
                """
                CREATE TABLE IF NOT EXISTS applications (
                    id BIGSERIAL PRIMARY KEY,
                    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    job_id TEXT NOT NULL,
                    job_data TEXT NOT NULL,
                    applied_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(user_id, job_id)
                )
                """,
                """
                CREATE TABLE IF NOT EXISTS password_reset_tokens (
                    id BIGSERIAL PRIMARY KEY,
                    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
                    token_hash TEXT NOT NULL UNIQUE,
                    expires_at TEXT NOT NULL,
                    used INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
                """
            ]
        else:
            statements = [
                """
                CREATE TABLE IF NOT EXISTS users (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    email TEXT NOT NULL UNIQUE,
                    password_hash TEXT NOT NULL,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP
                )
                """,
                """
                CREATE TABLE IF NOT EXISTS applications (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    job_id TEXT NOT NULL,
                    job_data TEXT NOT NULL,
                    applied_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    UNIQUE(user_id, job_id),
                    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                )
                """,
                """
                CREATE TABLE IF NOT EXISTS password_reset_tokens (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER NOT NULL,
                    token_hash TEXT NOT NULL UNIQUE,
                    expires_at TEXT NOT NULL,
                    used INTEGER NOT NULL DEFAULT 0,
                    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
                )
                """
            ]

        for statement in statements:
            connection.execute(statement)

        connection.commit()
    finally:
        connection.close()


@app.on_event("startup")
def startup():
    init_database()


# --------------------------------------------------
# Password security
# --------------------------------------------------

def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), salt, 310000
    )
    return salt.hex() + "$" + digest.hex()


def verify_password(password: str, stored_hash: str) -> bool:
    try:
        salt_hex, digest_hex = stored_hash.split("$")
        salt = bytes.fromhex(salt_hex)
        expected = hashlib.pbkdf2_hmac(
            "sha256", password.encode("utf-8"), salt, 310000
        )
        return hmac.compare_digest(expected.hex(), digest_hex)
    except (ValueError, TypeError):
        return False


# --------------------------------------------------
# JWT authentication
# --------------------------------------------------

def create_access_token(user_id: int):
    expires = datetime.now(timezone.utc) + timedelta(days=TOKEN_EXPIRE_DAYS)
    payload = {"sub": str(user_id), "exp": expires}
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    if credentials is None:
        raise HTTPException(status_code=401, detail="Please log in to continue.")

    try:
        payload = jwt.decode(
            credentials.credentials, SECRET_KEY, algorithms=[ALGORITHM]
        )
        user_id = int(payload.get("sub"))
    except (JWTError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Your session is invalid or expired. Please log in again."
        )

    connection = get_db()
    try:
        user = db_execute(
            connection,
            "SELECT id, name, email FROM users WHERE id = ?",
            (user_id,)
        ).fetchone()
    finally:
        connection.close()

    if user is None:
        raise HTTPException(status_code=401, detail="Account not found.")

    return dict(user)


# --------------------------------------------------
# Request models
# --------------------------------------------------

class RegisterRequest(BaseModel):
    name: str = Field(min_length=2, max_length=80)
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: str = Field(max_length=254)
    password: str = Field(min_length=8, max_length=128)


class ApplicationRequest(BaseModel):
    job_id: str = Field(min_length=1, max_length=100)


class ForgotPasswordRequest(BaseModel):
    email: str = Field(max_length=254)


class ResetPasswordRequest(BaseModel):
    token: str = Field(min_length=20, max_length=300)
    new_password: str = Field(min_length=8, max_length=128)


# --------------------------------------------------
# Email helper
# --------------------------------------------------

def send_password_reset_email(destination_email: str, reset_link: str):
    if not ORBIT_EMAIL or not ORBIT_EMAIL_PASSWORD:
        raise RuntimeError(
            "ORBIT_EMAIL and ORBIT_EMAIL_PASSWORD are missing from environment settings."
        )

    message = EmailMessage()
    message["Subject"] = "Reset your Orbit password"
    message["From"] = ORBIT_EMAIL
    message["To"] = destination_email
    message.set_content(
        "We received a request to reset your Orbit password.\n\n"
        f"Use this link within 30 minutes:\n{reset_link}\n\n"
        "If you did not request this, you can ignore this email.\n"
        "For your security, do not share this link with anyone."
    )

    with smtplib.SMTP_SSL("smtp.gmail.com", 465, timeout=20) as smtp:
        smtp.login(ORBIT_EMAIL, ORBIT_EMAIL_PASSWORD)
        smtp.send_message(message)


# --------------------------------------------------
# System and job feed
# --------------------------------------------------

@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}


@app.get("/jobs", tags=["jobs"])
def get_jobs(city: str | None = None, q: str | None = None,
             fresher_only: bool = True):
    jobs = load(DATA_FILE)
    results = search(
        jobs, city=city, role_contains=q, fresher_only=fresher_only
    )
    return {"count": len(results), "jobs": results}


# --------------------------------------------------
# Registration and login
# --------------------------------------------------

@app.post("/auth/register", tags=["authentication"])
def register(data: RegisterRequest):
    name = data.name.strip()
    email = data.email.strip().lower()

    if not name:
        raise HTTPException(status_code=400, detail="Please enter your name.")

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    password_hash = hash_password(data.password)
    connection = get_db()

    try:
        if USE_POSTGRES:
            cursor = db_execute(
                connection,
                """
                INSERT INTO users (name, email, password_hash)
                VALUES (?, ?, ?) RETURNING id
                """,
                (name, email, password_hash)
            )
            user_id = cursor.fetchone()["id"]
        else:
            cursor = db_execute(
                connection,
                "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
                (name, email, password_hash)
            )
            user_id = cursor.lastrowid

        connection.commit()

    except Exception as exc:
        connection.rollback()
        is_duplicate = (
            isinstance(exc, sqlite3.IntegrityError)
            or getattr(exc, "sqlstate", None) == "23505"
        )
        if is_duplicate:
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists."
            )
        raise
    finally:
        connection.close()

    token = create_access_token(user_id)

    return {
        "message": "Registration successful.",
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user_id, "name": name, "email": email}
    }


@app.post("/auth/login", tags=["authentication"])
def login(data: LoginRequest):
    email = data.email.strip().lower()
    connection = get_db()

    try:
        user = db_execute(
            connection,
            "SELECT id, name, email, password_hash FROM users WHERE email = ?",
            (email,)
        ).fetchone()
    finally:
        connection.close()

    if user is None or not verify_password(data.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Incorrect email or password.")

    token = create_access_token(user["id"])

    return {
        "message": "Login successful.",
        "access_token": token,
        "token_type": "bearer",
        "user": {"id": user["id"], "name": user["name"], "email": user["email"]}
    }


@app.get("/auth/me", tags=["authentication"])
def current_user(user=Depends(get_current_user)):
    return {"user": user}


# --------------------------------------------------
# Forgot password and reset password
# --------------------------------------------------

@app.post("/auth/forgot-password", tags=["authentication"])
def forgot_password(data: ForgotPasswordRequest):
    email = data.email.strip().lower()

    if not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", email):
        raise HTTPException(status_code=400, detail="Please enter a valid email address.")

    connection = get_db()

    try:
        user = db_execute(
            connection,
            "SELECT id, email FROM users WHERE email = ?",
            (email,)
        ).fetchone()

        if user is not None:
            raw_token = secrets.token_urlsafe(32)
            token_hash = hashlib.sha256(raw_token.encode("utf-8")).hexdigest()
            expires_at = (
                datetime.now(timezone.utc) + timedelta(minutes=30)
            ).isoformat()

            db_execute(
                connection,
                "UPDATE password_reset_tokens SET used = 1 WHERE user_id = ? AND used = 0",
                (user["id"],)
            )

            db_execute(
                connection,
                """
                INSERT INTO password_reset_tokens
                (user_id, token_hash, expires_at)
                VALUES (?, ?, ?)
                """,
                (user["id"], token_hash, expires_at)
            )

            connection.commit()
        else:
            raw_token = None
    finally:
        connection.close()

    if raw_token is not None:
        reset_link = (
            f"{ORBIT_FRONTEND_URL}/reset-password?token={quote(raw_token)}"
        )

        try:
            send_password_reset_email(email, reset_link)
        except Exception:
            logger.exception("Could not send Orbit password-reset email.")
            raise HTTPException(
                status_code=503,
                detail="Orbit could not send the reset email. Check backend email settings."
            )

    return {
        "message": "If an Orbit account uses that email, a password-reset link will be sent. Check your inbox and spam folder."
    }


@app.post("/auth/reset-password", tags=["authentication"])
def reset_password(data: ResetPasswordRequest):
    token_hash = hashlib.sha256(data.token.encode("utf-8")).hexdigest()
    now = datetime.now(timezone.utc)

    connection = get_db()

    try:
        record = db_execute(
            connection,
            """
            SELECT id, user_id, expires_at, used
            FROM password_reset_tokens
            WHERE token_hash = ?
            """,
            (token_hash,)
        ).fetchone()

        if record is None or record["used"]:
            raise HTTPException(
                status_code=400,
                detail="This password-reset link is invalid or has already been used."
            )

        try:
            expiry = datetime.fromisoformat(record["expires_at"])
            if expiry.tzinfo is None:
                expiry = expiry.replace(tzinfo=timezone.utc)
        except ValueError:
            raise HTTPException(status_code=400, detail="Invalid reset link.")

        if expiry <= now:
            db_execute(
                connection,
                "UPDATE password_reset_tokens SET used = 1 WHERE id = ?",
                (record["id"],)
            )
            connection.commit()
            raise HTTPException(
                status_code=400,
                detail="This password-reset link has expired. Request a new one."
            )

        db_execute(
            connection,
            "UPDATE users SET password_hash = ? WHERE id = ?",
            (hash_password(data.new_password), record["user_id"])
        )

        db_execute(
            connection,
            "UPDATE password_reset_tokens SET used = 1 WHERE user_id = ?",
            (record["user_id"],)
        )

        connection.commit()
    finally:
        connection.close()

    return {"message": "Password changed successfully. You can now log in."}


# --------------------------------------------------
# Applications
# --------------------------------------------------

@app.post("/applications", tags=["applications"])
def apply_for_job(data: ApplicationRequest, user=Depends(get_current_user)):
    jobs = load(DATA_FILE)
    job = next((item for item in jobs if str(item.get("id")) == data.job_id), None)

    if job is None:
        raise HTTPException(status_code=404, detail="Job not found.")

    connection = get_db()

    try:
        if USE_POSTGRES:
            db_execute(
                connection,
                """
                INSERT INTO applications (user_id, job_id, job_data)
                VALUES (?, ?, ?)
                ON CONFLICT (user_id, job_id) DO NOTHING
                """,
                (user["id"], data.job_id, json.dumps(job))
            )
        else:
            db_execute(
                connection,
                """
                INSERT OR IGNORE INTO applications (user_id, job_id, job_data)
                VALUES (?, ?, ?)
                """,
                (user["id"], data.job_id, json.dumps(job))
            )

        connection.commit()

        application = db_execute(
            connection,
            """
            SELECT id, applied_at FROM applications
            WHERE user_id = ? AND job_id = ?
            """,
            (user["id"], data.job_id)
        ).fetchone()
    finally:
        connection.close()

    return {
        "message": "Application recorded successfully.",
        "status": "Applied",
        "application": dict(application)
    }


@app.get("/applications", tags=["applications"])
def get_my_applications(user=Depends(get_current_user)):
    connection = get_db()

    try:
        rows = db_execute(
            connection,
            """
            SELECT id, job_id, job_data, applied_at FROM applications
            WHERE user_id = ? ORDER BY applied_at DESC
            """,
            (user["id"],)
        ).fetchall()
    finally:
        connection.close()

    applications = [
        {
            "id": row["id"],
            "job_id": row["job_id"],
            "job": json.loads(row["job_data"]),
            "applied_at": row["applied_at"],
            "status": "Applied"
        }
        for row in rows
    ]

    return {"count": len(applications), "applications": applications}


@app.delete("/applications/{job_id}", tags=["applications"])
def withdraw_application(job_id: str, user=Depends(get_current_user)):
    connection = get_db()

    try:
        cursor = db_execute(
            connection,
            "DELETE FROM applications WHERE user_id = ? AND job_id = ?",
            (user["id"], job_id)
        )
        connection.commit()
    finally:
        connection.close()

    if cursor.rowcount == 0:
        raise HTTPException(status_code=404, detail="Application not found.")

    return {"message": "Application withdrawn successfully."}
