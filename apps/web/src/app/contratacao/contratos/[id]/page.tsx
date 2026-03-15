import Link from 'next/link';
import { getContract } from '@/lib/api-client';
import { formatCurrency, formatDate, formatProcedureType } from '@/lib/format';
import { notFound } from 'next/navigation';

interface Props {
  params: Promise<{ id: string }>;
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null;
  return (
    <div>
      <dt className="text-sm text-gray-500">{label}</dt>
      <dd className="mt-0.5 font-medium">{value}</dd>
    </div>
  );
}

export default async function ContractDetailPage({ params }: Props) {
  const { id } = await params;

  let contract;
  try {
    contract = await getContract(id);
  } catch {
    notFound();
  }

  if (!contract) notFound();

  return (
    <div className="space-y-6">
      <div>
        <Link href="/contratacao/contratos" className="text-sm text-blue-600 hover:underline">
          &larr; Voltar aos contratos
        </Link>
        <h1 className="mt-2 text-2xl font-bold">{contract.description || 'Contrato sem descricao'}</h1>
        <p className="mt-1 text-sm text-gray-500">ID: {contract.source_id}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Valores */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Valores</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <p className="text-sm text-blue-600">Preco Contratual</p>
              <p className="mt-1 text-xl font-bold text-blue-900">{formatCurrency(contract.contract_price)}</p>
            </div>
            {contract.initial_price && (
              <div className="rounded-lg bg-gray-50 p-4">
                <p className="text-sm text-gray-600">Preco Base</p>
                <p className="mt-1 text-xl font-bold">{formatCurrency(contract.initial_price)}</p>
              </div>
            )}
          </div>
          {contract.initial_price && contract.initial_price > 0 && (
            <p className="mt-3 text-sm text-gray-500">
              Desvio: {((contract.contract_price - contract.initial_price) / contract.initial_price * 100).toFixed(1)}%
              face ao preco base
            </p>
          )}
        </div>

        {/* Detalhes */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Detalhes</h2>
          <dl className="grid grid-cols-2 gap-3">
            <Field label="Tipo de Procedimento" value={formatProcedureType(contract.procedure_type)} />
            <Field label="Tipo de Contrato" value={contract.contract_type} />
            <Field label="Data de Celebracao" value={formatDate(contract.signing_date)} />
            <Field label="Data de Publicacao" value={contract.publication_date ? formatDate(contract.publication_date) : null} />
            <Field label="Prazo de Execucao" value={contract.execution_deadline ? `${contract.execution_deadline} dias` : null} />
            <Field label="CPV" value={contract.cpv_code} />
            <Field label="Ano" value={String(contract.year)} />
          </dl>
        </div>

        {/* Entidade Adjudicante */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">Entidade Adjudicante</h2>
          <p className="text-lg font-medium">{contract.entity_name}</p>
          <p className="mt-1 font-mono text-sm text-gray-500">NIF: {contract.entity_nif}</p>
          {contract.execution_place && (
            <p className="mt-2 text-sm text-gray-600">Local: {contract.execution_place}</p>
          )}
        </div>

        {/* Fornecedores */}
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-4 text-lg font-semibold">
            Fornecedores ({contract.suppliers.length})
          </h2>
          <div className="space-y-3">
            {contract.suppliers.map((s) => (
              <div key={s.id} className="rounded-lg border border-gray-100 p-3">
                <Link href={`/contratacao/fornecedores/${s.id}`} className="font-medium text-blue-600 hover:underline">
                  {s.name}
                </Link>
                <div className="mt-1 flex gap-4 text-sm text-gray-500">
                  <span className="font-mono">NIF: {s.nif}</span>
                  <span>{s.country}</span>
                  {s.awarded_price && <span>{formatCurrency(s.awarded_price)}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
