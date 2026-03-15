'use client';

import type { Government } from '@/lib/api-client';

const PARTY_COLORS: Record<string, { bg: string; text: string; dot: string }> = {
  PS: { bg: 'bg-pink-50', text: 'text-pink-700', dot: 'bg-pink-500' },
  PSD: { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  'PSD/CDS-PP': { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  'AD (PSD/CDS-PP)': { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  'AD (PSD/CDS/PPM)': { bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-500' },
  'PS/CDS': { bg: 'bg-pink-50', text: 'text-pink-700', dot: 'bg-pink-500' },
  'PS/PSD': { bg: 'bg-pink-50', text: 'text-pink-700', dot: 'bg-pink-500' },
};

const DEFAULT_COLORS = { bg: 'bg-gray-50', text: 'text-gray-700', dot: 'bg-gray-500' };

function formatDate(dateStr: string): string {
  const [y, m] = dateStr.split('-');
  const months = ['', 'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  return `${months[parseInt(m)]} ${y}`;
}

function toRoman(n: number): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let result = '';
  for (let i = 0; i < vals.length; i++) {
    while (n >= vals[i]) {
      result += syms[i];
      n -= vals[i];
    }
  }
  return result;
}

interface GovernmentBannerProps {
  government: Government | null;
  year: number;
}

export default function GovernmentBanner({ government, year }: GovernmentBannerProps) {
  if (!government) return null;

  const colors = PARTY_COLORS[government.party] ?? DEFAULT_COLORS;
  const period = `${formatDate(government.start)} — ${government.end ? formatDate(government.end) : 'presente'}`;

  return (
    <div className={`flex items-center gap-4 rounded-lg border px-4 py-3 ${colors.bg}`}>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${colors.dot}`}>
        <span className="text-xs font-bold text-white">{toRoman(government.number)}</span>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5">
          <p className="text-sm font-semibold text-gray-900">
            {government.pm}
          </p>
          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${colors.bg} ${colors.text} ring-1 ring-inset ring-current/20`}>
            {government.party}
          </span>
        </div>
        <p className="mt-0.5 text-xs text-gray-500">
          {toRoman(government.number)} Governo Constitucional | {period}
        </p>
      </div>
      <div className="hidden shrink-0 text-right sm:block">
        <p className="text-xs font-medium text-gray-500">Min. Finanças</p>
        <p className="text-sm font-semibold text-gray-900">{government.finance_minister}</p>
      </div>
    </div>
  );
}
