import Link from 'next/link';
import { getContracts } from '@/lib/api-client';
import { formatCurrency, formatDate, formatProcedureType } from '@/lib/format';
import type { PaginatedResponse, ContractSummary } from '@gov/shared-types';

interface Props {
  searchParams: Promise<{
    page?: string;
    year?: string;
    procedureType?: string;
    search?: string;
    district?: string;
    municipality?: string;
  }>;
}

function buildQueryString(params: Record<string, string | undefined>, overrides?: Record<string, string>): string {
  const qs = new URLSearchParams();
  const merged = { ...params, ...overrides };
  for (const [key, value] of Object.entries(merged)) {
    if (value) qs.set(key, value);
  }
  return qs.toString();
}

export default async function ContractsPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = params.page ?? '1';

  const apiParams: Record<string, string> = {
    page,
    limit: '25',
    ...(params.year && { year: params.year }),
    ...(params.procedureType && { procedureType: params.procedureType }),
    ...(params.search && { search: params.search }),
    ...(params.district && { district: params.district }),
    ...(params.municipality && { municipality: params.municipality }),
  };

  let result: PaginatedResponse<ContractSummary>;
  try {
    result = await getContracts(apiParams);
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <p className="text-yellow-800">API indisponivel.</p>
      </div>
    );
  }

  // Active filters for display
  const activeFilters: string[] = [];
  if (params.district) activeFilters.push(params.district);
  if (params.municipality) activeFilters.push(params.municipality);
  if (params.year) activeFilters.push(params.year);
  if (params.procedureType) activeFilters.push(params.procedureType);

  // Preserve filters in pagination links
  const paginationBase: Record<string, string | undefined> = {
    ...(params.year && { year: params.year }),
    ...(params.procedureType && { procedureType: params.procedureType }),
    ...(params.search && { search: params.search }),
    ...(params.district && { district: params.district }),
    ...(params.municipality && { municipality: params.municipality }),
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contratos Publicos</h1>
        <p className="mt-1 text-sm text-gray-500">
          {result.pagination.total.toLocaleString('pt-PT')} contratos encontrados
        </p>
      </div>

      {/* Active filters bar */}
      {activeFilters.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-gray-500">Filtros:</span>
          {params.district && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              {params.district}
            </span>
          )}
          {params.municipality && (
            <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              {params.municipality}
            </span>
          )}
          {params.year && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {params.year}
            </span>
          )}
          {params.procedureType && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-700">
              {formatProcedureType(params.procedureType)}
            </span>
          )}
          <Link
            href="/contratacao/contratos"
            className="text-xs text-gray-400 hover:text-gray-600 hover:underline"
          >
            Limpar filtros
          </Link>
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-500">
            <tr>
              <th className="px-4 py-3">Data</th>
              <th className="px-4 py-3">Entidade</th>
              <th className="px-4 py-3">Descricao</th>
              <th className="px-4 py-3">Procedimento</th>
              <th className="px-4 py-3 text-right">Valor</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {result.data.map((c) => (
              <tr key={c.id} className="hover:bg-gray-50">
                <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                  {formatDate(c.signing_date)}
                </td>
                <td className="px-4 py-3 font-medium">{c.entity_name}</td>
                <td className="max-w-xs truncate px-4 py-3">
                  <Link href={`/contratacao/contratos/${c.id}`} className="text-blue-600 hover:underline">
                    {c.description ?? '\u2014'}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-gray-500">
                  {formatProcedureType(c.procedure_type)}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right font-medium">
                  {formatCurrency(c.contract_price)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500">
            Pagina {result.pagination.page} de {result.pagination.totalPages}
          </p>
          <div className="flex gap-2">
            {result.pagination.page > 1 && (
              <Link
                href={`/contratacao/contratos?${buildQueryString(paginationBase, { page: String(result.pagination.page - 1) })}`}
                className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
              >
                Anterior
              </Link>
            )}
            {result.pagination.page < result.pagination.totalPages && (
              <Link
                href={`/contratacao/contratos?${buildQueryString(paginationBase, { page: String(result.pagination.page + 1) })}`}
                className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
              >
                Seguinte
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
