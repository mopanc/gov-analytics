-- Pipeline control: track every ingestion run
CREATE TABLE meta.ingestion_runs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_name     TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'pending',
    file_path       TEXT,
    file_checksum   TEXT,
    file_size_bytes BIGINT,
    rows_downloaded BIGINT DEFAULT 0,
    rows_parsed     BIGINT DEFAULT 0,
    rows_inserted   BIGINT DEFAULT 0,
    rows_duplicates BIGINT DEFAULT 0,
    started_at      TIMESTAMPTZ,
    completed_at    TIMESTAMPTZ,
    error_message   TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_ingestion_runs_source ON meta.ingestion_runs(source_name);
CREATE INDEX idx_ingestion_runs_status ON meta.ingestion_runs(status);

-- Track downloaded files to avoid re-downloading unchanged data
CREATE TABLE meta.source_files (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_name     TEXT NOT NULL,
    file_url        TEXT NOT NULL,
    file_checksum   TEXT NOT NULL,
    file_date       DATE NOT NULL,
    file_path       TEXT NOT NULL,
    downloaded_at   TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE (source_name, file_checksum)
);
