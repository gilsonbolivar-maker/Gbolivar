import { Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field, Modal, inputClass } from '../components/Modal'
import { PageHeader } from '../components/PageHeader'
import { PhotoCapture } from '../components/PhotoCapture'
import { useData } from '../context/DataContext'
import type { Cliente } from '../db/types'
import { formatTelefoneInput } from '../utils'

const emptyForm = {
  nome: '',
  telefone: '',
  dataNascimento: '',
  endereco: '',
  alergias: '',
  observacoes: '',
  foto: undefined as string | undefined
}

export function Clientes() {
  const { clientes, addCliente, updateCliente, deleteCliente } = useData()
  const [params, setParams] = useSearchParams()
  const [busca, setBusca] = useState('')
  const [editando, setEditando] = useState<Cliente | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [paraExcluir, setParaExcluir] = useState<Cliente | null>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (params.get('novo') === '1') {
      abrirNovo()
      setParams({}, { replace: true })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    if (!termo) return clientes
    return clientes.filter(
      (c) => c.nome.toLowerCase().includes(termo) || c.telefone.toLowerCase().includes(termo)
    )
  }, [clientes, busca])

  function abrirNovo() {
    setEditando(null)
    setForm(emptyForm)
    setMostrarForm(true)
  }

  function abrirEdicao(c: Cliente) {
    setEditando(c)
    setForm({
      nome: c.nome,
      telefone: c.telefone,
      dataNascimento: c.dataNascimento ?? '',
      endereco: c.endereco ?? '',
      alergias: c.alergias ?? '',
      observacoes: c.observacoes ?? '',
      foto: c.foto
    })
    setMostrarForm(true)
  }

  async function salvar() {
    if (!form.nome.trim()) return
    const payload = {
      nome: form.nome.trim(),
      telefone: form.telefone.trim(),
      dataNascimento: form.dataNascimento || undefined,
      endereco: form.endereco.trim() || undefined,
      alergias: form.alergias.trim() || undefined,
      observacoes: form.observacoes.trim() || undefined,
      foto: form.foto
    }
    if (editando) {
      await updateCliente(editando.id, payload)
    } else {
      await addCliente(payload)
    }
    setMostrarForm(false)
  }

  async function confirmarExclusao() {
    if (!paraExcluir) return
    await deleteCliente(paraExcluir.id)
    setParaExcluir(null)
  }

  return (
    <div>
      <PageHeader
        title="Clientes"
        subtitle={`${clientes.length} cadastrada(s)`}
        action={
          <button
            onClick={abrirNovo}
            className="rounded-full bg-brand-600 p-2 text-white shadow-sm"
            aria-label="Nova cliente"
          >
            <Plus size={18} />
          </button>
        }
      />

      <div className="px-5 py-4">
        <div className="mb-4 flex items-center gap-2 rounded-xl bg-white px-3.5 py-2.5 shadow-sm">
          <Search size={18} className="text-gray-400" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome ou telefone"
            className="w-full bg-transparent text-black placeholder:text-gray-400 focus:outline-none"
          />
        </div>

        {filtrados.length === 0 ? (
          <EmptyState
            icon={Users}
            title={clientes.length === 0 ? 'Nenhuma cliente cadastrada' : 'Nenhum resultado'}
            subtitle={clientes.length === 0 ? 'Toque em "+" para cadastrar a primeira cliente.' : undefined}
          />
        ) : (
          <div className="space-y-2">
            {filtrados.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm active:bg-gray-50"
              >
                <button
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  onClick={() => navigate(`/clientes/${c.id}`)}
                >
                  {c.foto ? (
                    <img src={c.foto} alt={c.nome} className="h-11 w-11 flex-none rounded-full object-cover" />
                  ) : (
                    <div className="flex h-11 w-11 flex-none items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                      {c.nome.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-gray-900">{c.nome}</p>
                    {c.telefone && <p className="truncate text-sm text-gray-500">{c.telefone}</p>}
                  </div>
                </button>
                <button
                  onClick={() => abrirEdicao(c)}
                  className="flex-none rounded-full p-2 text-gray-400 hover:bg-gray-100"
                  aria-label={`Editar ${c.nome}`}
                >
                  <Pencil size={18} />
                </button>
                <button
                  onClick={() => setParaExcluir(c)}
                  className="flex-none rounded-full p-2 text-red-500 hover:bg-red-50"
                  aria-label={`Excluir ${c.nome}`}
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
          title={editando ? 'Editar cliente' : 'Nova cliente'}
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
                disabled={!form.nome.trim()}
                className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white disabled:opacity-40"
              >
                Salvar
              </button>
            </>
          }
        >
          <PhotoCapture label="Foto" value={form.foto} onChange={(v) => setForm((f) => ({ ...f, foto: v }))} />
          <Field label="Nome">
            <input
              className={inputClass}
              value={form.nome}
              onChange={(e) => setForm((f) => ({ ...f, nome: e.target.value }))}
              placeholder="Ex: Maria Silva"
            />
          </Field>
          <Field label="Telefone">
            <input
              inputMode="numeric"
              className={inputClass}
              value={form.telefone}
              onChange={(e) => setForm((f) => ({ ...f, telefone: formatTelefoneInput(e.target.value) }))}
              placeholder="Ex: 11 91234-5678"
            />
          </Field>
          <Field label="Data de nascimento">
            <input
              type="date"
              className={inputClass}
              value={form.dataNascimento}
              onChange={(e) => setForm((f) => ({ ...f, dataNascimento: e.target.value }))}
            />
          </Field>
          <Field label="Endereço">
            <input
              className={inputClass}
              value={form.endereco}
              onChange={(e) => setForm((f) => ({ ...f, endereco: e.target.value }))}
              placeholder="Ex: Rua das Flores, 123"
            />
          </Field>
          <Field label="Alergias / contraindicações">
            <textarea
              className={inputClass}
              rows={2}
              value={form.alergias}
              onChange={(e) => setForm((f) => ({ ...f, alergias: e.target.value }))}
              placeholder="Ex: alergia a determinado produto"
            />
          </Field>
          <Field label="Observações">
            <textarea
              className={inputClass}
              rows={2}
              value={form.observacoes}
              onChange={(e) => setForm((f) => ({ ...f, observacoes: e.target.value }))}
              placeholder="Anotações gerais sobre a cliente"
            />
          </Field>
        </Modal>
      )}

      {paraExcluir && (
        <ConfirmDialog
          title="Excluir cliente"
          message={`Tem certeza que deseja excluir "${paraExcluir.nome}"? Isso também remove seus agendamentos, pagamentos e fotos.`}
          confirmLabel="Excluir"
          danger
          onConfirm={confirmarExclusao}
          onCancel={() => setParaExcluir(null)}
        />
      )}
    </div>
  )
}
