// Tipos de dados usados no app. Tudo fica salvo no dispositivo (IndexedDB) —
// não existe servidor/backend nesta versão, então o app funciona offline.

export interface Cliente {
  id: string
  nome: string
  telefone: string
  dataNascimento?: string
  endereco?: string
  alergias?: string
  observacoes?: string
  foto?: string // base64 (data:image/jpeg;base64,...)
  criadoEm: string
}

export interface Servico {
  id: string
  nome: string
  categoria?: string
  preco: number
  duracaoMinutos?: number
  descricao?: string
  ativo: boolean
  criadoEm: string
}

export type StatusAgendamento = 'Agendado' | 'Concluído' | 'Cancelado'

export interface Agendamento {
  id: string
  clienteId: string
  servicoId?: string
  data: string // YYYY-MM-DD
  hora: string // HH:mm
  status: StatusAgendamento
  observacoes?: string
  criadoEm: string
}

export type FormaPagamento = 'Dinheiro' | 'Pix' | 'Cartão de Débito' | 'Cartão de Crédito' | 'Outro'

export interface Pagamento {
  id: string
  clienteId: string
  agendamentoId?: string
  valor: number
  formaPagamento: FormaPagamento
  data: string // YYYY-MM-DD
  observacoes?: string
  criadoEm: string
}

export type TipoFoto = 'Antes' | 'Depois'

export interface FotoRegistro {
  id: string
  clienteId: string
  servicoId?: string
  tipo: TipoFoto
  dataUrl: string // base64
  data: string // YYYY-MM-DD
  observacoes?: string
  criadoEm: string
}

export interface ConfigNegocio {
  nomeProfissional: string
  telefone: string
  nomeNegocio: string
}

// Ponto marcado no rosto (mapa de aplicação de botox/toxina). x e y são
// porcentagem (0-100) da posição dentro do diagrama do rosto, o que faz o
// marcador funcionar em qualquer tamanho de tela.
export interface PontoAplicacao {
  id: string
  x: number
  y: number
  regiao?: string
  unidades?: number
}

export interface MapaBotox {
  id: string
  clienteId: string
  data: string // YYYY-MM-DD
  produto?: string
  pontos: PontoAplicacao[]
  observacoes?: string
  criadoEm: string
}
