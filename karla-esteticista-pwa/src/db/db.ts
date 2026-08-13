import { openDB, type DBSchema, type IDBPDatabase } from 'idb'
import type { Agendamento, Cliente, FotoRegistro, MapaBotox, Pagamento, Servico } from './types'

interface KarlaDB extends DBSchema {
  clientes: { key: string; value: Cliente; indexes: { nome: string } }
  servicos: { key: string; value: Servico }
  agendamentos: { key: string; value: Agendamento; indexes: { clienteId: string; data: string } }
  pagamentos: { key: string; value: Pagamento; indexes: { clienteId: string; data: string } }
  fotos: { key: string; value: FotoRegistro; indexes: { clienteId: string } }
  mapasBotox: { key: string; value: MapaBotox; indexes: { clienteId: string } }
}

const DB_NAME = 'karla-esteticista-db'
// v2: adicionado o armazenamento "mapasBotox" (marcações no rosto).
const DB_VERSION = 2

let dbPromise: Promise<IDBPDatabase<KarlaDB>> | null = null

export function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<KarlaDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        if (oldVersion < 1) {
          const clientes = db.createObjectStore('clientes', { keyPath: 'id' })
          clientes.createIndex('nome', 'nome')

          db.createObjectStore('servicos', { keyPath: 'id' })

          const agendamentos = db.createObjectStore('agendamentos', { keyPath: 'id' })
          agendamentos.createIndex('clienteId', 'clienteId')
          agendamentos.createIndex('data', 'data')

          const pagamentos = db.createObjectStore('pagamentos', { keyPath: 'id' })
          pagamentos.createIndex('clienteId', 'clienteId')
          pagamentos.createIndex('data', 'data')

          const fotos = db.createObjectStore('fotos', { keyPath: 'id' })
          fotos.createIndex('clienteId', 'clienteId')
        }
        if (oldVersion < 2) {
          const mapas = db.createObjectStore('mapasBotox', { keyPath: 'id' })
          mapas.createIndex('clienteId', 'clienteId')
        }
      }
    })
  }
  return dbPromise
}

export function newId(): string {
  if ('randomUUID' in crypto) return crypto.randomUUID()
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}
