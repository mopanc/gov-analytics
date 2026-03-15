'use client';

import dynamic from 'next/dynamic';
import type { DistrictSpending, Government } from '@/lib/api-client';

const HomepageMapClient = dynamic(() => import('./HomepageMapClient'), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center" style={{ height: 580 }}>
      <p className="text-sm text-gray-400">A carregar mapa...</p>
    </div>
  ),
});

interface HomepageMapProps {
  districtData: DistrictSpending[];
  governments: Government[];
}

export default function HomepageMap({ districtData, governments }: HomepageMapProps) {
  return <HomepageMapClient districtData={districtData} governments={governments} />;
}
