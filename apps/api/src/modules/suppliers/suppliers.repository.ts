import { db } from '../../config/database.js';
import { paginate, type PaginationParams } from '../../api/middleware/pagination.js';

export interface SupplierFilters {
  search?: string;
  country?: string;
}

export async function findSuppliers(filters: SupplierFilters, pagination: PaginationParams) {
  let query = db.selectFrom('public.suppliers as s').selectAll('s');

  if (filters.search) {
    query = query.where('s.name', 'ilike', `%${filters.search}%`);
  }
  if (filters.country) {
    query = query.where('s.country', '=', filters.country);
  }

  const { limit, offset } = paginate(pagination);

  const [data, countResult] = await Promise.all([
    query.orderBy('s.name', 'asc').limit(limit).offset(offset).execute(),
    db
      .selectFrom('public.suppliers as s')
      .$call((qb) => {
        let q = qb;
        if (filters.search) q = q.where('s.name', 'ilike', `%${filters.search}%`);
        if (filters.country) q = q.where('s.country', '=', filters.country);
        return q;
      })
      .select(db.fn.countAll<number>().as('count'))
      .executeTakeFirstOrThrow(),
  ]);

  return { data, total: Number(countResult.count) };
}

export async function findSupplierById(id: string) {
  return db
    .selectFrom('public.suppliers')
    .selectAll()
    .where('id', '=', id)
    .executeTakeFirst();
}

export async function findSupplierContracts(supplierId: string, pagination: PaginationParams) {
  const { limit, offset } = paginate(pagination);

  const [data, countResult] = await Promise.all([
    db
      .selectFrom('public.contract_suppliers as cs')
      .innerJoin('public.contracts as c', 'c.id', 'cs.contract_id')
      .innerJoin('public.entities as e', 'e.id', 'c.entity_id')
      .select([
        'c.id',
        'c.description',
        'c.contract_price',
        'c.signing_date',
        'c.procedure_type',
        'e.name as entity_name',
        'cs.role',
        'cs.awarded_price',
      ])
      .where('cs.supplier_id', '=', supplierId)
      .orderBy('c.signing_date', 'desc')
      .limit(limit)
      .offset(offset)
      .execute(),
    db
      .selectFrom('public.contract_suppliers')
      .where('supplier_id', '=', supplierId)
      .select(db.fn.countAll<number>().as('count'))
      .executeTakeFirstOrThrow(),
  ]);

  return { data, total: Number(countResult.count) };
}
