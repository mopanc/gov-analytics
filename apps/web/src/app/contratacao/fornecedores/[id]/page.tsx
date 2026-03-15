import Link from 'next/link';
import { getSupplier, getSupplierContracts } from '@/lib/api-client';
import { formatCurrency, formatDate, formatProcedureType } from '@/lib/format';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function SupplierDetailPage({ params }: Props) {
  const { id } = await params;

  let supplier;
  let contracts;
  try {
    [supplier, contracts] = await Promise.all([
      getSupplier(id),
      getSupplierContracts(id, { limit: '50' }),
    ]);
  } catch {
    notFound();
  }

  if (!supplier) notFound();

  const totalValue = contracts.data.reduce((sum, c) => sum + Number(c.contract_price), 0);

  return (
    <div className="space-y-6">
      <div>
        <Link href="/contratacao/fornecedores" className="text-sm text-blue-600 hover:underline">
          &larr; Voltar aos fornecedores
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{supplier.name}</h1>
        <p className="mt-1 font-mono text-sm text-gray-500">NIF: {supplier.nif} &middot; {supplier.country}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Total de Contratos</p>
          <p className="mt-1 text-2xl font-semibold">{contracts.pagination.total}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Valor Total</p>
          <p className="mt-1 text-2xl font-semibold">{formatCurrency(totalValue)}</p>
        </div>
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <p className="text-sm text-gray-500">Valor Medio</p>
          <p className="mt-1 text-2xl font-semibold">
            {contracts.pagination.total > 0 ? formatCurrency(totalValue / contracts.pagination.total) : '\u2014'}
          </p>
        </div>
      </div>

      {/* Contracts list */}
      <div className="rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Contratos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b text-gray-500">
              <tr>
                <th className="pb-2 pr-4">Data</th>
                <th className="pb-2 pr-4">Entidade</th>
                <th className="pb-2 pr-4">Descricao</th>
                <th className="pb-2 pr-4">Procedimento</th>
                <th className="pb-2 text-right">Valor</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {contracts.data.map((c) => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="whitespace-nowrap py-2 pr-4 text-gray-500">
                    {formatDate(c.signing_date)}
                  </td>
                  <td className="py-2 pr-4">{c.entity_name}</td>
                  <td className="max-w-xs truncate py-2 pr-4">
                    <Link href={`/contratacao/contratos/${c.id}`} className="text-blue-600 hover:underline">
                      {c.description ?? '\u2014'}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap py-2 pr-4 text-gray-500">
                    {formatProcedureType(c.procedure_type)}
                  </td>
                  <td className="whitespace-nowrap py-2 text-right font-medium">
                    {formatCurrency(Number(c.contract_price))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {contracts.pagination.total > 50 && (
          <p className="mt-4 text-sm text-gray-500">
            A mostrar 50 de {contracts.pagination.total} contratos.
          </p>
        )}
      </div>
    </div>
  );
}
