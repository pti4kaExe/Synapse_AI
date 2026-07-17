import hashlib
import hmac
import json
import os
import secrets
import sqlite3
from datetime import datetime
from typing import Any, Dict, List, Optional

DB_PATH = os.path.join("data", "synapse.db")
DATABASE_URL = os.getenv("DATABASE_URL", "").strip()

if DATABASE_URL:
    import psycopg
    from psycopg.rows import dict_row


def _connect() -> sqlite3.Connection:
    if DATABASE_URL:
        return psycopg.connect(DATABASE_URL, row_factory=dict_row)
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def _sql(query: str) -> str:
    return query.replace("?", "%s") if DATABASE_URL else query


def _execute(conn, query: str, params=()):
    return conn.execute(_sql(query), params)


def init_db() -> None:
    with _connect() as conn:
        _execute(conn,
            """
            CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                email TEXT NOT NULL UNIQUE,
                password_hash TEXT NOT NULL,
                salt TEXT NOT NULL,
                name TEXT NOT NULL,
                gender TEXT,
                age TEXT DEFAULT '',
                weight TEXT DEFAULT '',
                height TEXT DEFAULT '',
                health_goal TEXT DEFAULT '',
                auth_provider TEXT DEFAULT 'email',
                avatar_url TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            )
            """
        )
        _execute(conn,
            """
            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
            """
        )
        _execute(conn,
            """
            CREATE TABLE IF NOT EXISTS analyses (
                id TEXT PRIMARY KEY,
                user_id TEXT NOT NULL,
                payload TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id)
            )
            """
        )
        conn.commit()


def _now() -> str:
    return datetime.utcnow().isoformat()


def _hash_password(password: str, salt: str) -> str:
    return hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        120_000,
    ).hex()


def _row_to_user(row) -> Dict[str, Any]:
    return {
        "id": row["id"],
        "email": row["email"],
        "name": row["name"],
        "gender": row["gender"],
        "age": row["age"] or "",
        "weight": row["weight"] or "",
        "height": row["height"] or "",
        "healthGoal": row["health_goal"] or "",
        "authProvider": row["auth_provider"] or "email",
        "avatarUrl": row["avatar_url"],
    }


def create_user(email: str, password: str, name: str) -> Dict[str, Any]:
    init_db()
    user_id = secrets.token_urlsafe(16)
    salt = secrets.token_hex(16)
    password_hash = _hash_password(password, salt)
    now = _now()

    try:
        with _connect() as conn:
            _execute(conn,
                """
                INSERT INTO users (
                    id, email, password_hash, salt, name, created_at, updated_at
                )
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (user_id, email.lower().strip(), password_hash, salt, name.strip(), now, now),
            )
            conn.commit()
    except Exception as exc:
        is_duplicate = (
            isinstance(exc, sqlite3.IntegrityError)
            or (DATABASE_URL and getattr(exc, "sqlstate", None) == "23505")
        )
        if not is_duplicate:
            raise
        raise ValueError("Пользователь с таким email уже существует")

    return get_user_by_id(user_id)


def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    init_db()
    with _connect() as conn:
        row = _execute(conn,
            "SELECT * FROM users WHERE email = ?",
            (email.lower().strip(),),
        ).fetchone()

    if not row:
        return None

    password_hash = _hash_password(password, row["salt"])
    if not hmac.compare_digest(password_hash, row["password_hash"]):
        return None

    return _row_to_user(row)


def create_session(user_id: str) -> str:
    init_db()
    token = secrets.token_urlsafe(32)
    with _connect() as conn:
        _execute(conn,
            "INSERT INTO sessions (token, user_id, created_at) VALUES (?, ?, ?)",
            (token, user_id, _now()),
        )
        conn.commit()
    return token


def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    init_db()
    with _connect() as conn:
        row = _execute(conn, "SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()

    if not row:
        return None

    return _row_to_user(row)


def update_user_profile(user_id: str, profile: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    init_db()
    fields = {
        "name": profile.get("name"),
        "gender": profile.get("gender"),
        "age": profile.get("age"),
        "weight": profile.get("weight"),
        "height": profile.get("height"),
        "health_goal": profile.get("healthGoal"),
        "avatar_url": profile.get("avatarUrl"),
    }
    fields = {key: value for key, value in fields.items() if value is not None}

    if not fields:
        return get_user_by_id(user_id)

    fields["updated_at"] = _now()
    assignments = ", ".join([f"{key} = ?" for key in fields])
    values = list(fields.values()) + [user_id]

    with _connect() as conn:
        _execute(conn, f"UPDATE users SET {assignments} WHERE id = ?", values)
        conn.commit()

    return get_user_by_id(user_id)


def save_analysis(user_id: str, payload: Dict[str, Any]) -> Dict[str, Any]:
    init_db()
    analysis_id = secrets.token_urlsafe(16)
    created_at = _now()
    payload_with_meta = {
        **payload,
        "id": analysis_id,
        "userId": user_id,
        "savedAt": created_at,
    }

    with _connect() as conn:
        _execute(conn,
            "INSERT INTO analyses (id, user_id, payload, created_at) VALUES (?, ?, ?, ?)",
            (analysis_id, user_id, json.dumps(payload_with_meta, ensure_ascii=False), created_at),
        )
        conn.commit()

    return payload_with_meta


def get_user_analyses(user_id: str, limit: int = 50) -> List[Dict[str, Any]]:
    init_db()
    with _connect() as conn:
        rows = _execute(conn,
            """
            SELECT payload FROM analyses
            WHERE user_id = ?
            ORDER BY created_at DESC
            LIMIT ?
            """,
            (user_id, limit),
        ).fetchall()

    return [json.loads(row["payload"]) for row in rows]
