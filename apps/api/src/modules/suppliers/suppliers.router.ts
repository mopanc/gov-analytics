import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { paginationSchema, paginatedResponse } from '../../api/middleware/pagination.js';
import { NotFoundError } from '../../shared/errors.js';
import * as repo from './suppliers.repository.js';

const filtersSchema = z.object({
  search: z.string().optional(),
  country: z.string().optional(),
});

export const suppliersRouter: FastifyPluginAsync = async (app) => {
  // GET /api/suppliers
  app.get('/', async (request) => {
    const filters = filtersSchema.parse(request.query);
    const pagination = paginationSchema.parse(request.query);
    const { data, total } = await repo.findSuppliers(filters, pagination);
    return paginatedResponse(data, total, pagination);
  });

  // GET /api/suppliers/:id
  app.get<{ Params: { id: string } }>('/:id', async (request) => {
    const supplier = await repo.findSupplierById(request.params.id);
    if (!supplier) throw new NotFoundError('Supplier', request.params.id);
    return supplier;
  });

  // GET /api/suppliers/:id/contracts
  app.get<{ Params: { id: string } }>('/:id/contracts', async (request) => {
    const pagination = paginationSchema.parse(request.query);
    const { data, total } = await repo.findSupplierContracts(request.params.id, pagination);
    return paginatedResponse(data, total, pagination);
  });
};
