import { Plus, Trash2, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field, Modal, inputClass } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../context/DataContext'
import type { FormaPagamento, Pagamento } from '../db/types'
import { displayCurrency, formatDateBR, isSameMonth, todayISO } from '../utils'

const formasPagamento: FormaPagamento[] = ['Dinheiro', 'Pix', 'Cartão de Débito', 'Cartão de Crédito', 'Outro']

const emptyForm = {
  clienteId: '',
  valor: '',
  formaPagamento: 'Dinheiro' as FormaPagamento,
  data: todayISO(),
  observacoes: ''
}

export function Financeiro() {
  const { pagamentos, clientes, addPagamento, deletePagamento, valoresOcultos } = useData()
  const [mostrarForm, setMostrarForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [paraExcluir, setParaExcluir] = useState<Pagamento | null>(null)

  const faturamentoMes = useMemo(
    () => pagamentos.filter((p) => isSameMonth(p.data)).reduce((sum, p) => sum + p.valor, 0),
    [pagamentos]
  )
  const faturamentoTotal = useMemo(() => pagamentos.reduce((sum, p) => sum + p.valor, 0), [pagamentos])

  function clienteNome(id: string) {
    return clientes.find((c) => c.id === id)?.nome ?? 'Cliente removido'
  }

  function abrirNovo() {
    setForm(emptyForm)
    setMostrarForm(true)
  }

  async function salvar() {
    const valor = parseFloat(form.valor.replace(',', '.'))
    if (!form.clienteId || Number.isNaN(valor) || valor <= 0) return
    await addPagamento({
      clienteId: form.clienteId,
      valor,
      formaPagamento: form.formaPagamento,
      data: form.data,
      observacoes: form.observacoes.trim() || undefined
    })
    setMostrarForm(false)
  }

  async function confirmarExclusao() {
    if (!paraExcluir) return
    await deletePagamento(paraExcluir.id)
    setParaExcluir(null)
  }

  return (
    <div>
      <PageHeader
        title="Financeiro"
        subtitle="Pagamentos recebidos"
        action={
          <button onClick={abrirNovo} className="rounded-full bg-brand-600 p-2 text-white shadow-sm" aria-label="Novo pagamento">
            <Plus size={18} />
          </button>
        }
      />

      <div className="px-5 py-4">
        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-gray-900">{displayCurrency(faturamentoMes, valoresOcultos)}</p>
            <p className="text-xs text-gray-500">Este mês</p>
          </div>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="text-2xl font-bold text-gray-900">{displayCurrency(faturamentoTotal, valoresOcultos)}</p>
            <p className="text-xs text-gray-500">Total geral</p>
          </div>
        </div>

        {pagamentos.length === 0 ? (
          <EmptyState icon={Wallet} title="Nenhum pagamento registrado" subtitle='Toque em "+" para registrar um recebimento.' />
        ) : (
          <div className="space-y-2">
            {pagamentos.map((p) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm">
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-gray-900">{clienteNome(p.clienteId)}</p>
                  <p className="text-sm text-gray-500">
                    {formatDateBR(p.data)} · {p.formaPagamento}
                  </p>
                  {p.observacoes && <p className="text-sm text-gray-400">{p.observacoes}</p>}
                </div>
                <p className="flex-none font-semibold text-green-700">{displayCurrency(p.valor, valoresOcultos)}</p>
                <button
                  onClick={() => setParaExcluir(p)}
                  className="flex-none rounded-full p-2 text-red-500 hover:bg-red-50"
                  aria-label="Excluir pagamento"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {mostrarForm && (
        <Modal
          title="Novo pagamento"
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
                disabled={!form.clienteId || !form.valor}
                className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white disabled:opacity-40"
              >
                Salvar
              </button>
            </>
          }
        >
          {clientes.length === 0 ? (
            <p className="text-sm text-gray-500">Cadastre uma cliente primeiro para registrar um pagamento.</p>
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
              <div className="grid grid-cols-2 gap-3">
                <Field label="Valor (R$)">
                  <input
                    inputMode="decimal"
                    className={inputClass}
                    value={form.valor}
                    onChange={(e) => setForm((f) => ({ ...f, valor: e.target.value }))}
                    placeholder="Ex: 90,00"
                  />
                </Field>
                <Field label="Data">
                  <input
                    type="date"
                    className={inputClass}
                    value={form.data}
                    onChange={(e) => setForm((f) => ({ ...f, data: e.target.value }))}
                  />
                </Field>
              </div>
              <Field label="Forma de pagamento">
                <select
                  className={inputClass}
                  value={form.formaPagamento}
                  onChange={(e) => setForm((f) => ({ ...f, formaPagamento: e.target.value as FormaPagamento }))}
                >
                  {formasPagamento.map((f) => (
                    <option key={f} value={f}>
                      {f}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Observações">
                <textarea
                  className={inputClass}
                  rows={2}
                  value={form.observacoes}
                  onChange={(e) => setForm((f) => ({ ...f, observacoes: e.target.value }))}
                  placeholder="Anotações sobre o pagamento"
                />
              </Field>
            </>
          )}
        </Modal>
      )}

      {paraExcluir && (
        <ConfirmDialog
          title="Excluir pagamento"
          message="Tem certeza que deseja excluir este registro de pagamento?"
          confirmLabel="Excluir"
          danger
          onConfirm={confirmarExclusao}
          onCancel={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}
