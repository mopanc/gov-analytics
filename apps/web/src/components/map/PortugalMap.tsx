'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { DistrictSpending, MunicipalitySpending } from '@/lib/api-client';

interface GeoFeature {
  type: 'Feature';
  properties: { district: string; municipality: string };
  geometry: unknown;
}

interface GeoJSON {
  type: 'FeatureCollection';
  features: GeoFeature[];
}

interface Props {
  districtData: DistrictSpending[];
  municipalityData: MunicipalitySpending[];
  onDistrictClick?: (district: string) => void;
  onMunicipalityClick?: (district: string, municipality: string) => void;
  selectedDistrict?: string | null;
}

// Normalize GeoJSON district names to match database names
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
  const hue = 220; // blue
  const lightness = 95 - ratio * 50;
  return `hsl(${hue}, 70%, ${lightness}%)`;
}

export default function PortugalMap({
  districtData,
  municipalityData,
  onDistrictClick,
  onMunicipalityClick,
  selectedDistrict,
}: Props) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletMap = useRef<L.Map | null>(null);
  const geoLayer = useRef<L.GeoJSON | null>(null);
  const [geojson, setGeojson] = useState<GeoJSON | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number; content: string } | null>(null);

  // Load GeoJSON
  useEffect(() => {
    fetch('/concelhos.geojson')
      .then((r) => r.json())
      .then(setGeojson);
  }, []);

  // Build lookup maps
  const districtMap = new Map(districtData.map((d) => [d.district, d]));
  const municipalityMap = new Map(
    municipalityData.map((m) => [`${m.district}|${m.municipality}`, m]),
  );

  const maxDistrictValue = Math.max(...districtData.map((d) => d.total_value), 1);
  const maxMuniValue = Math.max(...municipalityData.map((m) => m.total_value), 1);

  // Initialize map
  useEffect(() => {
    if (!mapRef.current || leafletMap.current) return;

    leafletMap.current = L.map(mapRef.current, {
      center: [39.5, -8],
      zoom: 7,
      zoomControl: true,
      scrollWheelZoom: true,
      attributionControl: false,
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png').addTo(
      leafletMap.current,
    );

    return () => {
      leafletMap.current?.remove();
      leafletMap.current = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Render GeoJSON layer
  useEffect(() => {
    if (!leafletMap.current || !geojson) return;

    if (geoLayer.current) {
      geoLayer.current.remove();
    }

    geoLayer.current = L.geoJSON(geojson as never, {
      style: (feature) => {
        if (!feature) return {};
        const props = feature.properties as { district: string; municipality: string };
        const distName = normalizeDistrict(props.district);
        let value = 0;
        let max = maxDistrictValue;

        if (selectedDistrict) {
          const key = `${distName}|${props.municipality}`;
          const muni = municipalityMap.get(key);
          value = muni?.total_value ?? 0;
          max = maxMuniValue;

          if (distName !== selectedDistrict) {
            return {
              fillColor: '#f3f4f6',
              fillOpacity: 0.3,
              color: '#d1d5db',
              weight: 0.5,
            };
          }
        } else {
          const dist = districtMap.get(distName);
          value = dist?.total_value ?? 0;
        }

        return {
          fillColor: getColor(value, max),
          fillOpacity: 0.8,
          color: '#ffffff',
          weight: 1,
        };
      },
      onEachFeature: (feature, layer) => {
        const props = feature.properties as { district: string; municipality: string };
        const distName = normalizeDistrict(props.district);

        layer.on('mouseover', (e) => {
          const l = e.target as L.Path;
          l.setStyle({ weight: 2, color: '#3b82f6' });

          let content = '';
          if (selectedDistrict && distName === selectedDistrict) {
            const key = `${distName}|${props.municipality}`;
            const muni = municipalityMap.get(key);
            content = `<strong>${props.municipality}</strong><br/>` +
              (muni ? `${formatNumber(muni.total_contracts)} contratos<br/>${formatCurrency(muni.total_value)}` : 'Sem dados');
          } else {
            const dist = districtMap.get(distName);
            content = `<strong>${distName}</strong><br/>` +
              (dist ? `${formatNumber(dist.total_contracts)} contratos<br/>${formatCurrency(dist.total_value)}` : 'Sem dados');
          }

          const { clientX: x, clientY: y } = e.originalEvent;
          setTooltip({ x, y, content });
        });

        layer.on('mouseout', (e) => {
          geoLayer.current?.resetStyle(e.target as L.Path);
          setTooltip(null);
        });

        layer.on('click', () => {
          if (selectedDistrict && distName === selectedDistrict) {
            onMunicipalityClick?.(distName, props.municipality);
          } else {
            onDistrictClick?.(distName);
          }
        });
      },
    }).addTo(leafletMap.current);

  }, [geojson, districtData, municipalityData, selectedDistrict, districtMap, municipalityMap, maxDistrictValue, maxMuniValue, onDistrictClick, onMunicipalityClick]);

  return (
    <div className="relative">
      <div ref={mapRef} className="h-[600px] w-full rounded-lg border border-gray-200" />
      {tooltip && (
        <div
          className="pointer-events-none fixed z-[1000] rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm shadow-lg"
          style={{ left: tooltip.x + 12, top: tooltip.y - 10 }}
          dangerouslySetInnerHTML={{ __html: tooltip.content }}
        />
      )}
    </div>
  );
}
