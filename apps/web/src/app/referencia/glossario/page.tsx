export const metadata = {
  title: 'Glossário - GOV.analytics',
  description: 'Definição dos termos utilizados na plataforma',
};

interface Term {
  term: string;
  abbr?: string;
  definition: string;
  example?: string;
}

const TERMS: Term[] = [
  // ── Budget / Orçamento ──
  {
    term: 'Orçamento do Estado (OE)',
    abbr: 'OE',
    definition:
      'Documento legal que autoriza as receitas e despesas do Estado para um ano. Inclui os Serviços Integrados, Serviços e Fundos Autónomos e Segurança Social. Não inclui autarquias nem regiões autónomas.',
  },
  {
    term: 'Execução Orçamental',
    definition:
      'Registo efectivo das receitas cobradas e despesas pagas ao longo do ano. Contrasta com o orçamento aprovado (previsão). Os dados da DGO reflectem a execução real.',
  },
  {
    term: 'Administrações Públicas (AP)',
    abbr: 'AP',
    definition:
      'Conjunto de todas as entidades públicas: Administração Central, Segurança Social, Administração Local e Regional. O saldo oficial (défice/superávit) refere-se a este perímetro.',
  },
  {
    term: 'Administração Central',
    abbr: 'S1311',
    definition:
      'Estado central e os seus organismos directos: ministérios, institutos públicos, hospitais EPE, forças armadas, universidades. É o maior subsector das AP.',
  },
  {
    term: 'Segurança Social',
    abbr: 'S1314',
    definition:
      'Sistema de protecção social financiado pelas contribuições dos trabalhadores e empregadores. Gere pensões, subsídio de desemprego, RSI, abono de família. Tem tipicamente excedente.',
  },
  {
    term: 'Contabilidade Nacional (ESA2010)',
    abbr: 'SEC2010',
    definition:
      'Sistema europeu de contas que regista receitas e despesas em base de acréscimo (quando a obrigação é criada, não quando o dinheiro entra/sai). Norma obrigatória para reportar o défice à UE.',
  },
  {
    term: 'Base de Caixa (Cash Basis)',
    definition:
      'Método contabilístico que regista operações quando o dinheiro efectivamente entra ou sai das contas. É o que a DGO publica mensalmente na execução orçamental.',
  },
  {
    term: 'Valor Acumulado (YTD)',
    abbr: 'YTD',
    definition:
      'Valor total desde 1 de Janeiro até ao mês em causa. Por exemplo, o YTD de Março inclui Jan+Fev+Mar. Em Dezembro, o YTD é o total anual.',
    example: 'Despesa acumulada até Junho 2025: 47.123 M€',
  },
  {
    term: 'Saldo Orçamental',
    definition:
      'Diferença entre a receita e a despesa. Se positivo: excedente (superávit). Se negativo: défice. O significado varia conforme o perímetro (OE vs AP) e a base (caixa vs acréscimo).',
  },
  {
    term: 'Défice',
    definition:
      'Situação em que a despesa é superior à receita num determinado período. Expresso em milhões de euros ou em percentagem do PIB.',
  },
  {
    term: 'Superávit / Excedente',
    definition:
      'Situação em que a receita é superior à despesa. Portugal registou superávit das AP em 2023 (+1,3% PIB) e 2024 (+0,5% PIB).',
  },
  {
    term: 'Diferenças de Consolidação',
    abbr: 'Código 99',
    definition:
      'Ajustamentos para eliminar transferências internas entre subsectores do OE (ex: Estado transfere para a Segurança Social). Evita dupla contagem na soma consolidada.',
  },

  // ── Classification ──
  {
    term: 'Classificação Funcional (COFOG)',
    abbr: 'COFOG',
    definition:
      'Classificação da despesa por finalidade/função: para que serve o gasto. Norma internacional (Classification of the Functions of Government). 10 divisões principais.',
    example: '07-Saúde, 09-Educação, 10-Protecção Social',
  },
  {
    term: 'Classificação Económica',
    definition:
      'Classificação da despesa (ou receita) pela sua natureza económica: o que é o gasto. Distingue entre pessoal, bens, transferências, investimento, etc.',
    example: '01-Pessoal, 03-Juros, 04-Transferências Correntes',
  },
  {
    term: 'Transferências Correntes',
    abbr: 'Cap. 04',
    definition:
      'Verbas transferidas pelo Estado para outros organismos ou particulares sem contrapartida directa. É o maior capítulo de despesa (~38 mil M€/ano), inclui transferências para a SS, SNS, escolas.',
  },

  // ── Contracts ──
  {
    term: 'Ajuste Directo',
    definition:
      'Procedimento de contratação em que a entidade adjudicante convida directamente um ou mais fornecedores, sem concurso público. Permitido abaixo de determinados limiares de valor.',
  },
  {
    term: 'Concurso Público',
    definition:
      'Procedimento aberto a qualquer fornecedor interessado. Obrigatório acima de determinados limiares de valor. Garante maior concorrência e transparência.',
  },
  {
    term: 'CPV (Vocabulário Comum para os Contratos Públicos)',
    abbr: 'CPV',
    definition:
      'Sistema de classificação europeu para descrever o objecto dos contratos públicos. Cada código identifica um tipo de bem, serviço ou obra.',
    example: '45000000-7 = Trabalhos de construção',
  },
  {
    term: 'NIF (Número de Identificação Fiscal)',
    abbr: 'NIF',
    definition:
      'Identificador fiscal único de cada entidade (empresa ou organismo público) em Portugal. Usado para identificar fornecedores e entidades adjudicantes.',
  },
  {
    term: 'Portal BASE',
    definition:
      'Plataforma oficial de contratação pública em Portugal (base.gov.pt), gerida pelo IMPIC. Todos os contratos públicos devem ser aí registados.',
  },
  {
    term: 'Índice HHI (Herfindahl-Hirschman)',
    abbr: 'HHI',
    definition:
      'Medida de concentração. Soma dos quadrados das quotas de mercado de cada fornecedor de uma entidade. HHI > 2500 indica alta concentração (poucos fornecedores dominam).',
    example: 'Se uma entidade gasta 80% com 1 fornecedor: HHI ≈ 6400 (muito concentrado)',
  },

  // ── Data / Technical ──
  {
    term: 'DGO (Direcção-Geral do Orçamento)',
    abbr: 'DGO',
    definition:
      'Organismo do Ministério das Finanças responsável pela preparação e acompanhamento do Orçamento do Estado. Publica mensalmente os dados de execução orçamental.',
  },
  {
    term: 'INE (Instituto Nacional de Estatística)',
    abbr: 'INE',
    definition:
      'Autoridade estatística nacional. Produz e divulga as Contas Nacionais, incluindo o cálculo oficial do défice/excedente das Administrações Públicas em contabilidade nacional.',
  },
  {
    term: 'Eurostat',
    definition:
      'Serviço de estatística da União Europeia. Valida e publica os dados de défice e dívida reportados pelos Estados-membros. Fonte de referência para comparações europeias.',
  },
  {
    term: 'IMPIC',
    definition:
      'Instituto dos Mercados Públicos, do Imobiliário e da Construção. Gere o portal BASE.gov.pt e regula a contratação pública em Portugal.',
  },
  {
    term: 'PIB (Produto Interno Bruto)',
    abbr: 'PIB',
    definition:
      'Valor total de bens e serviços produzidos num país durante um ano. Usado como referência para expressar o défice em percentagem (ex: défice de -2,8% do PIB).',
  },
];

export default function GlossarioPage() {
  // Group by first letter
  const grouped = new Map<string, Term[]>();
  for (const t of TERMS) {
    const letter = t.term[0].toUpperCase();
    if (!grouped.has(letter)) grouped.set(letter, []);
    grouped.get(letter)!.push(t);
  }

  const letters = Array.from(grouped.keys()).sort((a, b) => a.localeCompare(b, 'pt'));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Glossário</h1>
        <p className="mt-1 text-sm text-gray-500">
          Definição dos termos e siglas utilizados na plataforma
        </p>
      </div>

      {/* Letter navigation */}
      <div className="flex flex-wrap gap-1">
        {letters.map((letter) => (
          <a
            key={letter}
            href={`#letter-${letter}`}
            className="rounded bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 hover:bg-blue-50 hover:text-blue-700"
          >
            {letter}
          </a>
        ))}
      </div>

      {/* Terms */}
      <div className="space-y-8">
        {letters.map((letter) => (
          <div key={letter} id={`letter-${letter}`}>
            <h2 className="mb-3 border-b pb-1 text-lg font-bold text-gray-300">{letter}</h2>
            <div className="space-y-4">
              {grouped.get(letter)!.map((t) => (
                <div key={t.term} className="rounded-lg border bg-white p-4">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-semibold text-gray-900">{t.term}</h3>
                    {t.abbr && (
                      <span className="rounded bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-700">
                        {t.abbr}
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-gray-600">{t.definition}</p>
                  {t.example && (
                    <p className="mt-2 rounded bg-gray-50 px-2.5 py-1.5 text-xs text-gray-500">
                      Ex: {t.example}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
