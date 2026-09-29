-- Chart Pulse — Vercel Postgres schema
-- Mirrors the Phase 1 SQLite normalized model (sync_runs / songs / chart_entries).
-- Idempotent: safe to re-run.

CREATE TABLE IF NOT EXISTS sync_runs (
    id              BIGSERIAL PRIMARY KEY,
    source          TEXT NOT NULL,
    chart_type      TEXT NOT NULL,          -- daily | weekly
    chart_date      DATE NOT NULL,          -- Israel calendar day
    fetched_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    status          TEXT NOT NULL,          -- success | skipped | error
    http_status     INTEGER,
    raw_path        TEXT,                  -- Vercel Blob URL or path
    row_count       INTEGER NOT NULL DEFAULT 0,
    error           TEXT,
    source_detail   TEXT,
    UNIQUE (source, chart_type, chart_date)
);

CREATE TABLE IF NOT EXISTS songs (
    id                  BIGSERIAL PRIMARY KEY,
    match_key           TEXT NOT NULL UNIQUE,  -- normalize(title)+normalize(artist)
    canonical_artist    TEXT NOT NULL,
    canonical_title     TEXT NOT NULL,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS chart_entries (
    id              BIGSERIAL PRIMARY KEY,
    sync_run_id     BIGINT NOT NULL REFERENCES sync_runs(id) ON DELETE CASCADE,
    song_id         BIGINT REFERENCES songs(id),
    rank            INTEGER NOT NULL,
    artist          TEXT NOT NULL,
    title           TEXT NOT NULL,
    external_id     TEXT,
    streams         INTEGER,
    peak            INTEGER,
    days_or_weeks   INTEGER,
    extra_json      JSONB,
    UNIQUE (sync_run_id, rank)
);

CREATE INDEX IF NOT EXISTS idx_chart_entries_song ON chart_entries(song_id);
CREATE INDEX IF NOT EXISTS idx_sync_runs_lookup ON sync_runs(source, chart_type, chart_date);
CREATE INDEX IF NOT EXISTS idx_songs_match_key ON songs(match_key);
