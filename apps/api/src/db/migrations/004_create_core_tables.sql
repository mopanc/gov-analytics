-- Contracting entities (public bodies)
CREATE TABLE public.entities (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nif             TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    entity_type     TEXT,
    district        TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Suppliers
CREATE TABLE public.suppliers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nif             TEXT UNIQUE NOT NULL,
    name            TEXT NOT NULL,
    country         TEXT DEFAULT 'PT',
    created_at      TIMESTAMPTZ DEFAULT NOW(),
    updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- Contracts (partitioned by year)
CREATE TABLE public.contracts (
    id                  UUID DEFAULT gen_random_uuid(),
    source_id           TEXT NOT NULL,
    entity_id           UUID NOT NULL REFERENCES public.entities(id),
    contract_type       TEXT NOT NULL,
    procedure_type      TEXT,
    description         TEXT,
    signing_date        DATE NOT NULL,
    publication_date    DATE,
    execution_deadline  INTEGER,
    execution_place     TEXT,
    cpv_code            TEXT,
    initial_price       NUMERIC(15,2),
    contract_price      NUMERIC(15,2) NOT NULL,
    year                SMALLINT NOT NULL,
    source_checksum     TEXT NOT NULL,
    ingestion_run_id    UUID,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    updated_at          TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (id, year),
    UNIQUE (source_id, year)
) PARTITION BY RANGE (year);

-- Year partitions (2018-2027 covers historical + future)
CREATE TABLE public.contracts_2018 PARTITION OF public.contracts FOR VALUES FROM (2018) TO (2019);
CREATE TABLE public.contracts_2019 PARTITION OF public.contracts FOR VALUES FROM (2019) TO (2020);
CREATE TABLE public.contracts_2020 PARTITION OF public.contracts FOR VALUES FROM (2020) TO (2021);
CREATE TABLE public.contracts_2021 PARTITION OF public.contracts FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.contracts_2022 PARTITION OF public.contracts FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.contracts_2023 PARTITION OF public.contracts FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.contracts_2024 PARTITION OF public.contracts FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.contracts_2025 PARTITION OF public.contracts FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.contracts_2026 PARTITION OF public.contracts FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.contracts_2027 PARTITION OF public.contracts FOR VALUES FROM (2027) TO (2028);
CREATE TABLE public.contracts_default PARTITION OF public.contracts DEFAULT;

-- Contract-supplier relationship (N:N)
CREATE TABLE public.contract_suppliers (
    contract_id     UUID NOT NULL,
    supplier_id     UUID NOT NULL REFERENCES public.suppliers(id),
    role            TEXT DEFAULT 'winner',
    awarded_price   NUMERIC(15,2),
    PRIMARY KEY (contract_id, supplier_id)
);

-- Budget execution (partitioned by year)
CREATE TABLE public.budget_executions (
    id                  UUID DEFAULT gen_random_uuid(),
    entity_id           UUID NOT NULL REFERENCES public.entities(id),
    year                SMALLINT NOT NULL,
    month               SMALLINT,
    budget_program      TEXT,
    economic_class      TEXT,
    functional_class    TEXT,
    organic_class       TEXT,
    approved_amount     NUMERIC(15,2),
    committed_amount    NUMERIC(15,2),
    paid_amount         NUMERIC(15,2),
    source_checksum     TEXT NOT NULL,
    ingestion_run_id    UUID,
    created_at          TIMESTAMPTZ DEFAULT NOW(),
    PRIMARY KEY (id, year),
    UNIQUE (entity_id, year, month, economic_class, organic_class)
) PARTITION BY RANGE (year);

CREATE TABLE public.budget_executions_2018 PARTITION OF public.budget_executions FOR VALUES FROM (2018) TO (2019);
CREATE TABLE public.budget_executions_2019 PARTITION OF public.budget_executions FOR VALUES FROM (2019) TO (2020);
CREATE TABLE public.budget_executions_2020 PARTITION OF public.budget_executions FOR VALUES FROM (2020) TO (2021);
CREATE TABLE public.budget_executions_2021 PARTITION OF public.budget_executions FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.budget_executions_2022 PARTITION OF public.budget_executions FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.budget_executions_2023 PARTITION OF public.budget_executions FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.budget_executions_2024 PARTITION OF public.budget_executions FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.budget_executions_2025 PARTITION OF public.budget_executions FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.budget_executions_2026 PARTITION OF public.budget_executions FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.budget_executions_default PARTITION OF public.budget_executions DEFAULT;
