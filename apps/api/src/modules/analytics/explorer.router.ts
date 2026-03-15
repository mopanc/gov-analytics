import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import * as explorerRepo from './explorer.repository.js';
import { getAllGovernments } from './governments.js';

const filtersSchema = z.object({
  governmentNumber: z.coerce.number().optional(),
  year: z.coerce.number().optional(),
  district: z.string().optional(),
  municipality: z.string().optional(),
  contractType: z.string().optional(),
  procedureType: z.string().optional(),
});

export const explorerRouter: FastifyPluginAsync = async (app) => {
  // GET /api/analytics/explorer/summary
  app.get('/summary', async (request) => {
    const filters = filtersSchema.parse(request.query);
    return explorerRepo.getExplorerSummary(filters);
  });

  // GET /api/analytics/explorer/top-suppliers
  app.get('/top-suppliers', async (request) => {
    const { limit, ...filters } = z
      .object({ limit: z.coerce.number().default(20) })
      .merge(filtersSchema)
      .parse(request.query);
    return explorerRepo.getExplorerTopSuppliers(filters, limit);
  });

  // GET /api/analytics/explorer/spending-by-region
  app.get('/spending-by-region', async (request) => {
    const filters = filtersSchema.parse(request.query);
    return explorerRepo.getExplorerSpendingByRegion(filters);
  });

  // GET /api/analytics/explorer/spending-by-type
  app.get('/spending-by-type', async (request) => {
    const filters = filtersSchema.parse(request.query);
    return explorerRepo.getExplorerSpendingByType(filters);
  });

  // GET /api/analytics/explorer/timeseries
  app.get('/timeseries', async (request) => {
    const filters = filtersSchema.parse(request.query);
    return explorerRepo.getExplorerTimeseries(filters);
  });

  // GET /api/analytics/explorer/procedure-breakdown
  app.get('/procedure-breakdown', async (request) => {
    const filters = filtersSchema.parse(request.query);
    return explorerRepo.getExplorerProcedureBreakdown(filters);
  });

  // GET /api/analytics/explorer/government-comparison
  app.get('/government-comparison', async (request) => {
    const { district } = z.object({ district: z.string().optional() }).parse(request.query);

    const [rows, governments, topSuppliers, topTypes] = await Promise.all([
      explorerRepo.getExplorerGovernmentComparison(district),
      Promise.resolve(getAllGovernments()),
      explorerRepo.getTopSupplierPerGovernment(district),
      explorerRepo.getTopContractTypePerGovernment(district),
    ]);

    // Build lookup maps
    const supplierMap = new Map(topSuppliers.map((r) => [r.government_number, r]));
    const typeMap = new Map(topTypes.map((r) => [r.government_number, r]));

    // Enrich with government metadata
    return rows.map((row) => {
      const gov = governments.find((g) => g.number === row.government_number);
      const start = gov?.start ?? '';
      const end = gov?.end ?? new Date().toISOString().slice(0, 10);
      const startDate = new Date(start);
      const endDate = new Date(end);
      const durationMonths = Math.max(
        1,
        Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30.44)),
      );

      const topSup = supplierMap.get(row.government_number);
      const topType = typeMap.get(row.government_number);

      return {
        government_number: row.government_number,
        pm: gov?.pm ?? 'Desconhecido',
        party: gov?.party ?? '',
        start,
        end: gov?.end ?? null,
        total_contracts: row.total_contracts,
        total_value: row.total_value,
        avg_value: row.avg_value,
        duration_months: durationMonths,
        monthly_avg_value: row.total_value / durationMonths,
        direct_award_count: row.direct_award_count,
        direct_award_pct:
          row.total_contracts > 0
            ? Math.round((row.direct_award_count / row.total_contracts) * 1000) / 10
            : 0,
        open_tender_count: row.open_tender_count,
        open_tender_pct:
          row.total_contracts > 0
            ? Math.round((row.open_tender_count / row.total_contracts) * 1000) / 10
            : 0,
        top_contract_type: topType?.contract_type ?? '',
        top_contract_type_value: topType?.total_value ?? 0,
        top_supplier_name: topSup?.supplier_name ?? null,
        top_supplier_value: topSup?.total_value ?? 0,
      };
    });
  });
};
