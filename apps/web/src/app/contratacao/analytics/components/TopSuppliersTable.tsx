'use client';

import type { ExplorerTopSupplier } from '@gov/shared-types';
import { formatCurrency, formatNumber } from '@/lib/format';

interface TopSuppliersTableProps {
  data: ExplorerTopSupplier[];
  loading: boolean;
}

export default function TopSuppliersTable({ data, loading }: TopSuppliersTableProps) {
  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">A carregar...</p>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex h-72 items-center justify-center rounded-lg border bg-white p-4">
        <p className="text-sm text-gray-400">Sem dados</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border bg-white p-4">
      <h3 className="mb-4 text-sm font-semibold text-gray-700">Top 20 Fornecedores</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-gray-500">
              <th className="pb-2 pr-4">#</th>
              <th className="pb-2 pr-4">Fornecedor</th>
              <th className="pb-2 pr-4 text-right">Contratos</th>
              <th className="pb-2 pr-4 text-right">Valor Total</th>
              <th className="pb-2 text-right">Valor Medio</th>
            </tr>
          </thead>
          <tbody>
            {data.map((supplier, idx) => (
              <tr key={supplier.supplier_id} className="border-b border-gray-100 last:border-0">
                <td className="py-2 pr-4 text-gray-400">{idx + 1}</td>
                <td className="py-2 pr-4">
                  <a
                    href={`/contratacao/fornecedores/${supplier.supplier_id}`}
                    className="text-blue-600 hover:underline"
                  >
                    {supplier.name}
                  </a>
                  <span className="ml-2 text-xs text-gray-400">{supplier.nif}</span>
                </td>
                <td className="py-2 pr-4 text-right">{formatNumber(supplier.total_contracts)}</td>
                <td className="py-2 pr-4 text-right">{formatCurrency(supplier.total_value)}</td>
                <td className="py-2 text-right">{formatCurrency(supplier.avg_contract_value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
