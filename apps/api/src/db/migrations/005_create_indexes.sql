-- ═══════════════════════════════════════════
-- Contracts indexes (applied to all partitions)
-- ═══════════════════════════════════════════

CREATE INDEX idx_contracts_entity      ON public.contracts(entity_id);
CREATE INDEX idx_contracts_type        ON public.contracts(contract_type);
CREATE INDEX idx_contracts_procedure   ON public.contracts(procedure_type);
CREATE INDEX idx_contracts_sign_date   ON public.contracts(signing_date);
CREATE INDEX idx_contracts_cpv         ON public.contracts(cpv_code);
CREATE INDEX idx_contracts_source_id   ON public.contracts(source_id);

-- Composite indexes for common dashboard queries
CREATE INDEX idx_contracts_year_type   ON public.contracts(year, contract_type);
CREATE INDEX idx_contracts_entity_year ON public.contracts(entity_id, year);

-- Full-text search on contract descriptions (Portuguese)
CREATE INDEX idx_contracts_desc_fts    ON public.contracts
    USING GIN (to_tsvector('portuguese', COALESCE(description, '')));

-- ═══════════════════════════════════════════
-- Suppliers indexes
-- ═══════════════════════════════════════════

CREATE INDEX idx_suppliers_name_trgm   ON public.suppliers
    USING GIN (name gin_trgm_ops);

CREATE INDEX idx_suppliers_nif         ON public.suppliers(nif);

-- ═══════════════════════════════════════════
-- Entities indexes
-- ═══════════════════════════════════════════

CREATE INDEX idx_entities_name_trgm    ON public.entities
    USING GIN (name gin_trgm_ops);

CREATE INDEX idx_entities_type         ON public.entities(entity_type);
CREATE INDEX idx_entities_district     ON public.entities(district);

-- ═══════════════════════════════════════════
-- Contract-suppliers indexes
-- ═══════════════════════════════════════════

CREATE INDEX idx_cs_supplier           ON public.contract_suppliers(supplier_id);

-- ═══════════════════════════════════════════
-- Budget execution indexes
-- ═══════════════════════════════════════════

CREATE INDEX idx_budget_entity_year    ON public.budget_executions(entity_id, year);
CREATE INDEX idx_budget_economic       ON public.budget_executions(economic_class);
