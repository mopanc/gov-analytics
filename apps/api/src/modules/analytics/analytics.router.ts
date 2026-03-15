import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import * as repo from './analytics.repository.js';
import { getAllGovernments, getGovernmentForYear } from './governments.js';
import { explorerRouter } from './explorer.router.js';

const timeseriesSchema = z.object({
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const analyticsRouter: FastifyPluginAsync = async (app) => {
  // Register explorer sub-router
  await app.register(explorerRouter, { prefix: '/explorer' });
  // GET /api/analytics/summary
  app.get('/summary', async () => {
    return repo.getDashboardSummary();
  });

  // GET /api/analytics/top-suppliers
  app.get('/top-suppliers', async (request) => {
    const { limit } = z.object({ limit: z.coerce.number().default(20) }).parse(request.query);
    const result = await repo.getTopSuppliers(limit);
    return result.rows;
  });

  // GET /api/analytics/yearly-breakdown
  app.get('/yearly-breakdown', async () => {
    const result = await repo.getYearlyBreakdown();
    return result.rows;
  });

  // GET /api/analytics/monthly-timeseries
  app.get('/monthly-timeseries', async (request) => {
    const { startDate, endDate } = timeseriesSchema.parse(request.query);
    const result = await repo.getMonthlyTimeseries(startDate, endDate);
    return result.rows;
  });

  // GET /api/analytics/entity-concentration
  app.get('/entity-concentration', async (request) => {
    const { limit } = z.object({ limit: z.coerce.number().default(20) }).parse(request.query);
    const result = await repo.getEntityConcentration(limit);
    return result.rows;
  });

  // GET /api/analytics/spending-by-district
  app.get('/spending-by-district', async () => {
    const result = await repo.getSpendingByDistrict();
    return result.rows;
  });

  // GET /api/analytics/spending-by-municipality?district=Lisboa
  app.get('/spending-by-municipality', async (request) => {
    const { district } = z.object({ district: z.string().optional() }).parse(request.query);
    const result = await repo.getSpendingByMunicipality(district);
    return result.rows;
  });

  // GET /api/analytics/filters (available years and districts for filter dropdowns)
  app.get('/filters', async () => {
    const [years, districts] = await Promise.all([
      repo.getAvailableYears(),
      repo.getAvailableDistricts(),
    ]);
    return {
      years: years.rows.map((r) => r.year),
      districts: districts.rows,
    };
  });

  // GET /api/analytics/governments
  app.get('/governments', async () => {
    return getAllGovernments();
  });

  // GET /api/analytics/government/:year
  app.get<{ Params: { year: string } }>('/government/:year', async (request) => {
    const year = parseInt(request.params.year, 10);
    return getGovernmentForYear(year);
  });
};
