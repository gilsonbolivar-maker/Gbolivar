import { ArrowLeft, Trash2, Undo2 } from 'lucide-react'
import { useState } from 'react'
import { FaceDiagram } from './FaceDiagram'
import { inputClass } from './Modal'
import { newId } from '../db/db'
import type { MapaBotox, PontoAplicacao } from '../db/types'

// inputClass já vem com w-full, o que atrapalha dentro de uma linha flex
// (a largura fixa de "UI" perde pro w-full na cascata do Tailwind e a
// linha inteira desalinha). Nas linhas de ponto usamos essa variante sem
// largura fixa, deixando flex-1/w-20 decidirem o tamanho de cada campo.
const rowInputClass = inputClass.replace('w-full ', '')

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

  const totalUnidades = pontos.reduce((sum, p) => sum + (p.unidades ?? 0), 0)

  function handlePick(x: number, y: number) {
    setPontos((prev) => [...prev, { id: newId(), x, y }])
  }

  function updatePonto(id: string, patch: Partial<PontoAplicacao>) {
    setPontos((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  function removerPonto(id: string) {
    setPontos((prev) => prev.filter((p) => p.id !== id))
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
          cada ponto de aplicação.
        </p>

        <FaceDiagram onPick={handlePick}>
          {pontos.map((p, i) => (
            <div
              key={p.id}
              className="absolute flex h-6 w-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white shadow ring-2 ring-white"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              {i + 1}
            </div>
          ))}
        </FaceDiagram>

        <div className="mt-3 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {pontos.length} ponto(s) marcado(s){totalUnidades > 0 ? ` · ${totalUnidades} UI no total` : ''}
          </p>
          {pontos.length > 0 && (
            <button onClick={removerUltimo} className="flex items-center gap-1 text-sm font-medium text-gray-500">
              <Undo2 size={14} /> Desfazer último
            </button>
          )}
        </div>

        {pontos.length > 0 && (
          <div className="mt-4 space-y-2">
            {pontos.map((p, i) => (
              <div key={p.id} className="flex items-center gap-2 rounded-xl bg-gray-50 p-3">
                <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <input
                  className={`${rowInputClass} min-w-0 flex-1`}
                  placeholder="Ex: Glabela, Testa, Pés de galinha"
                  value={p.regiao ?? ''}
                  onChange={(e) => updatePonto(p.id, { regiao: e.target.value })}
                />
                <input
                  className={`${rowInputClass} w-20 flex-none`}
                  inputMode="numeric"
                  placeholder="UI"
                  value={p.unidades ?? ''}
                  onChange={(e) => {
                    const v = e.target.value
                    updatePonto(p.id, { unidades: v ? parseFloat(v.replace(',', '.')) : undefined })
                  }}
                />
                <button
                  onClick={() => removerPonto(p.id)}
                  className="flex-none rounded-full p-2 text-red-500 hover:bg-red-50"
                  aria-label="Remover ponto"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Data</span>
            <input type="date" className={inputClass} value={data} onChange={(e) => setData(e.target.value)} />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-gray-700">Produto</span>
            <input
              className={inputClass}
              value={produto}
              onChange={(e) => setProduto(e.target.value)}
              placeholder="Ex: Botox, Dysport"
            />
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
    </div>
  )
}
