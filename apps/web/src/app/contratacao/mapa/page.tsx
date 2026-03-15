import { getSpendingByDistrict, getSpendingByMunicipality, getGovernments } from '@/lib/api-client';
import MapClient from './MapClient';

export const metadata = {
  title: 'Mapa - GOV.analytics',
  description: 'Mapa interativo da despesa publica por distrito e concelho',
};

interface Props {
  searchParams: Promise<{ district?: string }>;
}

export default async function MapPage({ searchParams }: Props) {
  const params = await searchParams;

  const [districtData, municipalityData, governments] = await Promise.all([
    getSpendingByDistrict(),
    getSpendingByMunicipality(),
    getGovernments(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mapa de Despesa Publica</h1>
        <p className="mt-1 text-sm text-gray-500">
          Clique num distrito para ver os concelhos. Clique num concelho para ver os contratos.
        </p>
      </div>

      <MapClient
        districtData={districtData}
        municipalityData={municipalityData}
        governments={governments}
        initialDistrict={params.district ?? null}
      />
    </div>
  );
}
