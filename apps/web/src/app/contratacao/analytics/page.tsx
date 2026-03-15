import { Suspense } from 'react';
import { getGovernments, getFilters } from '@/lib/api-client';
import ExplorerClient from './ExplorerClient';

export const metadata = {
  title: 'Analytics Contratacao - GOV.analytics',
  description: 'Explore despesa publica por governo, regiao, tipo e fornecedor',
};

export default async function ContratacaoAnalyticsPage() {
  try {
    const [governments, filtersData] = await Promise.all([
      getGovernments(),
      getFilters(),
    ]);

    return (
      <div>
        <h1 className="mb-6 text-2xl font-bold">Analytics de Contratacao Publica</h1>
        <Suspense fallback={<div className="text-sm text-gray-400">A carregar explorador...</div>}>
          <ExplorerClient governments={governments} filtersData={filtersData} />
        </Suspense>
      </div>
    );
  } catch {
    return (
      <div className="rounded-lg bg-red-50 p-8 text-center">
        <p className="text-red-600">
          Erro ao carregar o explorador. Verifique que o servidor API esta a correr.
        </p>
      </div>
    );
  }
}
