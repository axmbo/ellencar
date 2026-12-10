// Datas sempre como texto 'AAAA-MM-DD' no fuso local, para evitar erros de fuso horário.

export function hojeISO(): string {
  return paraISO(new Date())
}

export function paraISO(d: Date): string {
  const a = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const dia = String(d.getDate()).padStart(2, '0')
  return `${a}-${m}-${dia}`
}

export function deISO(iso: string): Date {
  const [a, m, d] = iso.split('-').map(Number)
  return new Date(a, m - 1, d)
}

/** Dias entre duas datas (b - a). */
export function diasEntre(a: string, b: string): number {
  const ms = deISO(b).getTime() - deISO(a).getTime()
  return Math.round(ms / 86_400_000)
}

/** Soma meses mantendo o dia; se o mês não tiver o dia (ex.: 31), usa o último dia do mês. */
export function somarMeses(iso: string, n: number): string {
  const [a, m, d] = iso.split('-').map(Number)
  const alvo = new Date(a, m - 1 + n, 1)
  const ultimo = new Date(alvo.getFullYear(), alvo.getMonth() + 1, 0).getDate()
  alvo.setDate(Math.min(d, ultimo))
  return paraISO(alvo)
}

/** 'AAAA-MM' do mês de uma data. */
export function mesDe(iso: string): string {
  return iso.slice(0, 7)
}

export function mesAtual(): string {
  return mesDe(hojeISO())
}

export function navegarMes(mes: string, delta: number): string {
  return mesDe(somarMeses(`${mes}-01`, delta))
}

const MESES = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
]

export function nomeMes(mes: string): string {
  const [a, m] = mes.split('-').map(Number)
  const nome = MESES[m - 1]
  return `${nome[0].toUpperCase()}${nome.slice(1)} de ${a}`
}

export function dataCurta(iso: string): string {
  const [, m, d] = iso.split('-')
  return `${d}/${m}`
}

export function dataLonga(iso: string): string {
  const [a, m, d] = iso.split('-')
  return `${d}/${m}/${a}`
}
