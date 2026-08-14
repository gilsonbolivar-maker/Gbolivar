import { ArrowLeft, Minus, Pill, Plus, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { FaceDiagram } from './FaceDiagram'
import { Field, Modal, inputClass } from './Modal'
import { newId } from '../db/db'
import type { MapaBotox, PontoAplicacao } from '../db/types'

interface MapaBotoxEditorProps {
  clienteNome: string
  mapaExistente?: MapaBotox
  onClose: () => void
  onSave: (dados: { data: string; produto: string; observacoes: string; pontos: PontoAplicacao[] }) => void
}

export function MapaBotoxEditor({ clienteNome, mapaExistente, onClose, onSave }: MapaBotoxEditorProps) {
  const [pontos, setPontos] = useState<PontoAplicacao[]>(mapaExistente?.pontos ?? [])
  const [produto, setProduto] = useState(mapaExistente?.produto ?? '')
  const [data, setData] = useState(mapaExistente?.data ?? new Date().toISOString().slice(0, 10))
  const [observacoes, setObservacoes] = useState(mapaExistente?.observacoes ?? '')
  const [pontoAtivoId, setPontoAtivoId] = useState<string | null>(null)

  const totalUnidades = pontos.reduce((sum, p) => sum + (p.unidades ?? 0), 0)
  const pontoAtivoIndex = pontos.findIndex((p) => p.id === pontoAtivoId)
  const pontoAtivo = pontoAtivoIndex >= 0 ? pontos[pontoAtivoIndex] : null

  function handlePick(x: number, y: number) {
    const novo: PontoAplicacao = { id: newId(), x, y, unidades: 0 }
    setPontos((prev) => [...prev, novo])
    // Abre a caixa do ponto na hora, pra já pedir a quantidade de unidades.
    setPontoAtivoId(novo.id)
  }

  function updatePonto(id: string, patch: Partial<PontoAplicacao>) {
    setPontos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  function ajustarUnidades(id: string, delta: number) {
    setPontos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, unidades: Math.max(0, (p.unidades ?? 0) + delta) } : p))
    )
  }

  function removerPonto(id: string) {
    setPontos((prev) => prev.filter((p) => p.id !== id))
    if (pontoAtivoId === id) setPontoAtivoId(null)
  }

  function removerUltimo() {
    setPontos((prev) => prev.slice(0, -1))
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-white text-black">
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
        <button onClick={onClose} className="flex items-center gap-1 text-brand-700">
          <ArrowLeft size={18} /> Voltar
        </button>
        <h2 className="font-bold text-black">Mapa de aplicação</h2>
        <div className="w-14" />
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-4 pb-28">
        <p className="mb-3 text-sm text-gray-500">
          Cliente: <span className="font-medium text-gray-800">{clienteNome}</span> — toque no rosto para marcar
          um ponto novo, ou toque num número para editar.
        </p>

        <FaceDiagram onPick={handlePick}>
          {pontos.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setPontoAtivoId(p.id)
              }}
              className="absolute flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow ring-2 ring-white"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {i + 1}
            </button>
          ))}
        </FaceDiagram>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm text-gray-500">{pontos.length} ponto(s) marcado(s)</p>
          {pontos.length > 0 && (
            <button onClick={removerUltimo} className="flex items-center gap-1 text-sm font-medium text-gray-500">
              <Undo2 size={14} /> Desfazer último
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-200 bg-white p-3">
            <p className="mb-1 flex items-center gap-1 text-xs font-medium text-gray-500">
              <Pill size={13} /> Medicamento
            </p>
            <input
              className="w-full bg-transparent text-black placeholder:text-gray-400 focus:outline-none"
              value={produto}
              onChange={(e) => setProduto(e.target.value)}
              placeholder="Ex: Botox, Dysport"
            />
          </div>
          <div className="rounded-xl border border-brand-100 bg-brand-50 p-3">
            <p className="mb-1 text-xs font-medium text-brand-700/70">Total aplicado</p>
            <p className="text-lg font-bold text-brand-900">
              {totalUnidades} UI <span className="text-xs font-normal text-brand-700/70">· {pontos.length} pt(s)</span>
            </p>
          </div>
        </div>

        {pontos.length > 0 && (
          <div className="mt-4 space-y-2">
            {pontos.map((p, i) => (
              <button
                key={p.id}
                onClick={() => setPontoAtivoId(p.id)}
                className="flex w-full items-center gap-3 rounded-xl bg-gray-50 p-3 text-left"
              >
                <span className="flex h-7 w-7 flex-none items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate text-sm text-gray-700">{p.regiao || 'Toque para nomear a região'}</span>
                <span className="flex-none text-sm font-semibold text-brand-700">{p.unidades ?? 0} UI</span>
              </button>
            ))}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Data</span>
            <input type="date" className={inputClass} value={data} onChange={(e) => setData(e.target.value)} />
          </label>
        </div>
        <label className="mt-4 block">
          <span className="mb-1 block text-sm font-medium text-gray-700">Observações</span>
          <textarea
            className={inputClass}
            rows={2}
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            placeholder="Anotações gerais sobre a aplicação"
          />
        </label>
      </div>

      <div className="flex gap-3 border-t border-gray-100 bg-white px-5 py-4">
        <button onClick={onClose} className="flex-1 rounded-lg border border-gray-300 py-2.5 font-medium text-gray-700">
          Cancelar
        </button>
        <button
          onClick={() => onSave({ data, produto: produto.trim(), observacoes: observacoes.trim(), pontos })}
          disabled={pontos.length === 0}
          className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white disabled:opacity-40"
        >
          Salvar mapa
        </button>
      </div>

      {pontoAtivo && (
        <Modal
          title={`Ponto ${pontoAtivoIndex + 1}`}
          onClose={() => setPontoAtivoId(null)}
          footer={
            <>
              <button
                onClick={() => removerPonto(pontoAtivo.id)}
                className="flex-1 rounded-lg border border-red-200 py-2.5 font-medium text-red-600"
              >
                Remover ponto
              </button>
              <button
                onClick={() => setPontoAtivoId(null)}
                className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white"
              >
                Concluído
              </button>
            </>
          }
        >
          <div className="mb-5">
            <span className="mb-2 block text-center text-sm font-medium text-gray-700">Unidades aplicadas (UI)</span>
            <div className="flex items-center justify-center gap-5">
              <button
                type="button"
                onClick={() => ajustarUnidades(pontoAtivo.id, -1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 text-gray-600 active:bg-gray-100"
                aria-label="Diminuir unidades"
              >
                <Minus size={18} />
              </button>
              <span className="w-16 text-center text-3xl font-bold text-black">{pontoAtivo.unidades ?? 0}</span>
              <button
                type="button"
                onClick={() => ajustarUnidades(pontoAtivo.id, 1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-gray-300 text-gray-600 active:bg-gray-100"
                aria-label="Aumentar unidades"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>
          <Field label="Região (opcional)">
            <input
              className={inputClass}
              value={pontoAtivo.regiao ?? ''}
              onChange={(e) => updatePonto(pontoAtivo.id, { regiao: e.target.value })}
              placeholder="Ex: Glabela, Testa, Pés de galinha"
            />
          </Field>
        </Modal>
      )}
    </div>
  )
}
