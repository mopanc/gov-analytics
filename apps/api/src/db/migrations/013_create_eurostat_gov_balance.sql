-- ============================================================
-- Migration 013: Eurostat Government Balance (Deficit/Surplus)
-- Saldo das Administrações Públicas por subsector
-- Fonte: Eurostat GOV_10DD_EDPT1 (anual, 1995-presente)
-- ============================================================

CREATE TABLE public.eurostat_gov_balance (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  year SMALLINT NOT NULL,
  sector TEXT NOT NULL,           -- S13 (total AP), S1311 (admin central), S1313 (admin local), S1314 (seg social)
  sector_label TEXT NOT NULL,     -- Descrição legível
  unit TEXT NOT NULL,             -- PC_GDP ou MIO_EUR
  value NUMERIC(15,2) NOT NULL,
  source_updated_at TEXT,         -- Data de actualização no Eurostat
  ingestion_run_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (year, sector, unit)
);

CREATE INDEX idx_eurostat_gov_year ON public.eurostat_gov_balance (year);
CREATE INDEX idx_eurostat_gov_sector ON public.eurostat_gov_balance (sector);
CREATE INDEX idx_eurostat_gov_unit_year ON public.eurostat_gov_balance (unit, year);
