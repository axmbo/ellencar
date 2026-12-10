import { describe, expect, it } from 'vitest'
import { formatarPercentual, formatarReais, lerPercentual, lerReais, paraCampo } from './dinheiro'

// O Intl separa "R$" do número com espaço não separável (U+00A0).
const NBSP = ' '

describe('formatarReais', () => {
  it.each([
    [123_456, `R$${NBSP}1.234,56`],
    [5, `R$${NBSP}0,05`],
    [0, `R$${NBSP}0,00`],
    [100_000_000, `R$${NBSP}1.000.000,00`],
    [-500, `-R$${NBSP}5,00`],
  ])('%i centavos → %s', (centavos, texto) => {
    expect(formatarReais(centavos)).toBe(texto)
  })
})

describe('lerReais', () => {
  it.each([
    ['1.234,56', 123_456],
    ['1234,56', 123_456],
    ['1234.56', 123_456],
    ['R$ 10', 1_000],
    ['R$1.000,00', 100_000],
    [`R$${NBSP}1.234,56`, 123_456],
    ['  15,5  ', 1_550],
    ['0,1', 10],
    ['0', 0],
    // vários pontos sem vírgula = separador de milhar
    ['1.234.567', 123_456_700],
    // sem vírgula, ponto seguido de exatamente 3 dígitos = separador de milhar
    ['1.234', 123_400],
    // ponto flutuante: 0,29 × 100 = 28,999… → arredonda para 29
    ['0,29', 29],
    // mais de duas casas: arredonda ao centavo
    ['10,999', 1_100],
  ])('"%s" → %i centavos', (texto, centavos) => {
    expect(lerReais(texto)).toBe(centavos)
  })

  it.each(['', '   ', 'R$', 'abc', '-5', '-5,00', '1,2,3'])('"%s" é inválido → null', (texto) => {
    expect(lerReais(texto)).toBeNull()
  })

  it('volta ao mesmo valor depois de passar por paraCampo', () => {
    expect(lerReais(paraCampo(123_456))).toBe(123_456)
  })
})

describe('paraCampo', () => {
  it.each([
    [123_456, '1234,56'],
    [5, '0,05'],
    [0, '0,00'],
    [1_000, '10,00'],
  ])('%i centavos → "%s"', (centavos, texto) => {
    expect(paraCampo(centavos)).toBe(texto)
  })
})

describe('lerPercentual', () => {
  it.each([
    ['2', 2],
    ['1,5', 1.5],
    ['0.33', 0.33],
    ['2%', 2],
    [' 2 % ', 2],
    ['0', 0],
    // campo vazio = sem multa/juros
    ['', 0],
    ['  ', 0],
  ])('"%s" → %d', (texto, n) => {
    expect(lerPercentual(texto)).toBe(n)
  })

  it.each(['abc', '-1', '1,2,3'])('"%s" é inválido → null', (texto) => {
    expect(lerPercentual(texto)).toBeNull()
  })
})

describe('formatarPercentual', () => {
  it.each([
    [2, '2%'],
    [1.5, '1,5%'],
    [0.033, '0,033%'],
    [1 / 3, '0,3333%'],
  ])('%d → %s', (n, texto) => {
    expect(formatarPercentual(n)).toBe(texto)
  })
})
