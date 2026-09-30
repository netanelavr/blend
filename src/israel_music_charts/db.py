from __future__ import annotations

import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator

SCHEMA = """
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sync_runs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    country TEXT NOT NULL DEFAULT 'IL',
    source TEXT NOT NULL,
    chart_type TEXT NOT NULL,          -- daily | weekly
    chart_date TEXT NOT NULL,          -- YYYY-MM-DD (Asia/Jerusalem calendar day)
    fetched_at TEXT NOT NULL,
    status TEXT NOT NULL,              -- success | skipped | error
    http_status INTEGER,
    raw_path TEXT,
    row_count INTEGER DEFAULT 0,
    error TEXT,
    source_detail TEXT,                -- e.g. apple_rss / shazam_csv / shazam_kworb / kworb
    UNIQUE(country, source, chart_type, chart_date)
);

CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    match_key TEXT NOT NULL UNIQUE,
    canonical_artist TEXT NOT NULL,
    canonical_title TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS chart_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sync_run_id INTEGER NOT NULL REFERENCES sync_runs(id) ON DELETE CASCADE,
    song_id INTEGER REFERENCES songs(id),
    rank INTEGER NOT NULL,
    artist TEXT NOT NULL,
    title TEXT NOT NULL,
    external_id TEXT,
    streams INTEGER,
    peak INTEGER,
    days_or_weeks INTEGER,
    extra_json TEXT,
    UNIQUE(sync_run_id, rank)
);

CREATE INDEX IF NOT EXISTS idx_chart_entries_song ON chart_entries(song_id);
CREATE INDEX IF NOT EXISTS idx_sync_runs_lookup
    ON sync_runs(country, source, chart_type, chart_date);
"""


def _table_columns(conn: sqlite3.Connection, table: str) -> list[str]:
    return [r[1] for r in conn.execute(f"PRAGMA table_info({table})").fetchall()]


def migrate_sync_runs_country(conn: sqlite3.Connection) -> None:
    """Add country column + widen UNIQUE for DBs created before multi-country sync."""
    cols = _table_columns(conn, "sync_runs")
    if not cols:
        return
    if "country" in cols:
        return

    conn.executescript(
        """
        PRAGMA foreign_keys = OFF;
        CREATE TABLE sync_runs_migrated (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            country TEXT NOT NULL DEFAULT 'IL',
            source TEXT NOT NULL,
            chart_type TEXT NOT NULL,
            chart_date TEXT NOT NULL,
            fetched_at TEXT NOT NULL,
            status TEXT NOT NULL,
            http_status INTEGER,
            raw_path TEXT,
            row_count INTEGER DEFAULT 0,
            error TEXT,
            source_detail TEXT,
            UNIQUE(country, source, chart_type, chart_date)
        );
        INSERT INTO sync_runs_migrated(
            id, country, source, chart_type, chart_date, fetched_at, status,
            http_status, raw_path, row_count, error, source_detail
        )
        SELECT
            id, 'IL', source, chart_type, chart_date, fetched_at, status,
            http_status, raw_path, row_count, error, source_detail
        FROM sync_runs;
        DROP TABLE sync_runs;
        ALTER TABLE sync_runs_migrated RENAME TO sync_runs;
        CREATE INDEX IF NOT EXISTS idx_sync_runs_lookup
            ON sync_runs(country, source, chart_type, chart_date);
        PRAGMA foreign_keys = ON;
        """
    )


def connect(db_path: Path) -> sqlite3.Connection:
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.executescript(SCHEMA)
    migrate_sync_runs_country(conn)
    conn.commit()
    return conn


@contextmanager
def db_session(db_path: Path) -> Iterator[sqlite3.Connection]:
    conn = connect(db_path)
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def get_existing_run(
    conn: sqlite3.Connection,
    source: str,
    chart_type: str,
    chart_date: str,
    *,
    country: str = "IL",
) -> sqlite3.Row | None:
    cur = conn.execute(
        "SELECT * FROM sync_runs WHERE country=? AND source=? AND chart_type=? AND chart_date=?",
        (country.upper(), source, chart_type, chart_date),
    )
    return cur.fetchone()


def upsert_song(
    conn: sqlite3.Connection, match_key: str, artist: str, title: str
) -> int:
    now = utc_now_iso()
    row = conn.execute(
        "SELECT id FROM songs WHERE match_key=?", (match_key,)
    ).fetchone()
    if row:
        conn.execute(
            "UPDATE songs SET updated_at=?, canonical_artist=?, canonical_title=? WHERE id=?",
            (now, artist, title, row["id"]),
        )
        return int(row["id"])
    cur = conn.execute(
        "INSERT INTO songs(match_key, canonical_artist, canonical_title, created_at, updated_at) "
        "VALUES (?,?,?,?,?)",
        (match_key, artist, title, now, now),
    )
    return int(cur.lastrowid)


def insert_run(
    conn: sqlite3.Connection,
    *,
    country: str,
    source: str,
    chart_type: str,
    chart_date: str,
    status: str,
    http_status: int | None,
    raw_path: str | None,
    row_count: int,
    error: str | None,
    source_detail: str | None,
) -> int:
    country = country.upper()
    existing = get_existing_run(conn, source, chart_type, chart_date, country=country)
    now = utc_now_iso()
    if existing:
        conn.execute("DELETE FROM chart_entries WHERE sync_run_id=?", (existing["id"],))
        conn.execute(
            """
            UPDATE sync_runs
            SET fetched_at=?, status=?, http_status=?, raw_path=?, row_count=?, error=?, source_detail=?
            WHERE id=?
            """,
            (
                now,
                status,
                http_status,
                raw_path,
                row_count,
                error,
                source_detail,
                existing["id"],
            ),
        )
        return int(existing["id"])
    cur = conn.execute(
        """
        INSERT INTO sync_runs(
            country, source, chart_type, chart_date, fetched_at, status,
            http_status, raw_path, row_count, error, source_detail
        ) VALUES (?,?,?,?,?,?,?,?,?,?,?)
        """,
        (
            country,
            source,
            chart_type,
            chart_date,
            now,
            status,
            http_status,
            raw_path,
            row_count,
            error,
            source_detail,
        ),
    )
    return int(cur.lastrowid)


def insert_entries(
    conn: sqlite3.Connection, sync_run_id: int, entries: list[dict[str, Any]]
) -> None:
    for e in entries:
        song_id = upsert_song(conn, e["match_key"], e["artist"], e["title"])
        conn.execute(
            """
            INSERT INTO chart_entries(
                sync_run_id, song_id, rank, artist, title, external_id,
                streams, peak, days_or_weeks, extra_json
            ) VALUES (?,?,?,?,?,?,?,?,?,?)
            """,
            (
                sync_run_id,
                song_id,
                e["rank"],
                e["artist"],
                e["title"],
                e.get("external_id"),
                e.get("streams"),
                e.get("peak"),
                e.get("days_or_weeks"),
                e.get("extra_json"),
            ),
        )
