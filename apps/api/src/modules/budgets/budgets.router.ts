import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import * as budgetRepo from './budgets.repository.js';

export const budgetsRouter: FastifyPluginAsync = async (app) => {
  // GET /api/budgets/summary?year=2024
  app.get('/summary', async (request) => {
    const { year } = z.object({ year: z.coerce.number().optional() }).parse(request.query);
    return budgetRepo.getBudgetSummary(year);
  });

  // GET /api/budgets/expenditure/functional?year=2024&month=12
  app.get('/expenditure/functional', async (request) => {
    const { year, month } = z.object({
      year: z.coerce.number().optional(),
      month: z.coerce.number().optional(),
    }).parse(request.query);
    return budgetRepo.getExpenditureByFunction(year, month);
  });

  // GET /api/budgets/expenditure/economic?year=2024&month=12
  app.get('/expenditure/economic', async (request) => {
    const { year, month } = z.object({
      year: z.coerce.number().optional(),
      month: z.coerce.number().optional(),
    }).parse(request.query);
    return budgetRepo.getExpenditureByEconomic(year, month);
  });

  // GET /api/budgets/revenue?year=2024&month=12
  app.get('/revenue', async (request) => {
    const { year, month } = z.object({
      year: z.coerce.number().optional(),
      month: z.coerce.number().optional(),
    }).parse(request.query);
    return budgetRepo.getRevenueByEconomic(year, month);
  });

  // GET /api/budgets/timeseries?startYear=2021&endYear=2025
  app.get('/timeseries', async (request) => {
    const { startYear, endYear } = z.object({
      startYear: z.coerce.number().optional(),
      endYear: z.coerce.number().optional(),
    }).parse(request.query);
    return budgetRepo.getBudgetTimeseries(startYear, endYear);
  });

  // GET /api/budgets/filters
  app.get('/filters', async () => {
    return budgetRepo.getBudgetFilters();
  });

  // GET /api/budgets/consolidated — Eurostat: saldo oficial das Administrações Públicas
  app.get('/consolidated', async () => {
    return budgetRepo.getConsolidatedBalance();
  });

  // GET /api/budgets/revenue/detail?year=2025&month=12
  app.get('/revenue/detail', async (request) => {
    const { year, month } = z.object({
      year: z.coerce.number().optional(),
      month: z.coerce.number().optional(),
    }).parse(request.query);
    return budgetRepo.getRevenueDetail(year, month);
  });
};
