-- ═══════════════════════════════════════════
-- Fix spending_by_district and spending_by_municipality materialized views
--
-- Problem: LEFT JOIN contract_suppliers inflates COUNT/SUM/AVG when a
--          contract has multiple suppliers (1 contract × 3 suppliers = 3 rows).
--          This causes total_contracts to be ~3x higher than reality, and
--          direct_awards to be miscounted.
--
-- Solution: Separate contract aggregation from supplier counting using CTEs.
--           Contract stats (count, sum, avg, direct_awards) come from the
--           contracts table alone. Unique supplier counts come from a separate
--           subquery that doesn't inflate the main aggregation.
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
        COUNT(*) FILTER (WHERE procedure_type = 'direct_award') AS direct_awards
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

-- ═══════════════════════════════════════════

DROP MATERIALIZED VIEW IF EXISTS analytics.spending_by_municipality CASCADE;

CREATE MATERIALIZED VIEW analytics.spending_by_municipality AS
WITH contract_stats AS (
    SELECT
        district,
        municipality,
        COUNT(*) AS total_contracts,
        SUM(contract_price) AS total_value,
        COUNT(DISTINCT entity_id) AS unique_entities,
        AVG(contract_price) AS avg_value
    FROM public.contracts
    WHERE district IS NOT NULL AND municipality IS NOT NULL
    GROUP BY district, municipality
),
supplier_stats AS (
    SELECT
        c.district,
        c.municipality,
        COUNT(DISTINCT cs.supplier_id) AS unique_suppliers
    FROM public.contracts c
    JOIN public.contract_suppliers cs ON cs.contract_id = c.id
    WHERE c.district IS NOT NULL AND c.municipality IS NOT NULL
    GROUP BY c.district, c.municipality
)
SELECT
    cs.district,
    cs.municipality,
    cs.total_contracts,
    cs.total_value,
    cs.unique_entities,
    COALESCE(ss.unique_suppliers, 0)::bigint AS unique_suppliers,
    cs.avg_value
FROM contract_stats cs
LEFT JOIN supplier_stats ss ON ss.district = cs.district AND ss.municipality = cs.municipality
WITH DATA;

CREATE UNIQUE INDEX idx_mv_spending_municipality
    ON analytics.spending_by_municipality(district, municipality);
