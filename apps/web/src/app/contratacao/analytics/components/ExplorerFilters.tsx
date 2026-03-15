'use client';

import type { Government, FiltersData } from '@/lib/api-client';
import { formatGovernmentLabel } from '@/lib/format';

interface ExplorerFiltersProps {
  governments: Government[];
  filtersData: FiltersData;
  filters: {
    governmentNumber: string;
    year: string;
    district: string;
    contractType: string;
    procedureType: string;
  };
  onFilterChange: (key: string, value: string) => void;
  onReset: () => void;
}

const CONTRACT_TYPES = [
  { value: 'services', label: 'Serviços' },
  { value: 'goods', label: 'Bens' },
  { value: 'works', label: 'Obras' },
  { value: 'concession', label: 'Concessão' },
  { value: 'society', label: 'Sociedade' },
  { value: 'other', label: 'Outros' },
];

const PROCEDURE_TYPES = [
  { value: 'direct_award', label: 'Ajuste Directo' },
  { value: 'open_tender', label: 'Concurso Público' },
  { value: 'prior_consultation', label: 'Consulta Prévia' },
  { value: 'restricted_tender', label: 'Concurso Limitado' },
  { value: 'framework_agreement', label: 'Acordo-Quadro' },
  { value: 'negotiated', label: 'Negociação' },
  { value: 'competitive_dialogue', label: 'Diálogo Concorrencial' },
];

export default function ExplorerFilters({
  governments,
  filtersData,
  filters,
  onFilterChange,
  onReset,
}: ExplorerFiltersProps) {
  const hasActiveFilters = Object.values(filters).some((v) => v !== '');

  // Only show governments relevant to data (2012+, government 19+)
  const relevantGovernments = governments.filter((g) => g.number >= 15);

  return (
    <div className="flex flex-wrap items-center gap-3">
      <select
        value={filters.governmentNumber}
        onChange={(e) => onFilterChange('governmentNumber', e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">Todos os Governos</option>
        {relevantGovernments.map((gov) => (
          <option key={gov.number} value={String(gov.number)}>
            {formatGovernmentLabel(gov)}
          </option>
        ))}
      </select>

      <select
        value={filters.year}
        onChange={(e) => onFilterChange('year', e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">Todos os Anos</option>
        {filtersData.years.map((y) => (
          <option key={y} value={String(y)}>
            {y}
          </option>
        ))}
      </select>

      <select
        value={filters.district}
        onChange={(e) => onFilterChange('district', e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">Todos os Distritos</option>
        {filtersData.districts.map((d) => (
          <option key={d.district} value={d.district}>
            {d.district}
          </option>
        ))}
      </select>

      <select
        value={filters.contractType}
        onChange={(e) => onFilterChange('contractType', e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">Todos os Tipos</option>
        {CONTRACT_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <select
        value={filters.procedureType}
        onChange={(e) => onFilterChange('procedureType', e.target.value)}
        className="rounded-md border border-gray-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none"
      >
        <option value="">Todos os Procedimentos</option>
        {PROCEDURE_TYPES.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      {hasActiveFilters && (
        <button
          onClick={onReset}
          className="rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-700 hover:bg-gray-200"
        >
          Limpar filtros
        </button>
      )}
    </div>
  );
}
