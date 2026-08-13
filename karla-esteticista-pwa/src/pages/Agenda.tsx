import { CalendarDays, Check, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field, Modal, inputClass } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../context/DataContext'
import type { Agendamento, StatusAgendamento } from '../db/types'
import { formatCurrency, formatDateBR, todayISO } from '../utils'

const emptyForm = {
  clienteId: '',
  servicoId: '',
  data: todayISO(),
  hora: '',
  observacoes: ''
}

export function Agenda() {
  const { agendamentos, clientes, servicos, addAgendamento, updateAgendamento, deleteAgendamento, addPagamento } =
    useData()
  const [params, setParams] = useSearchParams()
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState<Agendamento | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [paraExcluir, setParaExcluir] = useState<Agendamento | null>(null)
  const [paraConcluir, setParaConcluir] = useState<Agendamento | null>(null)
  const [registrarPagamento, setRegistrarPagamento] = useState(true)
  const [valorPagamento, setValorPagamento] = useState('')

  useEffect(() => {
    if (params.get('novo') === '1') {
      abrirNovo()
      setParams({}, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const agrupados = useMemo(() => {
    const ordenados = [...agendamentos].sort((a, b) => (a.data + a.hora).localeCompare(b.data + b.hora))
    const grupos = new Map<string, Agendamento[]>()
    for (const a of ordenados) {
      if (!grupos.has(a.data)) grupos.set(a.data, [])
      grupos.get(a.data)!.push(a)
    }
    return Array.from(grupos.entries())
  }, [agendamentos])

  function clienteNome(id: string) {
    return clientes.find((c) => c.id === id)?.nome ?? 'Cliente removido'
  }
  function servico(id?: string) {
    return servicos.find((s) => s.id === id)
  }

  function abrirNovo() {
    setEditando(null)
    setForm(emptyForm)
    setMostrarForm(true)
  }

  function abrirEdicao(a: Agendamento) {
    setEditando(a)
    setForm({
      clienteId: a.clienteId,
      servicoId: a.servicoId ?? '',
      data: a.data,
      hora: a.hora,
      observacoes: a.observacoes ?? ''
    })
    setMostrarForm(true)
  }

  async function salvar() {
    if (!form.clienteId || !form.data || !form.hora) return
    const payload = {
      clienteId: form.clienteId,
      servicoId: form.servicoId || undefined,
      data: form.data,
      hora: form.hora,
      observacoes: form.observacoes.trim() || undefined,
      status: (editando?.status ?? 'Agendado') as StatusAgendamento
    }
    if (editando) {
      await updateAgendamento(editando.id, payload)
    } else {
      await addAgendamento(payload)
    }
    setMostrarForm(false)
  }

  async function confirmarExclusao() {
    if (!paraExcluir) return
    await deleteAgendamento(paraExcluir.id)
    setParaExcluir(null)
  }

  function abrirConcluir(a: Agendamento) {
    const s = servico(a.servicoId)
    setValorPagamento(s ? String(s.preco) : '')
    setRegistrarPagamento(true)
    setParaConcluir(a)
  }

  async function confirmarConclusao() {
    if (!paraConcluir) return
    await updateAgendamento(paraConcluir.id, { status: 'Concluído' })
    const valor = parseFloat(valorPagamento.replace(',', '.'))
    if (registrarPagamento && !Number.isNaN(valor) && valor > 0) {
      await addPagamento({
        clienteId: paraConcluir.clienteId,
        agendamentoId: paraConcluir.id,
        valor,
        formaPagamento: 'Dinheiro',
        data: todayISO()
      })
    }
    setParaConcluir(null)
  }

  async function cancelar(a: Agendamento) {
    await updateAgendamento(a.id, { status: 'Cancelado' })
  }

  return (
    <div>
      <PageHeader
        title="Agenda"
        subtitle={`${agendamentos.filter((a) => a.status === 'Agendado').length} atendimento(s) marcado(s)`}
        action={
          <button onClick={abrirNovo} className="rounded-full bg-brand-600 p-2 text-white shadow-sm" aria-label="Novo agendamento">
            <Plus size={18} />
          </button>
        }
      />

      <div className="px-5 py-4">
        {agrupados.length === 0 ? (
          <EmptyState icon={CalendarDays} title="Nenhum atendimento marcado" subtitle='Toque em "+" para marcar o primeiro.' />
        ) : (
          <div className="space-y-5">
            {agrupados.map(([data, itens]) => (
              <div key={data}>
                <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-brand-700/70">
                  {formatDateBR(data)}
                </h3>
                <div className="space-y-2">
                  {itens.map((a) => (
                    <div key={a.id} className="rounded-xl bg-white p-3.5 shadow-sm">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-gray-900">
                            {a.hora} · {clienteNome(a.clienteId)}
                          </p>
                          {servico(a.servicoId) && <p className="text-sm text-gray-500">{servico(a.servicoId)!.nome}</p>}
                          {a.observacoes && <p className="mt-1 text-sm text-gray-500">{a.observacoes}</p>}
                        </div>
                        <span
                          className={`flex-none rounded-full px-2 py-0.5 text-xs font-medium ${
                            a.status === 'Concluído'
                              ? 'bg-green-100 text-green-700'
                              : a.status === 'Cancelado'
                                ? 'bg-red-100 text-red-700'
                                : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center gap-2">
                        {a.status === 'Agendado' && (
                          <>
                            <button
                              onClick={() => abrirConcluir(a)}
                              className="flex items-center gap-1 rounded-lg bg-green-600 px-3 py-1.5 text-xs font-medium text-white"
                            >
                              <Check size={14} /> Concluir
                            </button>
                            <button
                              onClick={() => cancelar(a)}
                              className="flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-600"
                            >
                              <X size={14} /> Cancelar
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => abrirEdicao(a)}
                          className="ml-auto rounded-lg px-2 py-1.5 text-xs font-medium text-brand-700"
                        >
                          Editar
                        </button>
                        <button
                          onClick={() => setParaExcluir(a)}
                          className="rounded-full p-1.5 text-red-500 hover:bg-red-50"
                          aria-label="Excluir agendamento"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {mostrarForm && (
        <Modal
          title={editando ? 'Editar atendimento' : 'Marcar atendimento'}
          onClose={() => setMostrarForm(false)}
          footer={
            <>
              <button
                onClick={() => setMostrarForm(false)}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 font-medium text-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={salvar}
                disabled={!form.clienteId || !form.data || !form.hora}
                className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white disabled:opacity-40"
              >
                Salvar
              </button>
            </>
          }
        >
          {clientes.length === 0 ? (
            <p className="text-sm text-gray-500">
              Cadastre uma cliente primeiro na aba "Clientes" para poder marcar um atendimento.
            </p>
          ) : (
            <>
              <Field label="Cliente">
                <select
                  className={inputClass}
                  value={form.clienteId}
                  onChange={(e) => setForm((f) => ({ ...f, clienteId: e.target.value }))}
                >
                  <option value="">Selecione...</option>
                  {clientes.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nome}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Serviço (opcional)">
                <select
                  className={inputClass}
                  value={form.servicoId}
                  onChange={(e) => setForm((f) => ({ ...f, servicoId: e.target.value }))}
                >
                  <option value="">Nenhum</option>
                  {servicos.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nome} — {formatCurrency(s.preco)}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Data">
                  <input
                    type="date"
                    className={inputClass}
                    value={form.data}
                    onChange={(e) => setForm((f) => ({ ...f, data: e.target.value }))}
                  />
                </Field>
                <Field label="Hora">
                  <input
                    type="time"
                    className={inputClass}
                    value={form.hora}
                    onChange={(e) => setForm((f) => ({ ...f, hora: e.target.value }))}
                  />
                </Field>
              </div>
              <Field label="Observações">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={form.observacoes}
                  onChange={(e) => setForm((f) => ({ ...f, observacoes: e.target.value }))}
                  placeholder="Anotações sobre o atendimento"
                />
              </Field>
            </>
          )}
        </Modal>
      )}

      {paraConcluir && (
        <Modal
          title="Concluir atendimento"
          onClose={() => setParaConcluir(null)}
          footer={
            <>
              <button
                onClick={() => setParaConcluir(null)}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 font-medium text-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={confirmarConclusao}
                className="flex-1 rounded-lg bg-green-600 py-2.5 font-medium text-white"
              >
                Confirmar
              </button>
            </>
          }
        >
          <label className="mb-3 flex items-center gap-2 text-sm text-gray-700">
            <input
              type="checkbox"
              checked={registrarPagamento}
              onChange={(e) => setRegistrarPagamento(e.target.checked)}
            />
            Registrar pagamento no financeiro
          </label>
          {registrarPagamento && (
            <Field label="Valor recebido (R$)">
              <input
                inputMode="decimal"
                className={inputClass}
                value={valorPagamento}
                onChange={(e) => setValorPagamento(e.target.value)}
                placeholder="Ex: 80,00"
              />
            </Field>
          )}
        </Modal>
      )}

      {paraExcluir && (
        <ConfirmDialog
          title="Excluir atendimento"
          message="Tem certeza que deseja excluir este atendimento da agenda?"
          confirmLabel="Excluir"
          danger
          onConfirm={confirmarExclusao}
          onCancel={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}
