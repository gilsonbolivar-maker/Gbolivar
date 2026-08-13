import { Plus, Sparkles, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field, Modal, inputClass } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../context/DataContext'
import type { Servico } from '../db/types'
import { formatCurrency } from '../utils'

const emptyForm = { nome: '', categoria: '', preco: '', duracaoMinutos: '', descricao: '' }

export function Servicos() {
  const { servicos, addServico, updateServico, deleteServico } = useData()
  const [mostrarForm, setMostrarForm] = useState(false)
  const [editando, setEditando] = useState<Servico | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [paraExcluir, setParaExcluir] = useState<Servico | null>(null)

  function abrirNovo() {
    setEditando(null)
    setForm(emptyForm)
    setMostrarForm(true)
  }

  function abrirEdicao(s: Servico) {
    setEditando(s)
    setForm({
      nome: s.nome,
      categoria: s.categoria ?? '',
      preco: String(s.preco),
      duracaoMinutos: s.duracaoMinutos ? String(s.duracaoMinutos) : '',
      descricao: s.descricao ?? ''
    })
    setMostrarForm(true)
  }

  async function salvar() {
    const preco = parseFloat(form.preco.replace(',', '.'))
    if (!form.nome.trim() || Number.isNaN(preco)) return
    const payload = {
      nome: form.nome.trim(),
      categoria: form.categoria.trim() || undefined,
      preco,
      duracaoMinutos: form.duracaoMinutos ? parseInt(form.duracaoMinutos, 10) : undefined,
      descricao: form.descricao.trim() || undefined,
      ativo: true
    }
    if (editando) {
      await updateServico(editando.id, payload)
    } else {
      await addServico(payload)
    }
    setMostrarForm(false)
  }

  async function confirmarExclusao() {
    if (!paraExcluir) return
    await deleteServico(paraExcluir.id)
    setParaExcluir(null)
  }

  return (
    <div>
      <PageHeader
        title="Serviços"
        subtitle={`${servicos.length} cadastrado(s)`}
        action={
          <button onClick={abrirNovo} className="rounded-full bg-brand-600 p-2 text-white shadow-sm" aria-label="Novo serviço">
            <Plus size={18} />
          </button>
        }
      />

      <div className="px-5 py-4">
        {servicos.length === 0 ? (
          <EmptyState icon={Sparkles} title="Nenhum serviço cadastrado" subtitle='Toque em "+" para adicionar o catálogo de procedimentos.' />
        ) : (
          <div className="space-y-2">
            {servicos.map((s) => (
              <div key={s.id} className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm">
                <div className="min-w-0 flex-1" onClick={() => abrirEdicao(s)}>
                  <p className="truncate font-medium text-gray-900">{s.nome}</p>
                  <p className="text-sm text-gray-500">
                    {formatCurrency(s.preco)}
                    {s.duracaoMinutos ? ` · ${s.duracaoMinutos} min` : ''}
                    {s.categoria ? ` · ${s.categoria}` : ''}
                  </p>
                </div>
                <button
                  onClick={() => setParaExcluir(s)}
                  className="flex-none rounded-full p-2 text-red-500 hover:bg-red-50"
                  aria-label={`Excluir ${s.nome}`}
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
          title={editando ? 'Editar serviço' : 'Novo serviço'}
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
                disabled={!form.nome.trim() || !form.preco}
                className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white disabled:opacity-40"
              >
                Salvar
              </button>
            </>
          }
        >
          <Field label="Nome do serviço">
            <input
              className={inputClass}
              value={form.nome}
              onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
              placeholder="Ex: Limpeza de pele"
            />
          </Field>
          <Field label="Categoria (opcional)">
            <input
              className={inputClass}
              value={form.categoria}
              onChange={(e) => setForm((f) => ({ ...f, categoria: e.target.value }))}
              placeholder="Ex: Facial, Corporal, Sobrancelha"
            />
          </Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Preço (R$)">
              <input
                inputMode="decimal"
                className={inputClass}
                value={form.preco}
                onChange={(e) => setForm((f) => ({ ...f, preco: e.target.value }))}
                placeholder="Ex: 90,00"
              />
            </Field>
            <Field label="Duração (min)">
              <input
                inputMode="numeric"
                className={inputClass}
                value={form.duracaoMinutos}
                onChange={(e) => setForm((f) => ({ ...f, duracaoMinutos: e.target.value }))}
                placeholder="Ex: 60"
              />
            </Field>
          </div>
          <Field label="Descrição (opcional)">
            <textarea
              className={inputClass}
              rows={2}
              value={form.descricao}
              onChange={(e) => setForm((f) => ({ ...f, descricao: e.target.value }))}
              placeholder="Detalhes do procedimento"
            />
          </Field>
        </Modal>
      )}

      {paraExcluir && (
        <ConfirmDialog
          title="Excluir serviço"
          message={`Tem certeza que deseja excluir "${paraExcluir.nome}"?`}
          confirmLabel="Excluir"
          danger
          onConfirm={confirmarExclusao}
          onCancel={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}
