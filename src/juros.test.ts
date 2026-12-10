import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Conta, Juros } from './db'
import { calcularJuros, situacao, valorAtual } from './juros'

const SEM_JUROS: Juros = { modo: 'nenhum', multaPct: 0, jurosMesPct: 0 }
const BOLETO: Juros = { modo: 'simples', multaPct: 2, jurosMesPct: 1 }
const COMPOSTO: Juros = { modo: 'composto', multaPct: 2, jurosMesPct: 1 }

function conta(campos: Partial<Conta> = {}): Conta {
  return {
    tipo: 'pagar',
    descricao: 'Luz',
    pessoa: '',
    categoria: 'Contas de casa',
    valor: 10_000,
    vencimento: '2026-12-10',
    juros: SEM_JUROS,
    obs: '',
    criadoEm: '2026-12-01T12:00:00.000Z',
    ...campos,
  }
}

afterEach(() => {
  vi.useRealTimers()
})

describe('calcularJuros', () => {
  it('sem atraso não cobra multa nem juros, mesmo com juros configurados', () => {
    expect(calcularJuros(conta({ juros: BOLETO }), '2026-12-10')).toEqual({
      diasAtraso: 0,
      multa: 0,
      juros: 0,
      total: 10_000,
    })
  })

  it('pagamento antecipado conta zero dias de atraso', () => {
    expect(calcularJuros(conta({ juros: BOLETO }), '2026-12-01')).toEqual({
      diasAtraso: 0,
      multa: 0,
      juros: 0,
      total: 10_000,
    })
  })

  it('modo nenhum conta os dias de atraso, mas não cobra nada', () => {
    expect(calcularJuros(conta(), '2026-12-20')).toEqual({ diasAtraso: 10, multa: 0, juros: 0, total: 10_000 })
  })

  describe('simples (boleto): multa única + mora pro rata die', () => {
    it('1 dia de atraso já cobra a multa inteira', () => {
      // multa 2% de R$ 100 = R$ 2; mora 100 × (1%/30) × 1 = 3,33 centavos → 3
      expect(calcularJuros(conta({ juros: BOLETO }), '2026-12-11')).toEqual({
        diasAtraso: 1,
        multa: 200,
        juros: 3,
        total: 10_203,
      })
    })

    it('10 dias de atraso', () => {
      // mora 10_000 × (0,01/30) × 10 = 33,33 → 33
      expect(calcularJuros(conta({ juros: BOLETO }), '2026-12-20')).toEqual({
        diasAtraso: 10,
        multa: 200,
        juros: 33,
        total: 10_233,
      })
    })

    it('mora cresce linearmente: 90 dias = 3 × 1%', () => {
      expect(calcularJuros(conta({ juros: BOLETO }), '2027-03-10')).toEqual({
        diasAtraso: 90,
        multa: 200,
        juros: 300,
        total: 10_500,
      })
    })
  })

  describe('composto: multa única + valor × ((1 + taxa)^(dias/30) − 1)', () => {
    it('30 dias equivale a um mês de juros', () => {
      expect(calcularJuros(conta({ juros: COMPOSTO }), '2027-01-09')).toEqual({
        diasAtraso: 30,
        multa: 200,
        juros: 100,
        total: 10_300,
      })
    })

    it('90 dias capitaliza: 10_000 × (1,01³ − 1) = 303,01 → 303', () => {
      expect(calcularJuros(conta({ juros: COMPOSTO }), '2027-03-10')).toEqual({
        diasAtraso: 90,
        multa: 200,
        juros: 303,
        total: 10_503,
      })
    })

    it('fração de mês usa expoente fracionário: 15 dias = 10_000 × (1,01^0,5 − 1) = 49,88 → 50', () => {
      expect(calcularJuros(conta({ juros: COMPOSTO }), '2026-12-25').juros).toBe(50)
    })
  })

  it('arredonda multa e juros ao centavo separadamente', () => {
    // valor R$ 3,33: multa 2% = 6,66 → 7; mora 333 × (0,01/30) × 1 = 0,111 → 0
    expect(calcularJuros(conta({ valor: 333, juros: BOLETO }), '2026-12-11')).toEqual({
      diasAtraso: 1,
      multa: 7,
      juros: 0,
      total: 340,
    })
  })

  it('aceita multa e juros fracionários', () => {
    // multa 0,5% de 10_000 = 50; mora 10_000 × (0,33%/30) × 30 = 33
    const juros: Juros = { modo: 'simples', multaPct: 0.5, jurosMesPct: 0.33 }
    expect(calcularJuros(conta({ juros }), '2027-01-09')).toMatchObject({ multa: 50, juros: 33, total: 10_083 })
  })

  it('sem data de pagamento, calcula até hoje', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 20, 15, 0) })
    expect(calcularJuros(conta({ juros: BOLETO })).diasAtraso).toBe(10)
  })
})

describe('situacao', () => {
  const HOJE = '2026-12-10'

  it.each([
    ['2026-12-09', 'atrasada'],
    ['2026-12-10', 'hoje'],
    ['2026-12-11', 'breve'],
    ['2026-12-13', 'breve'],
    ['2026-12-14', 'em-dia'],
  ] as const)('vencimento %s → %s', (vencimento, esperada) => {
    expect(situacao(conta({ vencimento }), HOJE)).toBe(esperada)
  })

  it('conta paga é paga mesmo com vencimento passado', () => {
    expect(situacao(conta({ vencimento: '2026-11-01', pagoEm: '2026-11-05' }), HOJE)).toBe('paga')
  })

  it('sem data, usa hoje', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 10, 9, 0) })
    expect(situacao(conta({ vencimento: '2026-12-10' }))).toBe('hoje')
  })
})

describe('valorAtual', () => {
  it('conta paga usa o valor efetivamente pago', () => {
    expect(valorAtual(conta({ pagoEm: '2026-12-15', valorPago: 10_150, juros: BOLETO }))).toBe(10_150)
  })

  it('conta paga sem valorPago usa o valor original', () => {
    expect(valorAtual(conta({ pagoEm: '2026-12-15' }))).toBe(10_000)
  })

  it('conta pendente usa o valor atualizado com juros até hoje', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 20, 8, 0) })
    expect(valorAtual(conta({ juros: BOLETO }))).toBe(10_233)
  })
})
