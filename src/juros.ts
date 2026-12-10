import type { Conta } from './db'
import { diasEntre, hojeISO } from './datas'

export interface CalculoJuros {
  diasAtraso: number
  multa: number
  juros: number
  total: number
}

/**
 * Calcula o valor atualizado de uma conta para uma data de pagamento.
 * - simples (boleto): multa única + juros de mora pro rata die (taxa mensal / 30 por dia)
 * - composto: multa única + valor × ((1 + taxa)^(dias/30) − 1)
 */
export function calcularJuros(
  conta: Pick<Conta, 'valor' | 'vencimento' | 'juros'>,
  dataPagamento: string = hojeISO(),
): CalculoJuros {
  const diasAtraso = Math.max(0, diasEntre(conta.vencimento, dataPagamento))
  const { modo, multaPct, jurosMesPct } = conta.juros
  if (modo === 'nenhum' || diasAtraso === 0) {
    return { diasAtraso, multa: 0, juros: 0, total: conta.valor }
  }
  const multa = Math.round((conta.valor * multaPct) / 100)
  const taxa = jurosMesPct / 100
  const juros =
    modo === 'simples'
      ? Math.round(conta.valor * (taxa / 30) * diasAtraso)
      : Math.round(conta.valor * (Math.pow(1 + taxa, diasAtraso / 30) - 1))
  return { diasAtraso, multa, juros, total: conta.valor + multa + juros }
}

export type Situacao = 'paga' | 'atrasada' | 'hoje' | 'breve' | 'em-dia'

export function situacao(conta: Conta, hoje: string = hojeISO()): Situacao {
  if (conta.pagoEm) return 'paga'
  const d = diasEntre(hoje, conta.vencimento)
  if (d < 0) return 'atrasada'
  if (d === 0) return 'hoje'
  if (d <= 3) return 'breve'
  return 'em-dia'
}

/** Valor que conta para os totais: pago (se pago) ou atualizado até hoje (se pendente). */
export function valorAtual(conta: Conta): number {
  if (conta.pagoEm) return conta.valorPago ?? conta.valor
  return calcularJuros(conta).total
}
