import { CalendarDays, Plus, UserPlus, Users, Wallet } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'
import { EmptyState } from '../components/EmptyState'
import { useData } from '../context/DataContext'
import { displayCurrency, isSameMonth, todayISO } from '../utils'

export function Home() {
  const { clientes, agendamentos, pagamentos, servicos, config, valoresOcultos } = useData()
  const navigate = useNavigate()

  const hoje = todayISO()
  const agendamentosHoje = agendamentos
    .filter((a) => a.data === hoje && a.status === 'Agendado')
    .sort((a, b) => a.hora.localeCompare(b.hora))

  const faturamentoMes = pagamentos.filter((p) => isSameMonth(p.data)).reduce((sum, p) => sum + p.valor, 0)

  function clienteNome(id: string) {
    return clientes.find((c) => c.id === id)?.nome ?? 'Cliente removido'
  }
  function servicoNome(id?: string) {
    return servicos.find((s) => s.id === id)?.nome
  }

  return (
    <div>
      <PageHeader title={config.nomeNegocio} subtitle={`Olá, ${config.nomeProfissional}`} />

      <div className="px-5 py-4">
        <div className="mb-6 overflow-hidden rounded-3xl bg-gradient-to-br from-brand-100 via-brand-50 to-white p-6 shadow-sm">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-brand-600">{config.nomeNegocio}</p>
          <h2 className="text-balance text-2xl font-bold leading-tight text-gray-900">
            Cada cliente, com cuidado e organização
          </h2>
          <p className="mt-2 text-sm text-gray-600">Cadastros, agenda e financeiro em um só lugar.</p>
          <button
            onClick={() => navigate('/clientes?novo=1')}
            className="mt-5 flex items-center gap-2 rounded-full bg-brand-600 px-5 py-3 font-semibold text-white shadow-sm active:bg-brand-700"
          >
            <UserPlus size={18} />
            Nova Cliente
          </button>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <Users size={18} className="mb-1 text-brand-600" />
            <p className="text-2xl font-bold text-gray-900">{clientes.length}</p>
            <p className="text-xs text-gray-500">Clientes</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <Wallet size={18} className="mb-1 text-brand-600" />
            <p className="text-2xl font-bold text-gray-900">{displayCurrency(faturamentoMes, valoresOcultos)}</p>
            <p className="text-xs text-gray-500">Faturamento do mês</p>
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Hoje</h2>
          <Link to="/agenda" className="text-sm font-medium text-brand-600">
            Ver agenda
          </Link>
        </div>

        {agendamentosHoje.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Nenhum atendimento hoje" subtitle="Os horários marcados para hoje aparecem aqui." />
        ) : (
          <div className="space-y-2">
            {agendamentosHoje.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm">
                <div className="flex h-11 w-11 flex-none flex-col items-center justify-center rounded-lg bg-brand-100 text-brand-700">
                  <span className="text-sm font-bold leading-none">{a.hora}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-gray-900">{clienteNome(a.clienteId)}</p>
                  {servicoNome(a.servicoId) && <p className="truncate text-sm text-gray-500">{servicoNome(a.servicoId)}</p>}
                </div>
              </div>
            ))}
          </div>
        )}

        <button
          onClick={() => navigate('/agenda?novo=1')}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-brand-200 bg-white py-3 font-medium text-brand-700"
        >
          <Plus size={18} />
          Marcar atendimento
        </button>
      </div>
    </div>
  )
}
