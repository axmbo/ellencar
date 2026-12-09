import Dexie, { type EntityTable } from 'dexie'

export type Tipo = 'pagar' | 'receber'
export type ModoJuros = 'nenhum' | 'simples' | 'composto'

export interface Juros {
  modo: ModoJuros
  /** Multa única por atraso, em % do valor. */
  multaPct: number
  /** Juros ao mês, em %. */
  jurosMesPct: number
}

export interface Conta {
  id?: number
  tipo: Tipo
  descricao: string
  /** Quem recebe (a pagar) ou quem deve (a receber). */
  pessoa: string
  categoria: string
  /** Valor original, em centavos. */
  valor: number
  /** 'AAAA-MM-DD' */
  vencimento: string
  juros: Juros
  /** Data em que foi paga/recebida. Ausente = pendente. */
  pagoEm?: string
  /** Valor efetivamente pago/recebido, em centavos (com juros). */
  valorPago?: number
  obs: string
  /** Contas geradas juntas (recorrência ou parcelamento) compartilham a série. */
  serie?: string
  parcela?: number
  totalParcelas?: number
  criadoEm: string
}

export const db = new Dexie('ellencar') as Dexie & {
  contas: EntityTable<Conta, 'id'>
}

db.version(1).stores({
  contas: '++id, tipo, vencimento, pagoEm, serie',
})

export const CATEGORIAS_PADRAO = [
  'Moradia',
  'Contas de casa',
  'Cartão de crédito',
  'Empréstimo',
  'Saúde',
  'Educação',
  'Transporte',
  'Mercado',
  'Lazer',
  'Salário',
  'Serviços prestados',
  'Empréstimo a alguém',
  'Outros',
]
