-- Migration 009: Add government_number to contracts
-- Maps each contract to the Portuguese government in power at signing_date

-- Add column
ALTER TABLE public.contracts ADD COLUMN government_number SMALLINT;

-- Backfill based on signing_date and government periods
UPDATE public.contracts SET government_number = CASE
  WHEN signing_date >= '1976-07-23' AND signing_date < '1978-01-30' THEN 1
  WHEN signing_date >= '1978-01-30' AND signing_date < '1978-08-29' THEN 2
  WHEN signing_date >= '1978-08-29' AND signing_date < '1978-11-22' THEN 3
  WHEN signing_date >= '1978-11-22' AND signing_date < '1979-07-31' THEN 4
  WHEN signing_date >= '1979-07-31' AND signing_date < '1980-01-03' THEN 5
  WHEN signing_date >= '1980-01-03' AND signing_date < '1981-01-09' THEN 6
  WHEN signing_date >= '1981-01-09' AND signing_date < '1981-09-14' THEN 7
  WHEN signing_date >= '1981-09-14' AND signing_date < '1983-06-09' THEN 8
  WHEN signing_date >= '1983-06-09' AND signing_date < '1985-11-06' THEN 9
  WHEN signing_date >= '1985-11-06' AND signing_date < '1987-08-17' THEN 10
  WHEN signing_date >= '1987-08-17' AND signing_date < '1991-10-31' THEN 11
  WHEN signing_date >= '1991-10-31' AND signing_date < '1995-10-28' THEN 12
  WHEN signing_date >= '1995-10-28' AND signing_date < '1999-10-25' THEN 13
  WHEN signing_date >= '1999-10-25' AND signing_date < '2002-04-06' THEN 14
  WHEN signing_date >= '2002-04-06' AND signing_date < '2004-07-17' THEN 15
  WHEN signing_date >= '2004-07-17' AND signing_date < '2005-03-12' THEN 16
  WHEN signing_date >= '2005-03-12' AND signing_date < '2009-10-26' THEN 17
  WHEN signing_date >= '2009-10-26' AND signing_date < '2011-06-21' THEN 18
  WHEN signing_date >= '2011-06-21' AND signing_date < '2015-10-30' THEN 19
  WHEN signing_date >= '2015-10-30' AND signing_date < '2015-11-26' THEN 20
  WHEN signing_date >= '2015-11-26' AND signing_date < '2019-10-26' THEN 21
  WHEN signing_date >= '2019-10-26' AND signing_date < '2022-03-30' THEN 22
  WHEN signing_date >= '2022-03-30' AND signing_date < '2024-04-02' THEN 23
  WHEN signing_date >= '2024-04-02' AND signing_date < '2025-06-02' THEN 24
  WHEN signing_date >= '2025-06-02' THEN 25
  ELSE NULL
END;

-- Composite indexes for explorer queries
CREATE INDEX idx_contracts_government ON public.contracts (government_number);
CREATE INDEX idx_contracts_government_district ON public.contracts (government_number, district);
CREATE INDEX idx_contracts_government_contract_type ON public.contracts (government_number, contract_type);
CREATE INDEX idx_contracts_government_procedure_type ON public.contracts (government_number, procedure_type);
CREATE INDEX idx_contracts_government_year ON public.contracts (government_number, year);
