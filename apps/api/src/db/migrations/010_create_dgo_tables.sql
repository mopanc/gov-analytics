-- ============================================================
-- Migration 010: DGO Budget Execution Tables
-- Despesa funcional (COFOG), despesa económica, receita económica
-- Dados agregados nacionais da DGO (Entidade Orçamental)
-- ============================================================

-- ─── 1. Despesa por Classificação Funcional (COFOG) ───

CREATE TABLE public.dgo_expenditure_functional (
  id UUID DEFAULT gen_random_uuid(),
  year SMALLINT NOT NULL,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  classification_code TEXT NOT NULL,
  classification_desc TEXT NOT NULL,
  classification_level SMALLINT NOT NULL CHECK (classification_level BETWEEN 1 AND 3),
  accumulated_value NUMERIC(15,2) NOT NULL,
  monthly_value NUMERIC(15,2),
  source_checksum TEXT NOT NULL,
  ingestion_run_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (id, year),
  UNIQUE (year, month, classification_code)
) PARTITION BY RANGE (year);

CREATE TABLE public.dgo_expenditure_functional_2021 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.dgo_expenditure_functional_2022 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.dgo_expenditure_functional_2023 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.dgo_expenditure_functional_2024 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.dgo_expenditure_functional_2025 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.dgo_expenditure_functional_2026 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.dgo_expenditure_functional_2027 PARTITION OF public.dgo_expenditure_functional FOR VALUES FROM (2027) TO (2028);
CREATE TABLE public.dgo_expenditure_functional_default PARTITION OF public.dgo_expenditure_functional DEFAULT;

CREATE INDEX idx_dgo_exp_func_year_month ON public.dgo_expenditure_functional (year, month);
CREATE INDEX idx_dgo_exp_func_code ON public.dgo_expenditure_functional (classification_code);
CREATE INDEX idx_dgo_exp_func_level_year ON public.dgo_expenditure_functional (classification_level, year);

-- ─── 2. Despesa por Classificação Económica ───

CREATE TABLE public.dgo_expenditure_economic (
  id UUID DEFAULT gen_random_uuid(),
  year SMALLINT NOT NULL,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  classification_code TEXT NOT NULL,
  classification_desc TEXT NOT NULL,
  classification_level SMALLINT NOT NULL CHECK (classification_level BETWEEN 1 AND 3),
  accumulated_value NUMERIC(15,2) NOT NULL,
  monthly_value NUMERIC(15,2),
  source_checksum TEXT NOT NULL,
  ingestion_run_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (id, year),
  UNIQUE (year, month, classification_code)
) PARTITION BY RANGE (year);

CREATE TABLE public.dgo_expenditure_economic_2021 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.dgo_expenditure_economic_2022 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.dgo_expenditure_economic_2023 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.dgo_expenditure_economic_2024 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.dgo_expenditure_economic_2025 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.dgo_expenditure_economic_2026 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.dgo_expenditure_economic_2027 PARTITION OF public.dgo_expenditure_economic FOR VALUES FROM (2027) TO (2028);
CREATE TABLE public.dgo_expenditure_economic_default PARTITION OF public.dgo_expenditure_economic DEFAULT;

CREATE INDEX idx_dgo_exp_econ_year_month ON public.dgo_expenditure_economic (year, month);
CREATE INDEX idx_dgo_exp_econ_code ON public.dgo_expenditure_economic (classification_code);
CREATE INDEX idx_dgo_exp_econ_level_year ON public.dgo_expenditure_economic (classification_level, year);

-- ─── 3. Receita por Classificação Económica ───

CREATE TABLE public.dgo_revenue_economic (
  id UUID DEFAULT gen_random_uuid(),
  year SMALLINT NOT NULL,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  classification_code TEXT NOT NULL,
  classification_desc TEXT NOT NULL,
  classification_level SMALLINT NOT NULL CHECK (classification_level BETWEEN 1 AND 3),
  accumulated_value NUMERIC(15,2) NOT NULL,
  monthly_value NUMERIC(15,2),
  source_checksum TEXT NOT NULL,
  ingestion_run_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (id, year),
  UNIQUE (year, month, classification_code)
) PARTITION BY RANGE (year);

CREATE TABLE public.dgo_revenue_economic_2021 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.dgo_revenue_economic_2022 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.dgo_revenue_economic_2023 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.dgo_revenue_economic_2024 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.dgo_revenue_economic_2025 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.dgo_revenue_economic_2026 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.dgo_revenue_economic_2027 PARTITION OF public.dgo_revenue_economic FOR VALUES FROM (2027) TO (2028);
CREATE TABLE public.dgo_revenue_economic_default PARTITION OF public.dgo_revenue_economic DEFAULT;

CREATE INDEX idx_dgo_rev_econ_year_month ON public.dgo_revenue_economic (year, month);
CREATE INDEX idx_dgo_rev_econ_code ON public.dgo_revenue_economic (classification_code);
CREATE INDEX idx_dgo_rev_econ_level_year ON public.dgo_revenue_economic (classification_level, year);

-- ─── 4. Indicadores Macro ───

CREATE TABLE public.dgo_indicators (
  id UUID DEFAULT gen_random_uuid(),
  year SMALLINT NOT NULL,
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  indicator_code TEXT NOT NULL,
  indicator_desc TEXT NOT NULL,
  accumulated_value NUMERIC(15,2) NOT NULL,
  monthly_value NUMERIC(15,2),
  source_name TEXT NOT NULL,
  source_checksum TEXT NOT NULL,
  ingestion_run_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (id, year),
  UNIQUE (year, month, indicator_code, source_name)
) PARTITION BY RANGE (year);

CREATE TABLE public.dgo_indicators_2021 PARTITION OF public.dgo_indicators FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.dgo_indicators_2022 PARTITION OF public.dgo_indicators FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.dgo_indicators_2023 PARTITION OF public.dgo_indicators FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.dgo_indicators_2024 PARTITION OF public.dgo_indicators FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.dgo_indicators_2025 PARTITION OF public.dgo_indicators FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.dgo_indicators_2026 PARTITION OF public.dgo_indicators FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.dgo_indicators_2027 PARTITION OF public.dgo_indicators FOR VALUES FROM (2027) TO (2028);
CREATE TABLE public.dgo_indicators_default PARTITION OF public.dgo_indicators DEFAULT;

CREATE INDEX idx_dgo_indicators_year_month ON public.dgo_indicators (year, month);
CREATE INDEX idx_dgo_indicators_code ON public.dgo_indicators (indicator_code);
CREATE INDEX idx_dgo_indicators_source ON public.dgo_indicators (source_name, year);
