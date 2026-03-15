const currencyFormatter = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('pt-PT');

const dateFormatter = new Intl.DateTimeFormat('pt-PT', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export function formatCurrency(value: number): string {
  return currencyFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDate(value: string): string {
  return dateFormatter.format(new Date(value));
}

export function formatProcedureType(type: string | null): string {
  const labels: Record<string, string> = {
    direct_award: 'Ajuste Directo',
    ajuste_direto_regime_geral: 'Ajuste Directo',
    'ajuste_direto_regime_geral_ao_abrigo_do_artigo_7º_da_lei_n.º_30/2021,_de_21.05': 'Ajuste Directo (Lei 30/2021)',
    open_tender: 'Concurso Público',
    'concurso_público_simplificado': 'Concurso Público Simplificado',
    restricted_tender: 'Concurso Limitado',
    'concurso_limitado_por_prévia_qualificação_simplificado': 'Concurso Limitado Simplificado',
    negotiated: 'Procedimento de Negociação',
    competitive_dialogue: 'Diálogo Concorrencial',
    framework_agreement: 'Acordo-Quadro',
    'ao_abrigo_de_acordo-quadro_(art.º_259.º)': 'Acordo-Quadro (Art. 259)',
    'ao_abrigo_de_acordo-quadro_(art.º_258.º)': 'Acordo-Quadro (Art. 258)',
    prior_consultation: 'Consulta Prévia',
    'consulta_prévia_simplificada': 'Consulta Prévia Simplificada',
    'consulta_prévia_ao_abrigo_do_artigo_7º_da_lei_n.º_30/2021,_de_21.05': 'Consulta Prévia (Lei 30/2021)',
    urgent_open_tender: 'Concurso Público Urgente',
    innovation_partnership: 'Parceria para a Inovação',
    design_contest: 'Concurso de Conceção',
    'concurso_de_conceção_simplificado': 'Concurso de Conceção Simplificado',
    'concurso_de_ideias_simplificado': 'Concurso de Ideias Simplificado',
    institutional: 'Institucional',
    'contratação_excluída_ii': 'Contratação Excluída II',
    'setores_especiais_–_isenção_parte_ii': 'Sectores Especiais (Isenção)',
    'serviços_sociais_e_outros_serviços_específicos': 'Serviços Sociais e Específicos',
    unknown: 'Desconhecido',
  };
  return type ? (labels[type] ?? type.replace(/_/g, ' ')) : '—';
}

export function formatContractType(type: string): string {
  const labels: Record<string, string> = {
    services: 'Serviços',
    goods: 'Bens',
    works: 'Obras',
    concession: 'Concessão',
    society: 'Sociedade',
    other: 'Outros',
  };
  return labels[type] ?? type;
}

export function toRoman(num: number): string {
  const vals = [1000, 900, 500, 400, 100, 90, 50, 40, 10, 9, 5, 4, 1];
  const syms = ['M', 'CM', 'D', 'CD', 'C', 'XC', 'L', 'XL', 'X', 'IX', 'V', 'IV', 'I'];
  let result = '';
  for (let i = 0; i < vals.length; i++) {
    while (num >= vals[i]) {
      result += syms[i];
      num -= vals[i];
    }
  }
  return result;
}

export function formatGovernmentLabel(gov: { number: number; pm: string; party: string }): string {
  return `${toRoman(gov.number)} Governo - ${gov.pm} (${gov.party})`;
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)}B €`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M €`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K €`;
  return `${Math.round(value)} €`;
}
