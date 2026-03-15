-- ============================================================
-- Migration 014: DGO Revenue Detail (SEO Anexo VI)
-- Receita detalhada por imposto individual
-- Fonte: DGO — Síntese de Execução Orçamental (PDF mensal)
-- ============================================================

CREATE TABLE public.dgo_revenue_detail (
  id UUID DEFAULT gen_random_uuid(),
  year SMALLINT NOT NULL,
  month SMALLINT NOT NULL,
  parent_code TEXT NOT NULL,        -- Capítulo (ex: '01' Impostos Directos)
  parent_desc TEXT NOT NULL,        -- Descrição do capítulo
  item_code TEXT NOT NULL,          -- Código do imposto (IRS, IRC, IVA, ISP, etc.)
  item_desc TEXT NOT NULL,          -- Descrição completa
  initial_forecast NUMERIC(15,1),   -- Previsão inicial (M€)
  revised_forecast NUMERIC(15,1),   -- Previsão revista (M€)
  accumulated_value NUMERIC(15,1) NOT NULL, -- Execução acumulada (M€)
  execution_rate NUMERIC(5,1),      -- Taxa de execução (%)
  yoy_change NUMERIC(6,1),          -- Variação homóloga (%)
  source_checksum TEXT NOT NULL,
  ingestion_run_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (id, year),
  UNIQUE (year, month, item_code)
) PARTITION BY RANGE (year);

-- Partitions
CREATE TABLE public.dgo_revenue_detail_2021 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2021) TO (2022);
CREATE TABLE public.dgo_revenue_detail_2022 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2022) TO (2023);
CREATE TABLE public.dgo_revenue_detail_2023 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2023) TO (2024);
CREATE TABLE public.dgo_revenue_detail_2024 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2024) TO (2025);
CREATE TABLE public.dgo_revenue_detail_2025 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2025) TO (2026);
CREATE TABLE public.dgo_revenue_detail_2026 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2026) TO (2027);
CREATE TABLE public.dgo_revenue_detail_2027 PARTITION OF public.dgo_revenue_detail FOR VALUES FROM (2027) TO (2028);
CREATE TABLE public.dgo_revenue_detail_default PARTITION OF public.dgo_revenue_detail DEFAULT;

-- Indexes
CREATE INDEX idx_revenue_detail_year_month ON public.dgo_revenue_detail (year, month);
CREATE INDEX idx_revenue_detail_parent ON public.dgo_revenue_detail (parent_code, year);
CREATE INDEX idx_revenue_detail_item ON public.dgo_revenue_detail (item_code);
