import type { FastifyPluginAsync } from 'fastify';
import { z } from 'zod';
import { paginationSchema, paginatedResponse } from '../../api/middleware/pagination.js';
import { NotFoundError } from '../../shared/errors.js';
import * as repo from './contracts.repository.js';

const filtersSchema = z.object({
  year: z.coerce.number().int().optional(),
  entityId: z.string().uuid().optional(),
  procedureType: z.string().optional(),
  contractType: z.string().optional(),
  district: z.string().optional(),
  municipality: z.string().optional(),
  search: z.string().optional(),
});

export const contractsRouter: FastifyPluginAsync = async (app) => {
  // GET /api/contracts
  app.get('/', async (request) => {
    const filters = filtersSchema.parse(request.query);
    const pagination = paginationSchema.parse(request.query);
    const { data, total } = await repo.findContracts(filters, pagination);
    return paginatedResponse(data, total, pagination);
  });

  // GET /api/contracts/:id
  app.get<{ Params: { id: string } }>('/:id', async (request) => {
    const contract = await repo.findContractById(request.params.id);
    if (!contract) throw new NotFoundError('Contract', request.params.id);

    const suppliers = await repo.findContractSuppliers(request.params.id);
    return { ...contract, suppliers };
  });
};
