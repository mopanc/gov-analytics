'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatCurrency, formatNumber, formatCompactCurrency } from '@/lib/format';
import type { DistrictSpending, Government } from '@/lib/api-client';

interface GeoJSON {
  type: 'FeatureCollection';
  features: Array<{
    type: 'Feature';
    properties: { district: string; municipality: string };
    geometry: unknown;
  }>;
}

const DISTRICT_NAME_MAP: Record<string, string> = {
  'Azores': 'Região Autónoma dos Açores',
  'Madeira': 'Região Autónoma da Madeira',
  'Bragança': 'Braganca',
};

function normalizeDistrict(geoName: string): string {
  return DISTRICT_NAME_MAP[geoName] ?? geoName;
}

function getColor(value: number, max: number): string {
  const ratio = Math.min(value / max, 1);
  return `hsl(220, 70%, ${95 - ratio * 50}%)`;
}

// Bounds for each region (tight to territory)
const CONTINENTAL_BOUNDS: L.LatLngBoundsExpression = [[36.95, -9.55], [42.16, -6.15]];
const AZORES_BOUNDS: L.LatLngBoundsExpression = [[36.92, -31.28], [39.73, -24.75]];
const MADEIRA_BOUNDS: L.LatLngBoundsExpression = [[32.38, -17.27], [33.13, -16.25]];

const AZORES_DISTRICTS = ['Azores'];
const MADEIRA_DISTRICTS = ['Madeira'];

function isIslandDistrict(geoDistrict: string): boolean {
  return AZORES_DISTRICTS.includes(geoDistrict) || MADEIRA_DISTRICTS.includes(geoDistrict);
}

interface MapInstanceConfig {
  ref: React.RefObject<HTMLDivElement | null>;
  bounds: L.LatLngBoundsExpression;
  filter: (geoDistrict: string) => boolean;
}

interface HomepageMapClientProps {
  districtData: DistrictSpending[];
  governments: Government[];
}

// ─── District Detail Modal ───

function DistrictModal({
  data,
  allDistricts,
  government,
  onClose,
}: {
  data: DistrictSpending;
  allDistricts: DistrictSpending[];
  government: Government | null;
  onClose: () => void;
}) {
  const totalNational = allDistricts.reduce((s, d) => s + d.total_value, 0);
  const pctNational = totalNational > 0 ? ((data.total_value / totalNational) * 100).toFixed(1) : '0';
  const directAwardPct = data.total_contracts > 0
    ? ((data.direct_awards / data.total_contracts) * 100).toFixed(0)
    : '0';
  const directPctNum = Number(directAwardPct);

  // Rank among all districts
  const sorted = [...allDistricts].sort((a, b) => b.total_value - a.total_value);
  const rank = sorted.findIndex((d) => d.district === data.district) + 1;

  // Health color based on direct award percentage
  const healthColor = directPctNum > 80 ? 'red' : directPctNum > 60 ? 'amber' : 'green';
  const healthBg = { red: 'bg-red-50 border-red-200', amber: 'bg-amber-50 border-amber-200', green: 'bg-green-50 border-green-200' }[healthColor];
  const healthText = { red: 'text-red-700', amber: 'text-amber-700', green: 'text-green-700' }[healthColor];
  const healthLabel = { red: 'Alta concentracao', amber: 'Moderada', green: 'Competitivo' }[healthColor];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/40 backdrop-blur-sm" style={{ zIndex: 999 }} onClick={onClose} />

      {/* Modal */}
      <div className="fixed inset-0 flex items-center justify-center p-4" style={{ zIndex: 999 }} onClick={onClose}>
        <div
          className="w-full max-w-lg overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-800 to-slate-700 px-6 py-5">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Distrito</p>
                <h2 className="mt-1 text-2xl font-bold text-white">{data.district}</h2>
                <p className="mt-0.5 text-sm text-slate-400">
                  #{rank} em despesa publica nacional &middot; {pctNational}% do total
                </p>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-600 hover:text-white"
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-3 px-6 py-5">
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3">
              <p className="text-xs font-medium text-gray-500">Despesa Total</p>
              <p className="mt-1 text-lg font-bold text-gray-900">{formatCompactCurrency(data.total_value)}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-medium text-gray-500">Contratos</p>
              <p className="mt-1 text-lg font-bold text-gray-900">{formatNumber(data.total_contracts)}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-medium text-gray-500">Fornecedores</p>
              <p className="mt-1 text-lg font-bold text-gray-900">{formatNumber(data.unique_suppliers)}</p>
            </div>
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-3">
              <p className="text-xs font-medium text-gray-500">Valor Medio</p>
              <p className="mt-1 text-lg font-bold text-gray-900">{formatCurrency(data.avg_value)}</p>
            </div>
          </div>

          {/* Health indicator */}
          <div className="px-6 pb-4">
            <div className={`flex items-center justify-between rounded-lg border p-4 ${healthBg}`}>
              <div>
                <p className="text-xs font-medium text-gray-500">Ajustes Directos</p>
                <p className={`mt-0.5 text-2xl font-bold ${healthText}`}>{directAwardPct}%</p>
              </div>
              <div className="text-right">
                <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${healthText} ${healthBg}`}>
                  {healthLabel}
                </span>
                <p className="mt-1 text-xs text-gray-400">
                  {formatNumber(data.direct_awards)} de {formatNumber(data.total_contracts)}
                </p>
              </div>
            </div>
          </div>

          {/* Government */}
          {government && (
            <div className="border-t border-gray-100 px-6 py-4">
              <p className="text-xs font-medium uppercase tracking-wider text-gray-400">Governo Actual</p>
              <p className="mt-1 text-sm font-semibold text-gray-900">{government.pm}</p>
              <p className="text-xs text-gray-500">{government.party}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 border-t border-gray-100 px-6 py-4">
            <Link
              href={`/contratacao/mapa?district=${encodeURIComponent(data.district)}`}
              className="flex-1 rounded-lg bg-blue-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-blue-700"
            >
              Ver concelhos
            </Link>
            <Link
              href={`/contratacao/contratos?district=${encodeURIComponent(data.district)}`}
              className="flex-1 rounded-lg border border-gray-200 px-4 py-2 text-center text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Ver contratos
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Map Component ───

export default function HomepageMapClient({ districtData, governments }: HomepageMapClientProps) {
  const [geojson, setGeojson] = useState<GeoJSON | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: string } | null>(null);
  const [selectedDistrict, setSelectedDistrict] = useState<DistrictSpending | null>(null);

  const continentalRef = useRef<HTMLDivElement>(null);
  const azoresRef = useRef<HTMLDivElement>(null);
  const madeiraRef = useRef<HTMLDivElement>(null);
  const mapsRef = useRef<L.Map[]>([]);

  const districtMap = new Map(districtData.map((d) => [d.district, d]));
  const maxValue = Math.max(...districtData.map((d) => d.total_value), 1);
  const currentGov = governments.length > 0 ? governments[governments.length - 1] : null;

  useEffect(() => {
    fetch('/concelhos.geojson')
      .then((r) => r.json())
      .then(setGeojson);
  }, []);

  useEffect(() => {
    mapsRef.current.forEach((m) => m.remove());
    mapsRef.current = [];

    if (!geojson) return;
    if (!continentalRef.current || !azoresRef.current || !madeiraRef.current) return;

    const configs: MapInstanceConfig[] = [
      { ref: continentalRef, bounds: CONTINENTAL_BOUNDS, filter: (d) => !isIslandDistrict(d) },
      { ref: azoresRef, bounds: AZORES_BOUNDS, filter: (d) => AZORES_DISTRICTS.includes(d) },
      { ref: madeiraRef, bounds: MADEIRA_BOUNDS, filter: (d) => MADEIRA_DISTRICTS.includes(d) },
    ];

    for (const config of configs) {
      if (!config.ref.current) continue;

      const map = L.map(config.ref.current, {
        zoomControl: false,
        scrollWheelZoom: false,
        dragging: false,
        doubleClickZoom: false,
        touchZoom: false,
        boxZoom: false,
        keyboard: false,
        attributionControl: false,
        zoomSnap: 0,
      });

      map.fitBounds(config.bounds, { animate: false, padding: [2, 2] });

      const filtered: GeoJSON = {
        type: 'FeatureCollection',
        features: geojson.features.filter((f) => config.filter(f.properties.district)),
      };

      L.geoJSON(filtered as never, {
        style: (feature) => {
          if (!feature) return {};
          const props = feature.properties as { district: string };
          const distName = normalizeDistrict(props.district);
          const dist = districtMap.get(distName);
          const value = dist?.total_value ?? 0;
          return {
            fillColor: getColor(value, maxValue),
            fillOpacity: 0.85,
            color: '#ffffff',
            weight: 1,
          };
        },
        onEachFeature: (feature, layer) => {
          const props = feature.properties as { district: string };
          const distName = normalizeDistrict(props.district);

          layer.on('mouseover', (e) => {
            (e.target as L.Path).setStyle({ weight: 2, color: '#3b82f6' });
            const dist = districtMap.get(distName);
            const content = `<strong>${distName}</strong><br/>` +
              (dist
                ? `${formatNumber(dist.total_contracts)} contratos<br/>${formatCurrency(dist.total_value)}`
                : 'Sem dados');
            const { clientX: x, clientY: y } = e.originalEvent;
            setTooltip({ x, y, content });
          });

          layer.on('mousemove', (e) => {
            const { clientX: x, clientY: y } = e.originalEvent;
            setTooltip((prev) => prev ? { ...prev, x, y } : null);
          });

          layer.on('mouseout', (e) => {
            const dist = districtMap.get(distName);
            const value = dist?.total_value ?? 0;
            (e.target as L.Path).setStyle({
              fillColor: getColor(value, maxValue),
              fillOpacity: 0.85,
              color: '#ffffff',
              weight: 1,
            });
            setTooltip(null);
          });

          layer.on('click', () => {
            const dist = districtMap.get(distName);
            if (dist) {
              setSelectedDistrict(dist);
              setTooltip(null);
            }
          });
        },
      }).addTo(map);

      mapsRef.current.push(map);
    }

    return () => {
      mapsRef.current.forEach((m) => m.remove());
      mapsRef.current = [];
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geojson]);

  return (
    <div className="relative">
      <div className="flex gap-3" style={{ height: 580 }}>
        <div className="flex-1 overflow-hidden rounded-lg bg-slate-50">
          <div ref={continentalRef} className="h-full w-full" style={{ background: '#f8fafc' }} />
        </div>

        <div className="flex w-48 flex-col gap-3 sm:w-56">
          <div className="flex-1 overflow-hidden rounded-lg bg-slate-50">
            <p className="px-2 pt-1.5 text-xs font-medium text-gray-400">Acores</p>
            <div ref={azoresRef} className="h-[calc(100%-22px)] w-full" style={{ background: '#f8fafc' }} />
          </div>
          <div className="flex-1 overflow-hidden rounded-lg bg-slate-50">
            <p className="px-2 pt-1.5 text-xs font-medium text-gray-400">Madeira</p>
            <div ref={madeiraRef} className="h-[calc(100%-22px)] w-full" style={{ background: '#f8fafc' }} />
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="pointer-events-none fixed z-[1000] rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
          dangerouslySetInnerHTML={{ __html: tooltip.content }}
        />
      )}

      {/* District Modal (portal to body to escape stacking context) */}
      {selectedDistrict && createPortal(
        <DistrictModal
          data={selectedDistrict}
          allDistricts={districtData}
          government={currentGov}
          onClose={() => setSelectedDistrict(null)}
        />,
        document.body,
      )}
    </div>
  );
}
