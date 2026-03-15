import { db } from '../../config/database.js';
import { paginate, type PaginationParams } from '../../api/middleware/pagination.js';

export interface ContractFilters {
  year?: number;
  entityId?: string;
  procedureType?: string;
  contractType?: string;
  district?: string;
  municipality?: string;
  search?: string;
}

function applyFilters<T extends { where: (...args: unknown[]) => T }>(
  query: T,
  filters: ContractFilters,
  prefix = 'c',
): T {
  if (filters.year) query = query.where(`${prefix}.year` as never, '=' as never, filters.year as never);
  if (filters.entityId) query = query.where(`${prefix}.entity_id` as never, '=' as never, filters.entityId as never);
  if (filters.procedureType) query = query.where(`${prefix}.procedure_type` as never, '=' as never, filters.procedureType as never);
  if (filters.contractType) query = query.where(`${prefix}.contract_type` as never, '=' as never, filters.contractType as never);
  if (filters.district) query = query.where(`${prefix}.district` as never, '=' as never, filters.district as never);
  if (filters.municipality) query = query.where(`${prefix}.municipality` as never, '=' as never, filters.municipality as never);
  if (filters.search) query = query.where(`${prefix}.description` as never, 'ilike' as never, `%${filters.search}%` as never);
  return query;
}

export async function findContracts(filters: ContractFilters, pagination: PaginationParams) {
  let query = db
    .selectFrom('public.contracts as c')
    .innerJoin('public.entities as e', 'e.id', 'c.entity_id')
    .select([
      'c.id',
      'c.source_id',
      'c.contract_type',
      'c.procedure_type',
      'c.description',
      'c.signing_date',
      'c.initial_price',
      'c.contract_price',
      'c.cpv_code',
      'c.year',
      'c.district',
      'c.municipality',
      'e.name as entity_name',
      'e.nif as entity_nif',
    ]);

  query = applyFilters(query, filters);

  const { limit, offset } = paginate(pagination);

  let countQuery = db.selectFrom('public.contracts as c');
  countQuery = applyFilters(countQuery, filters);

  const [data, countResult] = await Promise.all([
    query.orderBy('c.signing_date', 'desc').limit(limit).offset(offset).execute(),
    countQuery
      .select(db.fn.countAll<number>().as('count'))
      .executeTakeFirstOrThrow(),
  ]);

  return { data, total: Number(countResult.count) };
}

export async function findContractById(id: string) {
  return db
    .selectFrom('public.contracts as c')
    .innerJoin('public.entities as e', 'e.id', 'c.entity_id')
    .select([
      'c.id',
      'c.source_id',
      'c.contract_type',
      'c.procedure_type',
      'c.description',
      'c.signing_date',
      'c.publication_date',
      'c.close_date',
      'c.execution_deadline',
      'c.execution_place',
      'c.district',
      'c.municipality',
      'c.cpv_code',
      'c.initial_price',
      'c.contract_price',
      'c.base_price',
      'c.effective_price',
      'c.announcement_id',
      'c.contract_fundamentation',
      'c.is_centralized',
      'c.year',
      'e.id as entity_id',
      'e.name as entity_name',
      'e.nif as entity_nif',
    ])
    .where('c.id', '=', id)
    .executeTakeFirst();
}

export async function findContractSuppliers(contractId: string) {
  return db
    .selectFrom('public.contract_suppliers as cs')
    .innerJoin('public.suppliers as s', 's.id', 'cs.supplier_id')
    .select(['s.id', 's.nif', 's.name', 's.country', 'cs.role', 'cs.awarded_price'])
    .where('cs.contract_id', '=', contractId)
    .execute();
}
