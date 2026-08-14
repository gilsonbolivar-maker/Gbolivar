import { Droplet, Flower2, Gem, Plus, Scissors, Sparkles, Trash2, Wind } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field, Modal, inputClass } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { useData } from '../context/DataContext'
import type { Servico } from '../db/types'
import { formatCurrency } from '../utils'

const emptyForm = { nome: '', categoria: '', preco: '', duracaoMinutos: '', descricao: '' }

// Ícones decorativos, alternados por posição — o app não sabe categorizar
// o serviço automaticamente, mas o efeito visual (cartão com ícone,
// parecido com um cardápio) fica igual ao da referência.
const iconesServico = [Sparkles, Droplet, Flower2, Wind, Gem, Scissors]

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
        <h2 className="mb-3 font-bold text-gray-900">Nossos Serviços</h2>
        {servicos.length === 0 ? (
          <EmptyState icon={Sparkles} title="Nenhum serviço cadastrado" subtitle='Toque em "+" para adicionar o catálogo de procedimentos.' />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {servicos.map((s, i) => {
              const Icon = iconesServico[i % iconesServico.length]
              return (
                <div key={s.id} className="relative rounded-2xl bg-white p-4 text-center shadow-md">
                  <button
                    onClick={() => setParaExcluir(s)}
                    className="absolute -right-1.5 -top-1.5 rounded-full bg-red-600 p-1 text-white shadow"
                    aria-label={`Excluir ${s.nome}`}
                  >
                    <Trash2 size={12} />
                  </button>
                  <button className="flex w-full flex-col items-center gap-2" onClick={() => abrirEdicao(s)}>
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-100 text-brand-600">
                      <Icon size={26} />
                    </span>
                    <span className="text-sm font-semibold leading-tight text-gray-900">{s.nome}</span>
                    <span className="text-xs text-gray-500">
                      {formatCurrency(s.preco)}
                      {s.duracaoMinutos ? ` · ${s.duracaoMinutos} min` : ''}
                    </span>
                  </button>
                </div>
              )
            })}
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
