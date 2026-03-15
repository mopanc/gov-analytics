-- ═══════════════════════════════════════════
-- Fix direct_awards filter in spending_by_district
--
-- Problem: The FILTER clause used procedure_type = 'direct_award' but the
--          actual values in the contracts table are 'ajuste_direto_regime_geral'
--          (and variants). The parser's normalization maps 'ajuste direto' →
--          'direct_award', but BASE data uses 'Ajuste Direto Regime Geral'
--          which falls through to the generic normalizer producing
--          'ajuste_direto_regime_geral'.
--
-- Solution: Use LIKE 'ajuste_direto%' to catch all variants.
-- ═══════════════════════════════════════════

DROP MATERIALIZED VIEW IF EXISTS analytics.spending_by_district CASCADE;

CREATE MATERIALIZED VIEW analytics.spending_by_district AS
WITH contract_stats AS (
    SELECT
        district,
        COUNT(*) AS total_contracts,
        SUM(contract_price) AS total_value,
        COUNT(DISTINCT entity_id) AS unique_entities,
        AVG(contract_price) AS avg_value,
        COUNT(*) FILTER (WHERE procedure_type LIKE 'ajuste_direto%') AS direct_awards
    FROM public.contracts
    WHERE district IS NOT NULL
    GROUP BY district
),
supplier_stats AS (
    SELECT
        c.district,
        COUNT(DISTINCT cs.supplier_id) AS unique_suppliers
    FROM public.contracts c
    JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    WHERE c.district IS NOT NULL
    GROUP BY c.district
)
SELECT
    cs.district,
    cs.total_contracts,
    cs.total_value,
    cs.unique_entities,
    COALESCE(ss.unique_suppliers, 0)::bigint AS unique_suppliers,
    cs.avg_value,
    cs.direct_awards
FROM contract_stats cs
LEFT JOIN supplier_stats ss ON ss.district = cs.district
WITH DATA;

CREATE UNIQUE INDEX idx_mv_spending_district
    ON analytics.spending_by_district(district);

-- Also fix monthly_contract_timeseries which has the same wrong filter
DROP MATERIALIZED VIEW IF EXISTS analytics.monthly_contract_timeseries CASCADE;

CREATE MATERIALIZED VIEW analytics.monthly_contract_timeseries AS
SELECT
    DATE_TRUNC('month', c.signing_date)::DATE AS month,
    c.contract_type,
    COUNT(*) AS num_contracts,
    SUM(c.contract_price) AS total_value,
    COUNT(*) FILTER (WHERE c.procedure_type LIKE 'ajuste_direto%') AS direct_awards,
    SUM(c.contract_price) FILTER (WHERE c.procedure_type LIKE 'ajuste_direto%') AS direct_award_value
FROM public.contracts c
GROUP BY DATE_TRUNC('month', c.signing_date), c.contract_type
WITH DATA;

CREATE UNIQUE INDEX idx_mv_monthly_ts
    ON analytics.monthly_contract_timeseries(month, contract_type);
