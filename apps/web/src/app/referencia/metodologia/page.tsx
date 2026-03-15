export const metadata = {
  title: 'Metodologia - GOV.analytics',
  description: 'Regras de cálculo e lógica da plataforma',
};

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border bg-white p-6">
      <h3 className="text-base font-semibold text-gray-900">{title}</h3>
      <div className="mt-3 space-y-3 text-sm leading-relaxed text-gray-700">{children}</div>
    </div>
  );
}

function Formula({ label, formula }: { label: string; formula: string }) {
  return (
    <div className="rounded bg-gray-50 p-3">
      <p className="text-xs font-medium text-gray-500">{label}</p>
      <p className="mt-1 font-mono text-sm text-gray-900">{formula}</p>
    </div>
  );
}

export default function MetodologiaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Metodologia</h1>
        <p className="mt-1 text-sm text-gray-500">
          Como os dados são processados e os indicadores calculados
        </p>
      </div>

      {/* Budget Balance */}
      <Section title="Saldo do Orçamento do Estado">
        <p>
          O saldo apresentado na secção &quot;Orçamento do Estado&quot; é calculado a partir dos dados de
          execução orçamental publicados pela DGO (Direcção-Geral do Orçamento).
        </p>
        <Formula
          label="Fórmula"
          formula="Saldo OE = Receita Total − Despesa Total"
        />
        <p>
          Os valores são acumulados desde Janeiro (YTD — Year To Date). Para o mês de Dezembro,
          representam o total anual. Os valores são expressos em milhões de euros.
        </p>

        <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <p className="font-semibold">Limitação importante</p>
          <p className="mt-1">
            Este saldo refere-se apenas ao Orçamento do Estado (Estado central) em base de caixa.
            Não inclui as receitas próprias da Segurança Social, autarquias ou regiões autónomas.
            O Estado tem um défice estrutural porque transfere verbas (cerca de 38 mil milhões/ano)
            para estes subsectores.
          </p>
        </div>
      </Section>

      {/* Consolidated Balance */}
      <Section title="Saldo das Administrações Públicas (oficial)">
        <p>
          O saldo oficial reportado nas notícias e ao Eurostat é calculado em contabilidade nacional
          (norma ESA2010) e inclui <strong>todos</strong> os subsectores:
        </p>
        <ul className="list-inside list-disc space-y-1 pl-2">
          <li><strong>Administração Central</strong> (S1311) — Estado, institutos públicos, hospitais EPE</li>
          <li><strong>Segurança Social</strong> (S1314) — contribuições dos trabalhadores, pensões</li>
          <li><strong>Administração Local e Regional</strong> (S1313) — câmaras, juntas, regiões autónomas</li>
        </ul>
        <Formula
          label="Fórmula"
          formula="Saldo AP = Saldo Admin Central + Saldo Seg Social + Saldo Admin Local"
        />
        <p>
          A Segurança Social tem tipicamente um excedente significativo (€5-6 mil milhões/ano)
          que compensa o défice do Estado central, resultando num saldo global positivo (superávit)
          nos últimos anos.
        </p>
      </Section>

      {/* Budget Execution vs National Accounts */}
      <Section title="Execução Orçamental vs Contabilidade Nacional">
        <p>
          Existem duas formas de contabilizar as contas públicas. Os números podem diferir
          significativamente:
        </p>
        <div className="overflow-x-auto">
          <table className="mt-2 w-full text-left text-sm">
            <thead>
              <tr className="border-b text-xs uppercase text-gray-500">
                <th className="pb-2 pr-4"></th>
                <th className="pb-2 pr-4">Execução Orçamental (DGO)</th>
                <th className="pb-2">Contabilidade Nacional (INE/Eurostat)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr>
                <td className="py-2 pr-4 font-medium">Base</td>
                <td className="py-2 pr-4">Caixa (cash basis)</td>
                <td className="py-2">Acréscimo (accrual, ESA2010)</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Registo</td>
                <td className="py-2 pr-4">Quando o dinheiro entra/sai</td>
                <td className="py-2">Quando a obrigação é criada</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Âmbito</td>
                <td className="py-2 pr-4">Orçamento do Estado</td>
                <td className="py-2">Todas as Administrações Públicas</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Periodicidade</td>
                <td className="py-2 pr-4">Mensal</td>
                <td className="py-2">Trimestral / Anual</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Fonte</td>
                <td className="py-2 pr-4">DGO</td>
                <td className="py-2">INE / Eurostat</td>
              </tr>
              <tr>
                <td className="py-2 pr-4 font-medium">Uso</td>
                <td className="py-2 pr-4">Monitorização mensal, detalhe operacional</td>
                <td className="py-2">Comparação europeia, PDE, regras fiscais</td>
              </tr>
            </tbody>
          </table>
        </div>
      </Section>

      {/* Monthly Deltas */}
      <Section title="Cálculo de Valores Mensais">
        <p>
          Os ficheiros da DGO contêm valores acumulados (YTD). O valor mensal é derivado:
        </p>
        <Formula
          label="Janeiro"
          formula="Valor Mensal = Valor Acumulado"
        />
        <Formula
          label="Fevereiro a Dezembro"
          formula="Valor Mensal = Acumulado[M] − Acumulado[M-1]"
        />
        <p>
          Se o mês anterior não tiver dados (falha na ingestão), assume-se o valor acumulado
          como mensal. Os deltas são recalculados globalmente após cada ingestão completa.
        </p>
      </Section>

      {/* Contracts */}
      <Section title="Contratação Pública">
        <p>
          Os dados de contratos públicos são importados do portal BASE.gov.pt (IMPIC).
          Cada contrato é registado com o seu valor contratual, que pode diferir do valor
          inicialmente previsto.
        </p>
        <Formula
          label="Valor considerado"
          formula="Valor do Contrato (contract_price) — valor final assinado"
        />
        <p>
          Os tipos de procedimento incluem: Ajuste Directo, Concurso Público, Concurso Limitado por
          Prévia Qualificação, Procedimento de Negociação, Diálogo Concorrencial, entre outros.
        </p>
      </Section>

      {/* YoY */}
      <Section title="Variação Homóloga (YoY)">
        <p>
          A variação percentual face ao ano anterior é calculada comparando o valor acumulado
          do mesmo mês:
        </p>
        <Formula
          label="Fórmula"
          formula="YoY% = (Acumulado[Ano, Mês] − Acumulado[Ano-1, Mês]) / Acumulado[Ano-1, Mês] × 100"
        />
      </Section>

      {/* Revenue Detail (SEO) */}
      <Section title="Receita Detalhada por Imposto (SEO Anexo VI)">
        <p>
          O detalhe da receita fiscal por imposto individual é extraído automaticamente dos relatórios PDF
          mensais da DGO — &quot;Síntese de Execução Orçamental&quot; (SEO), especificamente do Anexo VI (Quadro 6).
        </p>
        <p>
          O processo de extracção utiliza a biblioteca <code>pdf-parse</code> para converter o PDF em texto,
          seguido de parsing linha-a-linha para identificar os impostos conhecidos (IRS, IRC, IVA, ISP, etc.)
          e os seus valores: previsão inicial, execução acumulada, taxa de execução e variação homóloga.
        </p>

        <div className="rounded border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          <p className="font-semibold">Nota sobre extracção de PDFs</p>
          <p className="mt-1">
            A DGO pode alterar o formato dos relatórios PDF a qualquer momento. Se o formato mudar,
            a extracção automática pode falhar parcial ou totalmente. Nesse caso, os dados aparecem
            vazios até o parser ser actualizado. Os dados XLS (capítulos de receita) não são afectados.
          </p>
        </div>

        <Formula
          label="Ingestão"
          formula="Dia 5 de cada mês às 06:00 → relatório do mês anterior"
        />
      </Section>

      {/* Data Quality */}
      <Section title="Qualidade e Actualidade dos Dados">
        <ul className="list-inside list-disc space-y-2 pl-2">
          <li>
            <strong>DGO (Orçamento):</strong> Publicados até ao dia 3 do mês seguinte. Ingestão
            automática programada para o dia 3 de cada mês às 05:00.
          </li>
          <li>
            <strong>Eurostat (AP Consolidado):</strong> Publicados trimestralmente com 3 meses de
            atraso. Dados anuais finais disponíveis ~10 meses após o fim do ano.
          </li>
          <li>
            <strong>DGO (SEO/PDF):</strong> Relatórios PDF publicados ~1 mês após o período de referência.
            Ingestão automática no dia 5 de cada mês às 06:00.
          </li>
          <li>
            <strong>BASE (Contratos):</strong> Publicados semanalmente. Ingestão automática às
            segundas-feiras às 03:00.
          </li>
          <li>
            <strong>Deduplicação:</strong> Cada registo é identificado por checksum SHA-256.
            Re-ingestões não criam duplicados (upsert).
          </li>
        </ul>
      </Section>
    </div>
  );
}
