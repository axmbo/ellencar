import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  dataCurta,
  dataLonga,
  deISO,
  diasEntre,
  hojeISO,
  mesAtual,
  mesDe,
  navegarMes,
  nomeMes,
  paraISO,
  somarMeses,
} from './datas'

afterEach(() => {
  vi.useRealTimers()
})

describe('paraISO / deISO', () => {
  it('formata com zeros à esquerda', () => {
    expect(paraISO(new Date(2026, 0, 5))).toBe('2026-01-05')
  })

  it('lê como meia-noite local', () => {
    const d = deISO('2026-12-12')
    expect([d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()]).toEqual([2026, 11, 12, 0])
  })

  it('ida e volta preserva a data', () => {
    expect(paraISO(deISO('2024-02-29'))).toBe('2024-02-29')
  })

  it('ida e volta preserva o dia em que a meia-noite não existiu (início do horário de verão, 04/11/2018)', () => {
    expect(paraISO(deISO('2018-11-04'))).toBe('2018-11-04')
  })
})

describe('hojeISO / mesAtual', () => {
  it('usa a data local, não a UTC (23h em São Paulo já é o dia seguinte em UTC)', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 12, 23, 30) })
    expect(hojeISO()).toBe('2026-12-12')
  })

  it('mês atual no formato AAAA-MM', () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 30) })
    expect(mesAtual()).toBe('2026-12')
  })
})

describe('diasEntre', () => {
  it.each([
    ['2026-12-01', '2026-12-12', 11],
    ['2026-12-12', '2026-12-01', -11],
    ['2026-12-12', '2026-12-12', 0],
    ['2026-12-31', '2027-01-01', 1],
    ['2024-02-28', '2024-03-01', 2],
    ['2026-02-28', '2026-03-01', 1],
    // horário de verão: dias de 23 h e de 25 h
    ['2018-11-03', '2018-11-05', 2],
    ['2019-02-16', '2019-02-18', 2],
    ['2018-11-04', '2019-02-17', 105],
  ])('de %s até %s = %i', (a, b, dias) => {
    expect(diasEntre(a, b)).toBe(dias)
  })
})

describe('somarMeses', () => {
  it.each([
    ['2026-12-12', 1, '2027-01-12'],
    ['2026-12-12', 0, '2026-12-12'],
    ['2026-12-12', 12, '2027-12-12'],
    ['2026-01-15', -1, '2025-12-15'],
    // dia que não existe no mês de destino → último dia do mês
    ['2026-01-31', 1, '2026-02-28'],
    ['2024-01-31', 1, '2024-02-29'],
    ['2026-03-31', -1, '2026-02-28'],
    ['2026-01-31', 3, '2026-04-30'],
    // não acumula o corte: parte sempre do dia original
    ['2026-01-31', 2, '2026-03-31'],
    // cai no dia em que a meia-noite não existiu
    ['2018-10-04', 1, '2018-11-04'],
  ])('%s + %i meses = %s', (iso, n, esperado) => {
    expect(somarMeses(iso, n)).toBe(esperado)
  })
})

describe('meses', () => {
  it('mesDe extrai AAAA-MM', () => {
    expect(mesDe('2026-12-12')).toBe('2026-12')
  })

  it.each([
    ['2026-12', 1, '2027-01'],
    ['2026-01', -1, '2025-12'],
    ['2026-03', -1, '2026-02'],
    ['2026-06', 0, '2026-06'],
  ])('navegarMes(%s, %i) = %s', (mes, delta, esperado) => {
    expect(navegarMes(mes, delta)).toBe(esperado)
  })

  it.each([
    ['2026-12', 'Dezembro de 2026'],
    ['2026-03', 'Março de 2026'],
    ['2027-01', 'Janeiro de 2027'],
  ])('nomeMes(%s) = %s', (mes, nome) => {
    expect(nomeMes(mes)).toBe(nome)
  })
})

describe('formatação para exibição', () => {
  it('dataCurta = DD/MM', () => {
    expect(dataCurta('2026-12-12')).toBe('12/12')
    expect(dataCurta('2026-01-05')).toBe('05/01')
  })

  it('dataLonga = DD/MM/AAAA', () => {
    expect(dataLonga('2026-01-05')).toBe('05/01/2026')
  })
})
