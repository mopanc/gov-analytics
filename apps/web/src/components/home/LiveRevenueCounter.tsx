interface LiveRevenueCounterProps {
  totalRevenue: number;     // in millions
  latestMonth: number;
  latestYear: number;
}

const MONTH_NAMES = [
  '', 'Janeiro', 'Fevereiro', 'Marco', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

function formatFullEuro(value: number): string {
  return value.toLocaleString('pt-PT', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function numberToWords(value: number): string {
  const billions = Math.floor(value / 1_000_000_000);
  const millions = Math.floor((value % 1_000_000_000) / 1_000_000);

  const words: Record<number, string> = {
    1: 'um', 2: 'dois', 3: 'tres', 4: 'quatro', 5: 'cinco',
    6: 'seis', 7: 'sete', 8: 'oito', 9: 'nove', 10: 'dez',
    11: 'onze', 12: 'doze', 13: 'treze', 14: 'catorze', 15: 'quinze',
    16: 'dezasseis', 17: 'dezassete', 18: 'dezoito', 19: 'dezanove',
    20: 'vinte', 30: 'trinta', 40: 'quarenta', 50: 'cinquenta',
    60: 'sessenta', 70: 'setenta', 80: 'oitenta', 90: 'noventa',
    100: 'cem', 200: 'duzentos', 300: 'trezentos', 400: 'quatrocentos',
    500: 'quinhentos', 600: 'seiscentos', 700: 'setecentos',
    800: 'oitocentos', 900: 'novecentos',
  };

  function smallNumber(n: number): string {
    if (n === 0) return '';
    if (words[n]) return words[n];
    const hundreds = Math.floor(n / 100) * 100;
    const remainder = n % 100;
    const tens = Math.floor(remainder / 10) * 10;
    const units = remainder % 10;

    const parts: string[] = [];
    if (hundreds > 0) {
      parts.push(hundreds === 100 && remainder > 0 ? 'cento' : words[hundreds]);
    }
    if (remainder > 0) {
      if (words[remainder]) {
        parts.push(words[remainder]);
      } else {
        const t = words[tens] || '';
        const u = units > 0 ? words[units] : '';
        parts.push(t + (u ? ' e ' + u : ''));
      }
    }
    return parts.join(' e ');
  }

  const result: string[] = [];

  if (billions > 0) {
    result.push(smallNumber(billions) + (billions === 1 ? ' mil milhao' : ' mil milhoes'));
  }

  if (millions > 0) {
    result.push(smallNumber(millions) + (millions === 1 ? ' milhao' : ' milhoes'));
  }

  if (result.length === 0) return '';
  return result.join(', ') + ' de euros';
}

export default function LiveRevenueCounter({ totalRevenue, latestMonth, latestYear }: LiveRevenueCounterProps) {
  const value = totalRevenue * 1_000_000;
  const extenso = numberToWords(value);

  return (
    <div className="rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 p-6 sm:p-8">
      <p className="text-sm font-medium text-slate-400">
        Receita arrecadada pelo Estado em {latestYear}
      </p>
      <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-emerald-400 sm:text-3xl lg:text-4xl">
        {formatFullEuro(value)} &euro;
      </p>
      {extenso && (
        <p className="mt-1 text-sm italic text-slate-500">
          {extenso}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-600">
        Dados DGO ate {MONTH_NAMES[latestMonth]} {latestYear} &middot; Acumulado {latestMonth} meses
      </p>
    </div>
  );
}
