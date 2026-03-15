export const metadata = {
  title: 'Fontes de Dados - GOV.analytics',
  description: 'Origens dos dados utilizados na plataforma',
};

function Source({
  name,
  org,
  url,
  format,
  frequency,
  scope,
  description,
  children,
}: {
  name: string;
  org: string;
  url: string;
  format: string;
  frequency: string;
  scope: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-white p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-gray-900">{name}</h3>
          <p className="mt-0.5 text-sm text-gray-500">{org}</p>
        </div>
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600 hover:bg-gray-200"
        >
          Fonte original
        </a>
      </div>
      <p className="mt-3 text-sm leading-relaxed text-gray-700">{description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-medium text-blue-700">
          {format}
        </span>
        <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-medium text-green-700">
          {frequency}
        </span>
        <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700">
          {scope}
        </span>
      </div>
      {children}
    </div>
  );
}

export default function FontesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Fontes de Dados</h1>
        <p className="mt-1 text-sm text-gray-500">
          Todas as fontes de dados utilizadas na plataforma, a sua origem e periodicidade
        </p>
      </div>

      {/* DGO Sources */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
          Orçamento do Estado
        </h2>
        <div className="space-y-4">
          <Source
            name="Despesa por Classificação Funcional (COFOG)"
            org="DGO — Direcção-Geral do Orçamento"
            url="https://dados.gov.pt/pt/datasets/execucao-orcamental-despesa-por-classificacao-funcional/"
            format="XLS"
            frequency="Mensal"
            scope="Orçamento do Estado"
            description="Despesa pública executada organizada por funções do Estado (COFOG): saúde, educação, defesa, protecção social, etc. Valores acumulados (YTD) em milhões de euros."
          >
            <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
              <p className="font-medium">Classificações disponíveis:</p>
              <p className="mt-1">01-Serviços Gerais, 02-Defesa, 03-Segurança, 04-Assuntos Económicos, 05-Ambiente, 06-Habitação, 07-Saúde, 08-Cultura, 09-Educação, 10-Protecção Social</p>
            </div>
          </Source>

          <Source
            name="Despesa por Classificação Económica"
            org="DGO — Direcção-Geral do Orçamento"
            url="https://dados.gov.pt/pt/datasets/execucao-orcamental-despesa-por-classificacao-economica/"
            format="XLS"
            frequency="Mensal"
            scope="Orçamento do Estado"
            description="Despesa classificada pela natureza económica do gasto: pessoal, bens e serviços, juros, transferências, subsídios, investimento. Valores acumulados (YTD) em milhões de euros."
          >
            <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
              <p className="font-medium">Classificações disponíveis:</p>
              <p className="mt-1">01-Pessoal, 02-Bens e Serviços, 03-Juros, 04-Transferências Correntes, 05-Subsídios, 06-Outras Desp. Correntes, 07-Bens de Capital, 08-Transferências de Capital, 11-Outras Desp. Capital</p>
            </div>
          </Source>

          <Source
            name="Receita por Classificação Económica"
            org="DGO — Direcção-Geral do Orçamento"
            url="https://dados.gov.pt/pt/datasets/execucao-orcamental-receita-por-classificacao-economica/"
            format="XLS"
            frequency="Mensal"
            scope="Orçamento do Estado"
            description="Receita do Estado classificada pela sua natureza: impostos directos e indirectos, taxas, transferências, venda de bens e serviços. Valores acumulados (YTD) em milhões de euros."
          >
            <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
              <p className="font-medium">Classificações disponíveis:</p>
              <p className="mt-1">01-Impostos Directos, 02-Impostos Indirectos, 03-Contribuições SS/CGA/ADSE, 04-Taxas e Multas, 05-Rendimentos Propriedade, 06-Transferências Correntes, 07-Venda Bens/Serviços, 08-Outras Rec. Correntes, 09-Venda Bens Investimento, 10-Transferências Capital, 13-Outras Rec. Capital, 14-Recursos Próprios UE, 15-Reposições</p>
            </div>
          </Source>

          <Source
            name="Receita Detalhada por Imposto (SEO Anexo VI)"
            org="DGO — Direcção-Geral do Orçamento"
            url="https://www.dgo.gov.pt/execucaoorcamental/Paginas/Sintese-da-Execucao-Orcamental-Mensal.aspx"
            format="PDF"
            frequency="Mensal"
            scope="Receita fiscal do Estado"
            description="Detalhe da receita fiscal por imposto individual (IRS, IRC, IVA, ISP, Imposto do Tabaco, Imposto do Selo, etc.), extraído automaticamente dos relatórios PDF mensais &quot;Síntese de Execução Orçamental&quot; da DGO — Anexo VI (Quadro 6)."
          >
            <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
              <p className="font-medium">Impostos disponíveis:</p>
              <p className="mt-1">IRS, IRC, IVA, ISP, Imposto do Tabaco, IABA, Imposto do Selo, IUC, ISV, Contribuição sobre Sector Bancário, CESE, Derramas</p>
            </div>
            <div className="mt-2 rounded border border-amber-200 bg-amber-50 p-2 text-xs text-amber-700">
              Extracção automática de PDF — o formato pode variar entre relatórios, podendo afectar a disponibilidade de alguns campos.
            </div>
          </Source>
        </div>
      </div>

      {/* Eurostat */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
          Administrações Públicas (Consolidado)
        </h2>
        <div className="space-y-4">
          <Source
            name="Défice/Excedente das Administrações Públicas (GOV_10DD_EDPT1)"
            org="Eurostat — Serviço de Estatística da UE"
            url="https://ec.europa.eu/eurostat/databrowser/product/view/gov_10dd_edpt1"
            format="CSV (API SDMX)"
            frequency="Anual"
            scope="Administrações Públicas (todas)"
            description="Saldo orçamental oficial das Administrações Públicas em contabilidade nacional (ESA2010). Inclui todos os subsectores: Administração Central, Segurança Social, Administração Local e Regional. Disponível em milhões de euros e em % do PIB."
          >
            <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
              <p className="font-medium">Subsectores disponíveis:</p>
              <ul className="mt-1 space-y-0.5">
                <li>S13 — Total Administrações Públicas (General Government)</li>
                <li>S1311 — Administração Central (Central Government)</li>
                <li>S1313 — Administração Local e Regional</li>
                <li>S1314 — Segurança Social (Social Security Funds)</li>
              </ul>
            </div>
          </Source>
        </div>
      </div>

      {/* Contracts */}
      <div>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
          Contratação Pública
        </h2>
        <div className="space-y-4">
          <Source
            name="Contratos Públicos — Portal BASE (IMPIC)"
            org="IMPIC — Instituto dos Mercados Públicos, do Imobiliário e da Construção"
            url="https://dados.gov.pt/pt/datasets/contratos-publicos-portal-base-impic-contratos-de-2012-a-2026/"
            format="JSON (ZIP)"
            frequency="Semanal"
            scope="Todos os contratos públicos"
            description="Dados de todos os contratos públicos registados no portal BASE.gov.pt, incluindo entidades adjudicantes, fornecedores, valores, tipos de procedimento, datas e CPV. Cobertura desde 2012."
          >
            <div className="mt-4 rounded bg-gray-50 p-3 text-xs text-gray-600">
              <p className="font-medium">Informação por contrato:</p>
              <p className="mt-1">Tipo de procedimento, valor do contrato, preço inicial, data de assinatura, prazo de execução, entidade adjudicante, fornecedores, localização, código CPV</p>
            </div>
          </Source>
        </div>
      </div>

      {/* Licence */}
      <div className="rounded-lg border border-green-200 bg-green-50 p-4">
        <p className="text-sm text-green-800">
          <span className="font-semibold">Dados Abertos.</span>{' '}
          Todos os dados utilizados nesta plataforma são dados abertos publicados sob licença
          Creative Commons (CC BY 4.0) ou equivalente. Os dados podem ser livremente reutilizados
          com atribuição da fonte original.
        </p>
      </div>
    </div>
  );
}
