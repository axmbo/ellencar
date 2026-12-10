// Valores guardados em centavos (inteiros) para não haver erro de arredondamento.

const fmt = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function formatarReais(centavos: number): string {
  return fmt.format(centavos / 100)
}

/** Aceita "1.234,56", "1234,56", "1234.56", "R$ 10" etc. Retorna null se inválido. */
export function lerReais(texto: string): number | null {
  let t = texto.replace(/[R$\s]/g, '')
  if (!t) return null
  if (t.includes(',')) {
    t = t.replace(/\./g, '').replace(',', '.')
  } else if ((t.match(/\./g) || []).length > 1 || /\.\d{3}$/.test(t)) {
    t = t.replace(/\./g, '')
  }
  const n = Number(t)
  if (!Number.isFinite(n) || n < 0) return null
  return Math.round(n * 100)
}

/** Centavos -> texto para campo de edição ("1234,56"). */
export function paraCampo(centavos: number): string {
  return (centavos / 100).toFixed(2).replace('.', ',')
}

/** Lê percentual ("2", "1,5", "0.33"). */
export function lerPercentual(texto: string): number | null {
  const t = texto.replace('%', '').trim().replace(',', '.')
  if (!t) return 0
  const n = Number(t)
  return Number.isFinite(n) && n >= 0 ? n : null
}

export function formatarPercentual(n: number): string {
  return `${n.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}%`
}
