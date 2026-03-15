-- Staging buffer for raw CSV rows before normalization
-- This table is TRUNCATEd after each successful transform phase
CREATE TABLE staging.contracts_raw (
    id                  BIGSERIAL PRIMARY KEY,
    ingestion_run_id    UUID NOT NULL REFERENCES meta.ingestion_runs(id),
    raw_data            JSONB NOT NULL,
    row_hash            TEXT NOT NULL,
    created_at          TIMESTAMPTZ DEFAULT NOW()
);

-- Hash index for fast dedup lookups during parse phase
CREATE INDEX idx_staging_contracts_hash ON staging.contracts_raw(row_hash);
CREATE INDEX idx_staging_contracts_run ON staging.contracts_raw(ingestion_run_id);
