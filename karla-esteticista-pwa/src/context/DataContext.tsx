import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getDb, newId } from '../db/db'
import type {
  Agendamento,
  Cliente,
  ConfigNegocio,
  FotoRegistro,
  MapaBotox,
  Pagamento,
  Servico
} from '../db/types'

const CONFIG_KEY = 'karla-config'
const VALORES_OCULTOS_KEY = 'karla-valores-ocultos'

const defaultConfig: ConfigNegocio = {
  nomeProfissional: 'Karla Neves',
  telefone: '',
  nomeNegocio: 'Karla Neves Estética'
}

interface DataContextValue {
  loading: boolean
  clientes: Cliente[]
  servicos: Servico[]
  agendamentos: Agendamento[]
  pagamentos: Pagamento[]
  fotos: FotoRegistro[]
  mapasBotox: MapaBotox[]
  config: ConfigNegocio
  valoresOcultos: boolean

  addCliente: (c: Omit<Cliente, 'id' | 'criadoEm'>) => Promise<Cliente>
  updateCliente: (id: string, c: Partial<Cliente>) => Promise<void>
  deleteCliente: (id: string) => Promise<void>

  addServico: (s: Omit<Servico, 'id' | 'criadoEm'>) => Promise<Servico>
  updateServico: (id: string, s: Partial<Servico>) => Promise<void>
  deleteServico: (id: string) => Promise<void>

  addAgendamento: (a: Omit<Agendamento, 'id' | 'criadoEm'>) => Promise<Agendamento>
  updateAgendamento: (id: string, a: Partial<Agendamento>) => Promise<void>
  deleteAgendamento: (id: string) => Promise<void>

  addPagamento: (p: Omit<Pagamento, 'id' | 'criadoEm'>) => Promise<Pagamento>
  deletePagamento: (id: string) => Promise<void>

  addFoto: (f: Omit<FotoRegistro, 'id' | 'criadoEm'>) => Promise<FotoRegistro>
  deleteFoto: (id: string) => Promise<void>

  addMapaBotox: (m: Omit<MapaBotox, 'id' | 'criadoEm'>) => Promise<MapaBotox>
  updateMapaBotox: (id: string, m: Partial<MapaBotox>) => Promise<void>
  deleteMapaBotox: (id: string) => Promise<void>

  updateConfig: (c: Partial<ConfigNegocio>) => void
  toggleValoresOcultos: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [servicos, setServicos] = useState<Servico[]>([])
  const [agendamentos, setAgendamentos] = useState<Agendamento[]>([])
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([])
  const [fotos, setFotos] = useState<FotoRegistro[]>([])
  const [mapasBotox, setMapasBotox] = useState<MapaBotox[]>([])
  const [config, setConfig] = useState<ConfigNegocio>(() => {
    try {
      const raw = localStorage.getItem(CONFIG_KEY)
      return raw ? { ...defaultConfig, ...JSON.parse(raw) } : defaultConfig
    } catch {
      return defaultConfig
    }
  })
  const [valoresOcultos, setValoresOcultos] = useState<boolean>(() => localStorage.getItem(VALORES_OCULTOS_KEY) === '1')

  useEffect(() => {
    let cancelled = false
    async function load() {
      const db = await getDb()
      const [c, s, a, p, f, m] = await Promise.all([
        db.getAll('clientes'),
        db.getAll('servicos'),
        db.getAll('agendamentos'),
        db.getAll('pagamentos'),
        db.getAll('fotos'),
        db.getAll('mapasBotox')
      ])
      if (cancelled) return
      setClientes(c.sort((x, y) => x.nome.localeCompare(y.nome)))
      setServicos(s.sort((x, y) => x.nome.localeCompare(y.nome)))
      setAgendamentos(a.sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora)))
      setPagamentos(p.sort((x, y) => y.data.localeCompare(x.data)))
      setFotos(f)
      setMapasBotox(m.sort((x, y) => y.data.localeCompare(x.data)))
      setLoading(false)
    }
    load()
    return () => {
      cancelled = true
    }
  }, [])

  const addCliente = useCallback(async (c: Omit<Cliente, 'id' | 'criadoEm'>) => {
    const db = await getDb()
    const novo: Cliente = { ...c, id: newId(), criadoEm: new Date().toISOString() }
    await db.put('clientes', novo)
    setClientes((prev) => [...prev, novo].sort((x, y) => x.nome.localeCompare(y.nome)))
    return novo
  }, [])

  const updateCliente = useCallback(async (id: string, c: Partial<Cliente>) => {
    const db = await getDb()
    const atual = await db.get('clientes', id)
    if (!atual) return
    const atualizado = { ...atual, ...c }
    await db.put('clientes', atualizado)
    setClientes((prev) => prev.map((x) => (x.id === id ? atualizado : x)).sort((x, y) => x.nome.localeCompare(y.nome)))
  }, [])

  const deleteCliente = useCallback(async (id: string) => {
    const db = await getDb()
    const tx = db.transaction(['clientes', 'agendamentos', 'pagamentos', 'fotos', 'mapasBotox'], 'readwrite')
    await tx.objectStore('clientes').delete(id)
    const ags = await tx.objectStore('agendamentos').index('clienteId').getAllKeys(id)
    for (const k of ags) await tx.objectStore('agendamentos').delete(k)
    const pgs = await tx.objectStore('pagamentos').index('clienteId').getAllKeys(id)
    for (const k of pgs) await tx.objectStore('pagamentos').delete(k)
    const fts = await tx.objectStore('fotos').index('clienteId').getAllKeys(id)
    for (const k of fts) await tx.objectStore('fotos').delete(k)
    const mps = await tx.objectStore('mapasBotox').index('clienteId').getAllKeys(id)
    for (const k of mps) await tx.objectStore('mapasBotox').delete(k)
    await tx.done
    setClientes((prev) => prev.filter((x) => x.id !== id))
    setAgendamentos((prev) => prev.filter((x) => x.clienteId !== id))
    setPagamentos((prev) => prev.filter((x) => x.clienteId !== id))
    setFotos((prev) => prev.filter((x) => x.clienteId !== id))
    setMapasBotox((prev) => prev.filter((x) => x.clienteId !== id))
  }, [])

  const addServico = useCallback(async (s: Omit<Servico, 'id' | 'criadoEm'>) => {
    const db = await getDb()
    const novo: Servico = { ...s, id: newId(), criadoEm: new Date().toISOString() }
    await db.put('servicos', novo)
    setServicos((prev) => [...prev, novo].sort((x, y) => x.nome.localeCompare(y.nome)))
    return novo
  }, [])

  const updateServico = useCallback(async (id: string, s: Partial<Servico>) => {
    const db = await getDb()
    const atual = await db.get('servicos', id)
    if (!atual) return
    const atualizado = { ...atual, ...s }
    await db.put('servicos', atualizado)
    setServicos((prev) => prev.map((x) => (x.id === id ? atualizado : x)).sort((x, y) => x.nome.localeCompare(y.nome)))
  }, [])

  const deleteServico = useCallback(async (id: string) => {
    const db = await getDb()
    await db.delete('servicos', id)
    setServicos((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const addAgendamento = useCallback(async (a: Omit<Agendamento, 'id' | 'criadoEm'>) => {
    const db = await getDb()
    const novo: Agendamento = { ...a, id: newId(), criadoEm: new Date().toISOString() }
    await db.put('agendamentos', novo)
    setAgendamentos((prev) => [...prev, novo].sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora)))
    return novo
  }, [])

  const updateAgendamento = useCallback(async (id: string, a: Partial<Agendamento>) => {
    const db = await getDb()
    const atual = await db.get('agendamentos', id)
    if (!atual) return
    const atualizado = { ...atual, ...a }
    await db.put('agendamentos', atualizado)
    setAgendamentos((prev) =>
      prev.map((x) => (x.id === id ? atualizado : x)).sort((x, y) => (x.data + x.hora).localeCompare(y.data + y.hora))
    )
  }, [])

  const deleteAgendamento = useCallback(async (id: string) => {
    const db = await getDb()
    await db.delete('agendamentos', id)
    setAgendamentos((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const addPagamento = useCallback(async (p: Omit<Pagamento, 'id' | 'criadoEm'>) => {
    const db = await getDb()
    const novo: Pagamento = { ...p, id: newId(), criadoEm: new Date().toISOString() }
    await db.put('pagamentos', novo)
    setPagamentos((prev) => [...prev, novo].sort((x, y) => y.data.localeCompare(x.data)))
    return novo
  }, [])

  const deletePagamento = useCallback(async (id: string) => {
    const db = await getDb()
    await db.delete('pagamentos', id)
    setPagamentos((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const addFoto = useCallback(async (f: Omit<FotoRegistro, 'id' | 'criadoEm'>) => {
    const db = await getDb()
    const nova: FotoRegistro = { ...f, id: newId(), criadoEm: new Date().toISOString() }
    await db.put('fotos', nova)
    setFotos((prev) => [...prev, nova])
    return nova
  }, [])

  const deleteFoto = useCallback(async (id: string) => {
    const db = await getDb()
    await db.delete('fotos', id)
    setFotos((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const addMapaBotox = useCallback(async (m: Omit<MapaBotox, 'id' | 'criadoEm'>) => {
    const db = await getDb()
    const novo: MapaBotox = { ...m, id: newId(), criadoEm: new Date().toISOString() }
    await db.put('mapasBotox', novo)
    setMapasBotox((prev) => [...prev, novo].sort((x, y) => y.data.localeCompare(x.data)))
    return novo
  }, [])

  const updateMapaBotox = useCallback(async (id: string, m: Partial<MapaBotox>) => {
    const db = await getDb()
    const atual = await db.get('mapasBotox', id)
    if (!atual) return
    const atualizado = { ...atual, ...m }
    await db.put('mapasBotox', atualizado)
    setMapasBotox((prev) => prev.map((x) => (x.id === id ? atualizado : x)).sort((x, y) => y.data.localeCompare(x.data)))
  }, [])

  const deleteMapaBotox = useCallback(async (id: string) => {
    const db = await getDb()
    await db.delete('mapasBotox', id)
    setMapasBotox((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const updateConfig = useCallback((c: Partial<ConfigNegocio>) => {
    setConfig((prev) => {
      const next = { ...prev, ...c }
      localStorage.setItem(CONFIG_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const toggleValoresOcultos = useCallback(() => {
    setValoresOcultos((prev) => {
      const next = !prev
      localStorage.setItem(VALORES_OCULTOS_KEY, next ? '1' : '0')
      return next
    })
  }, [])

  const value = useMemo<DataContextValue>(
    () => ({
      loading,
      clientes,
      servicos,
      agendamentos,
      pagamentos,
      fotos,
      mapasBotox,
      config,
      valoresOcultos,
      addCliente,
      updateCliente,
      deleteCliente,
      addServico,
      updateServico,
      deleteServico,
      addAgendamento,
      updateAgendamento,
      deleteAgendamento,
      addPagamento,
      deletePagamento,
      addFoto,
      deleteFoto,
      addMapaBotox,
      updateMapaBotox,
      deleteMapaBotox,
      updateConfig,
      toggleValoresOcultos
    }),
    [
      loading,
      clientes,
      servicos,
      agendamentos,
      pagamentos,
      fotos,
      mapasBotox,
      config,
      valoresOcultos,
      addCliente,
      updateCliente,
      deleteCliente,
      addServico,
      updateServico,
      deleteServico,
      addAgendamento,
      updateAgendamento,
      deleteAgendamento,
      addPagamento,
      deletePagamento,
      addFoto,
      deleteFoto,
      addMapaBotox,
      updateMapaBotox,
      deleteMapaBotox,
      updateConfig,
      toggleValoresOcultos
    ]
  )

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData deve ser usado dentro de <DataProvider>')
  return ctx
}
