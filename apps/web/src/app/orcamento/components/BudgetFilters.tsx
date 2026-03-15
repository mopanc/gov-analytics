'use client';

interface BudgetFiltersProps {
  years: { year: number; max_month: number }[];
  selectedYear: number | undefined;
  onYearChange: (year: number | undefined) => void;
}

export default function BudgetFiltersComponent({ years, selectedYear, onYearChange }: BudgetFiltersProps) {
  return (
    <div className="flex items-center gap-3">
      <label className="text-sm font-medium text-gray-600">Ano:</label>
      <select
        value={selectedYear ?? ''}
        onChange={(e) => onYearChange(e.target.value ? Number(e.target.value) : undefined)}
        className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
      >
        <option value="">Mais recente</option>
        {years.map((y) => (
          <option key={y.year} value={y.year}>
            {y.year} (até mês {y.max_month})
          </option>
        ))}
      </select>
    </div>
  );
}
