-- Add district and municipality columns for map filtering
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS municipality TEXT;

-- Add fields for richer detail pages
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS announcement_id TEXT;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS effective_price NUMERIC(15,2);
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS base_price NUMERIC(15,2);
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS contract_fundamentation TEXT;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS close_date DATE;
ALTER TABLE public.contracts ADD COLUMN IF NOT EXISTS is_centralized BOOLEAN DEFAULT FALSE;

-- Add entity_type to entities based on known patterns
ALTER TABLE public.entities ADD COLUMN IF NOT EXISTS district TEXT;
ALTER TABLE public.entities ADD COLUMN IF NOT EXISTS municipality TEXT;

-- Indexes for map/location queries
CREATE INDEX IF NOT EXISTS idx_contracts_district ON public.contracts(district);
CREATE INDEX IF NOT EXISTS idx_contracts_municipality ON public.contracts(municipality);
CREATE INDEX IF NOT EXISTS idx_contracts_district_muni ON public.contracts(district, municipality);

-- Materialized view: spending by district
CREATE MATERIALIZED VIEW IF NOT EXISTS analytics.spending_by_district AS
SELECT
    c.district,
    COUNT(*) AS total_contracts,
    SUM(c.contract_price) AS total_value,
    COUNT(DISTINCT c.entity_id) AS unique_entities,
    COUNT(DISTINCT cs.supplier_id) AS unique_suppliers,
    AVG(c.contract_price) AS avg_value,
    COUNT(*) FILTER (WHERE c.procedure_type = 'direct_award') AS direct_awards
FROM public.contracts c
LEFT JOIN public.contract_suppliers cs ON cs.contract_id = c.id
WHERE c.district IS NOT NULL
GROUP BY c.district
WITH DATA;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_spending_district
    ON analytics.spending_by_district(district);

-- Materialized view: spending by municipality
CREATE MATERIALIZED VIEW IF NOT EXISTS analytics.spending_by_municipality AS
SELECT
    c.district,
    c.municipality,
    COUNT(*) AS total_contracts,
    SUM(c.contract_price) AS total_value,
    COUNT(DISTINCT c.entity_id) AS unique_entities,
    COUNT(DISTINCT cs.supplier_id) AS unique_suppliers,
    AVG(c.contract_price) AS avg_value
FROM public.contracts c
LEFT JOIN public.contract_suppliers cs ON cs.contract_id = c.id
WHERE c.district IS NOT NULL AND c.municipality IS NOT NULL
GROUP BY c.district, c.municipality
WITH DATA;

CREATE UNIQUE INDEX IF NOT EXISTS idx_mv_spending_municipality
    ON analytics.spending_by_municipality(district, municipality);
