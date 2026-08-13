import { ArrowLeft, Camera, ImageOff, MapPin, Phone, Plus, Syringe, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { FaceDiagram } from '../components/FaceDiagram'
import { MapaBotoxEditor } from '../components/MapaBotoxEditor'
import { Field, Modal, inputClass } from '../components/Modal'
import { PhotoCapture } from '../components/PhotoCapture'
import { useData } from '../context/DataContext'
import type { FotoRegistro, MapaBotox, PontoAplicacao, TipoFoto } from '../db/types'
import { formatDateBR, todayISO } from '../utils'

const emptyFotoForm = {
  tipo: 'Antes' as TipoFoto,
  data: todayISO(),
  observacoes: '',
  dataUrl: undefined as string | undefined
}

export function ClienteDetalhe() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { clientes, agendamentos, servicos, fotos, addFoto, deleteFoto, mapasBotox, addMapaBotox, updateMapaBotox, deleteMapaBotox } =
    useData()

  const cliente = clientes.find((c) => c.id === id)
  const [mostrarFotoForm, setMostrarFotoForm] = useState(false)
  const [fotoForm, setFotoForm] = useState(emptyFotoForm)
  const [fotoParaExcluir, setFotoParaExcluir] = useState<FotoRegistro | null>(null)
  const [fotoAmpliada, setFotoAmpliada] = useState<FotoRegistro | null>(null)
  const [editorMapaAberto, setEditorMapaAberto] = useState(false)
  const [mapaEditando, setMapaEditando] = useState<MapaBotox | null>(null)
  const [mapaParaExcluir, setMapaParaExcluir] = useState<MapaBotox | null>(null)

  const historico = useMemo(
    () =>
      agendamentos
        .filter((a) => a.clienteId === id)
        .sort((a, b) => (b.data + b.hora).localeCompare(a.data + a.hora)),
    [agendamentos, id]
  )
  const fotosCliente = useMemo(
    () => fotos.filter((f) => f.clienteId === id).sort((a, b) => b.data.localeCompare(a.data)),
    [fotos, id]
  )
  const mapasCliente = useMemo(
    () => mapasBotox.filter((m) => m.clienteId === id).sort((a, b) => b.data.localeCompare(a.data)),
    [mapasBotox, id]
  )

  function servicoNome(sid?: string) {
    return servicos.find((s) => s.id === sid)?.nome
  }

  async function salvarFoto() {
    if (!fotoForm.dataUrl || !id) return
    await addFoto({
      clienteId: id,
      tipo: fotoForm.tipo,
      data: fotoForm.data,
      observacoes: fotoForm.observacoes.trim() || undefined,
      dataUrl: fotoForm.dataUrl
    })
    setFotoForm(emptyFotoForm)
    setMostrarFotoForm(false)
  }

  async function confirmarExclusaoFoto() {
    if (!fotoParaExcluir) return
    await deleteFoto(fotoParaExcluir.id)
    setFotoParaExcluir(null)
  }

  function abrirNovoMapa() {
    setMapaEditando(null)
    setEditorMapaAberto(true)
  }

  function abrirEdicaoMapa(m: MapaBotox) {
    setMapaEditando(m)
    setEditorMapaAberto(true)
  }

  async function salvarMapa(dados: { data: string; produto: string; observacoes: string; pontos: PontoAplicacao[] }) {
    if (!id) return
    if (mapaEditando) {
      await updateMapaBotox(mapaEditando.id, dados)
    } else {
      await addMapaBotox({ clienteId: id, ...dados })
    }
    setEditorMapaAberto(false)
    setMapaEditando(null)
  }

  async function confirmarExclusaoMapa() {
    if (!mapaParaExcluir) return
    await deleteMapaBotox(mapaParaExcluir.id)
    setMapaParaExcluir(null)
  }

  if (!cliente) {
    return (
      <div className="p-5">
        <Link to="/clientes" className="mb-4 inline-flex items-center gap-1 text-brand-700">
          <ArrowLeft size={18} /> Voltar
        </Link>
        <p className="text-gray-500">Cliente não encontrada.</p>
      </div>
    )
  }

  return (
    <div>
      <div className="sticky top-0 z-30 border-b border-brand-100 bg-brand-50/95 px-5 pb-4 pt-6 backdrop-blur">
        <button onClick={() => navigate(-1)} className="mb-3 inline-flex items-center gap-1 text-sm text-brand-700">
          <ArrowLeft size={16} /> Voltar
        </button>
        <div className="flex items-center gap-3">
          {cliente.foto ? (
            <img src={cliente.foto} alt={cliente.nome} className="h-16 w-16 rounded-full object-cover" />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-100 text-xl font-bold text-brand-700">
              {cliente.nome.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-bold text-brand-900">{cliente.nome}</h1>
            {cliente.telefone && (
              <p className="flex items-center gap-1 text-sm text-brand-700/80">
                <Phone size={13} /> {cliente.telefone}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="px-5 py-4">
        {(cliente.alergias || cliente.observacoes || cliente.endereco || cliente.dataNascimento) && (
          <div className="mb-5 space-y-2 rounded-xl bg-white p-4 shadow-sm text-sm">
            {cliente.dataNascimento && (
              <p>
                <span className="font-medium text-gray-700">Nascimento: </span>
                <span className="text-gray-600">{formatDateBR(cliente.dataNascimento)}</span>
              </p>
            )}
            {cliente.endereco && (
              <p>
                <span className="font-medium text-gray-700">Endereço: </span>
                <span className="text-gray-600">{cliente.endereco}</span>
              </p>
            )}
            {cliente.alergias && (
              <p>
                <span className="font-medium text-red-700">Alergias/contraindicações: </span>
                <span className="text-gray-600">{cliente.alergias}</span>
              </p>
            )}
            {cliente.observacoes && (
              <p>
                <span className="font-medium text-gray-700">Observações: </span>
                <span className="text-gray-600">{cliente.observacoes}</span>
              </p>
            )}
          </div>
        )}

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Fotos antes/depois</h2>
          <button
            onClick={() => setMostrarFotoForm(true)}
            className="flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <Camera size={14} /> Adicionar
          </button>
        </div>

        {fotosCliente.length === 0 ? (
          <EmptyState icon={ImageOff} title="Nenhuma foto registrada" />
        ) : (
          <div className="mb-6 grid grid-cols-3 gap-2">
            {fotosCliente.map((f) => (
              <div key={f.id} className="relative">
                <button className="block w-full" onClick={() => setFotoAmpliada(f)}>
                  <img src={f.dataUrl} alt={f.tipo} className="aspect-square w-full rounded-lg object-cover" />
                  <span
                    className={`absolute left-1 top-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-white ${
                      f.tipo === 'Antes' ? 'bg-gray-700' : 'bg-brand-600'
                    }`}
                  >
                    {f.tipo}
                  </span>
                </button>
                <button
                  onClick={() => setFotoParaExcluir(f)}
                  className="absolute -right-1 -top-1 rounded-full bg-red-600 p-1 text-white shadow"
                  aria-label="Excluir foto"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-bold text-gray-900">Mapa de aplicação</h2>
          <button
            onClick={abrirNovoMapa}
            className="flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1.5 text-sm font-medium text-white"
          >
            <Syringe size={14} /> Novo mapa
          </button>
        </div>

        {mapasCliente.length === 0 ? (
          <EmptyState icon={MapPin} title="Nenhum mapa registrado" subtitle="Marque visualmente os pontos de aplicação no rosto." />
        ) : (
          <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {mapasCliente.map((m) => (
              <div key={m.id} className="relative rounded-xl bg-white p-2 shadow-sm">
                <button className="block w-full" onClick={() => abrirEdicaoMapa(m)}>
                  <FaceDiagram>
                    {m.pontos.map((p, i) => (
                      <div
                        key={p.id}
                        className="absolute h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 ring-1 ring-white"
                        style={{ left: `${p.x}%`, top: `${p.y}%` }}
                      >
                        <span className="sr-only">Ponto {i + 1}</span>
                      </div>
                    ))}
                  </FaceDiagram>
                  <p className="mt-1 truncate text-center text-xs font-medium text-gray-600">{formatDateBR(m.data)}</p>
                  <p className="truncate text-center text-[11px] text-gray-400">{m.pontos.length} ponto(s)</p>
                </button>
                <button
                  onClick={() => setMapaParaExcluir(m)}
                  className="absolute -right-1 -top-1 rounded-full bg-red-600 p-1 text-white shadow"
                  aria-label="Excluir mapa"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        <h2 className="mb-3 font-bold text-gray-900">Histórico de atendimentos</h2>
        {historico.length === 0 ? (
          <EmptyState icon={Plus} title="Nenhum atendimento registrado" />
        ) : (
          <div className="space-y-2">
            {historico.map((a) => (
              <div key={a.id} className="rounded-xl bg-white p-3.5 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-gray-900">
                    {formatDateBR(a.data)} · {a.hora}
                  </p>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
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
                {servicoNome(a.servicoId) && <p className="text-sm text-gray-500">{servicoNome(a.servicoId)}</p>}
                {a.observacoes && <p className="mt-1 text-sm text-gray-500">{a.observacoes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {mostrarFotoForm && (
        <Modal
          title="Adicionar foto"
          onClose={() => setMostrarFotoForm(false)}
          footer={
            <>
              <button
                onClick={() => setMostrarFotoForm(false)}
                className="flex-1 rounded-lg border border-gray-300 py-2.5 font-medium text-gray-700"
              >
                Cancelar
              </button>
              <button
                onClick={salvarFoto}
                disabled={!fotoForm.dataUrl}
                className="flex-1 rounded-lg bg-brand-600 py-2.5 font-medium text-white disabled:opacity-40"
              >
                Salvar
              </button>
            </>
          }
        >
          <PhotoCapture
            label="Foto"
            value={fotoForm.dataUrl}
            onChange={(v) => setFotoForm((f) => ({ ...f, dataUrl: v }))}
          />
          <Field label="Tipo">
            <div className="flex gap-2">
              {(['Antes', 'Depois'] as TipoFoto[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setFotoForm((f) => ({ ...f, tipo: t }))}
                  className={`flex-1 rounded-lg border py-2 text-sm font-medium ${
                    fotoForm.tipo === t
                      ? 'border-brand-600 bg-brand-50 text-brand-700'
                      : 'border-gray-300 text-gray-600'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Data">
            <input
              type="date"
              className={inputClass}
              value={fotoForm.data}
              onChange={(e) => setFotoForm((f) => ({ ...f, data: e.target.value }))}
            />
          </Field>
          <Field label="Observações">
            <textarea
              className={inputClass}
              rows={2}
              value={fotoForm.observacoes}
              onChange={(e) => setFotoForm((f) => ({ ...f, observacoes: e.target.value }))}
              placeholder="Ex: procedimento realizado, produto usado"
            />
          </Field>
        </Modal>
      )}

      {fotoAmpliada && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setFotoAmpliada(null)}
        >
          <div className="max-w-md">
            <img src={fotoAmpliada.dataUrl} alt={fotoAmpliada.tipo} className="max-h-[80vh] w-full rounded-lg object-contain" />
            <p className="mt-2 text-center text-white">
              {fotoAmpliada.tipo} · {formatDateBR(fotoAmpliada.data)}
            </p>
            {fotoAmpliada.observacoes && (
              <p className="text-center text-sm text-gray-300">{fotoAmpliada.observacoes}</p>
            )}
          </div>
        </div>
      )}

      {fotoParaExcluir && (
        <ConfirmDialog
          title="Excluir foto"
          message="Tem certeza que deseja excluir esta foto?"
          confirmLabel="Excluir"
          danger
          onConfirm={confirmarExclusaoFoto}
          onCancel={() => setFotoParaExcluir(null)}
        />
      )}

      {editorMapaAberto && (
        <MapaBotoxEditor
          clienteNome={cliente.nome}
          mapaExistente={mapaEditando ?? undefined}
          onClose={() => {
            setEditorMapaAberto(false)
            setMapaEditando(null)
          }}
          onSave={salvarMapa}
        />
      )}

      {mapaParaExcluir && (
        <ConfirmDialog
          title="Excluir mapa"
          message={`Tem certeza que deseja excluir o mapa de ${formatDateBR(mapaParaExcluir.data)}?`}
          confirmLabel="Excluir"
          danger
          onConfirm={confirmarExclusaoMapa}
          onCancel={() => setMapaParaExcluir(null)}
        />
      )}
    </div>
  )
}
