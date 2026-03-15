'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { DistrictSpending, MunicipalitySpending, Government } from '@/lib/api-client';

const PortugalMap = dynamic(() => import('@/components/map/PortugalMap'), { ssr: false });

interface Props {
  districtData: DistrictSpending[];
  municipalityData: MunicipalitySpending[];
  governments: Government[];
  initialDistrict: string | null;
}

export default function MapClient({ districtData, municipalityData, governments, initialDistrict }: Props) {
  const router = useRouter();
  const [selectedDistrict, setSelectedDistrict] = useState<string | null>(initialDistrict);

  const handleDistrictClick = (district: string) => {
    setSelectedDistrict(district === selectedDistrict ? null : district);
  };

  const handleMunicipalityClick = (district: string, municipality: string) => {
    router.push(`/contratacao/contratos?district=${encodeURIComponent(district)}&municipality=${encodeURIComponent(municipality)}`);
  };

  // Current selection data
  const selectedData = selectedDistrict
    ? municipalityData
        .filter((m) => m.district === selectedDistrict)
        .sort((a, b) => b.total_value - a.total_value)
    : districtData.sort((a, b) => b.total_value - a.total_value);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <PortugalMap
          districtData={districtData}
          municipalityData={municipalityData}
          onDistrictClick={handleDistrictClick}
          onMunicipalityClick={handleMunicipalityClick}
          selectedDistrict={selectedDistrict}
        />
      </div>

      <div className="space-y-4">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => setSelectedDistrict(null)}
            className={`${selectedDistrict ? 'text-blue-600 hover:underline' : 'font-semibold text-gray-900'}`}
          >
            Portugal
          </button>
          {selectedDistrict && (
            <>
              <span className="text-gray-400">/</span>
              <span className="font-semibold text-gray-900">{selectedDistrict}</span>
            </>
          )}
        </div>

        {/* Government info */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <p className="text-xs font-medium uppercase text-gray-400">Governo Actual</p>
          <p className="mt-1 font-semibold">{governments[governments.length - 1]?.pm}</p>
          <p className="text-sm text-gray-500">{governments[governments.length - 1]?.party}</p>
        </div>

        {/* Ranking */}
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold text-gray-700">
            {selectedDistrict ? `Concelhos em ${selectedDistrict}` : 'Despesa por Distrito'}
          </h3>
          <div className="max-h-[400px] space-y-2 overflow-y-auto">
            {selectedData.map((item, i) => {
              const name = 'municipality' in item
                ? (item as MunicipalitySpending).municipality
                : (item as DistrictSpending).district;
              const maxVal = selectedData[0]?.total_value ?? 1;
              const pct = (item.total_value / maxVal) * 100;

              return (
                <button
                  key={name}
                  onClick={() => {
                    if ('municipality' in item) {
                      const m = item as MunicipalitySpending;
                      handleMunicipalityClick(m.district, m.municipality);
                    } else {
                      handleDistrictClick((item as DistrictSpending).district);
                    }
                  }}
                  className="group w-full text-left"
                >
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium group-hover:text-blue-600">
                      <span className="mr-2 text-gray-400">{i + 1}.</span>
                      {name}
                    </span>
                    <span className="text-xs text-gray-500">{formatCurrency(item.total_value)}</span>
                  </div>
                  <div className="mt-1 h-1.5 w-full rounded-full bg-gray-100">
                    <div
                      className="h-1.5 rounded-full bg-blue-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
