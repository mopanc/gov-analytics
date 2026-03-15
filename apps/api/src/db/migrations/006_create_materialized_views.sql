-- ═══════════════════════════════════════════
-- Top suppliers by total contract volume
-- Refresh: after each ingestion + daily at 04:00
-- ═══════════════════════════════════════════

CREATE MATERIALIZED VIEW analytics.top_suppliers_by_volume AS
SELECT
    s.id AS supplier_id,
    s.nif,
    s.name,
    COUNT(DISTINCT c.id) AS total_contracts,
    SUM(c.contract_price) AS total_value,
    AVG(c.contract_price) AS avg_contract_value,
    MIN(c.signing_date) AS first_contract,
    MAX(c.signing_date) AS last_contract
FROM public.suppliers s
JOIN public.contract_suppliers cs ON cs.supplier_id = s.id
JOIN public.contracts c ON c.id = cs.contract_id
GROUP BY s.id, s.nif, s.name
WITH DATA;

CREATE UNIQUE INDEX idx_mv_top_suppliers_id
    ON analytics.top_suppliers_by_volume(supplier_id);


-- ═══════════════════════════════════════════
-- Yearly breakdown by procedure type
-- ═══════════════════════════════════════════

CREATE MATERIALIZED VIEW analytics.yearly_procedure_breakdown AS
SELECT
    c.year,
    c.procedure_type,
    COUNT(*) AS total_contracts,
    SUM(c.contract_price) AS total_value,
    AVG(c.contract_price) AS avg_value,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY c.contract_price) AS median_value
FROM public.contracts c
GROUP BY c.year, c.procedure_type
WITH DATA;

CREATE UNIQUE INDEX idx_mv_yearly_breakdown
    ON analytics.yearly_procedure_breakdown(year, procedure_type);


-- ═══════════════════════════════════════════
-- Monthly time series for dashboard charts
-- ═══════════════════════════════════════════

CREATE MATERIALIZED VIEW analytics.monthly_contract_timeseries AS
SELECT
    DATE_TRUNC('month', c.signing_date)::DATE AS month,
    c.contract_type,
    COUNT(*) AS num_contracts,
    SUM(c.contract_price) AS total_value,
    COUNT(*) FILTER (WHERE c.procedure_type = 'direct_award') AS direct_awards,
    SUM(c.contract_price) FILTER (WHERE c.procedure_type = 'direct_award') AS direct_award_value
FROM public.contracts c
GROUP BY DATE_TRUNC('month', c.signing_date), c.contract_type
WITH DATA;

CREATE UNIQUE INDEX idx_mv_monthly_ts
    ON analytics.monthly_contract_timeseries(month, contract_type);


-- ═══════════════════════════════════════════
-- Entity supplier concentration (HHI index)
-- ═══════════════════════════════════════════

CREATE MATERIALIZED VIEW analytics.entity_supplier_concentration AS
WITH supplier_shares AS (
    SELECT
        e.id AS entity_id,
        e.name AS entity_name,
        cs.supplier_id,
        SUM(c.contract_price) AS supplier_value,
        SUM(SUM(c.contract_price)) OVER (PARTITION BY e.id) AS entity_total
    FROM public.entities e
    JOIN public.contracts c ON c.entity_id = e.id
    JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    GROUP BY e.id, e.name, cs.supplier_id
)
SELECT
    entity_id,
    entity_name,
    COUNT(DISTINCT supplier_id)::INT AS unique_suppliers,
    MAX(entity_total) AS total_spent,
    SUM(POWER(supplier_value / NULLIF(entity_total, 0) * 100, 2))::NUMERIC(10,2) AS hhi_index
FROM supplier_shares
GROUP BY entity_id, entity_name
WITH DATA;

CREATE UNIQUE INDEX idx_mv_entity_concentration
    ON analytics.entity_supplier_concentration(entity_id);
