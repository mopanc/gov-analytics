import Link from 'next/link';
import { getSuppliers } from '@/lib/api-client';
import type { PaginatedResponse, Supplier } from '@gov/shared-types';

interface Props {
  searchParams: Promise<{ page?: string; search?: string }>;
}

export default async function SuppliersPage({ searchParams }: Props) {
  const params = await searchParams;
  const page = params.page ?? '1';

  let result: PaginatedResponse<Supplier>;
  try {
    result = await getSuppliers({
      page,
      limit: '25',
      ...(params.search && { search: params.search }),
    });
  } catch {
    return (
      <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-6">
        <p className="text-yellow-800">API indisponivel.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Fornecedores</h1>
        <p className="mt-1 text-sm text-gray-500">
          {result.pagination.total.toLocaleString('pt-PT')} fornecedores registados
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-gray-50 text-gray-500">
            <tr>
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">NIF</th>
              <th className="px-4 py-3">Pais</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {result.data.map((s) => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">
                  <Link href={`/contratacao/fornecedores/${s.id}`} className="text-blue-600 hover:underline">
                    {s.name}
                  </Link>
                </td>
                <td className="px-4 py-3 font-mono text-xs text-gray-500">{s.nif}</td>
                <td className="px-4 py-3 text-gray-500">{s.country}</td>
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
                href={`/contratacao/fornecedores?page=${result.pagination.page - 1}`}
                className="rounded border px-3 py-1 text-sm hover:bg-gray-50"
              >
                Anterior
              </Link>
            )}
            {result.pagination.page < result.pagination.totalPages && (
              <Link
                href={`/contratacao/fornecedores?page=${result.pagination.page + 1}`}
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
