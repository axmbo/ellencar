import { useNavigate } from 'react-router-dom'
import type { Conta } from '../db'
import { dataCurta, diasEntre, hojeISO } from '../datas'
import { formatarReais } from '../dinheiro'
import { situacao, valorAtual } from '../juros'

const ROTULO = {
  paga: '',
  atrasada: 'atrasada',
  hoje: 'vence hoje',
  breve: '',
  'em-dia': '',
} as const

export default function ContaItem({ conta, onPagar }: { conta: Conta; onPagar: (c: Conta) => void }) {
  const navigate = useNavigate()
  const sit = situacao(conta)
  const valor = valorAtual(conta)
  const comJuros = !conta.pagoEm && valor !== conta.valor
  const dias = diasEntre(hojeISO(), conta.vencimento)
  const rotulo =
    sit === 'paga'
      ? conta.tipo === 'pagar'
        ? `paga em ${dataCurta(conta.pagoEm!)}`
        : `recebida em ${dataCurta(conta.pagoEm!)}`
      : sit === 'breve'
        ? `vence em ${dias} dia${dias > 1 ? 's' : ''}`
        : sit === 'atrasada'
          ? `${-dias} dia${dias < -1 ? 's' : ''} de atraso`
          : ROTULO[sit]

  return (
    <li className={`conta-item ${conta.tipo} ${sit}`}>
      <button className="conta-corpo" onClick={() => navigate(`/conta/${conta.id}`)}>
        <span className="conta-data">{dataCurta(conta.vencimento)}</span>
        <span className="conta-info">
          <span className="conta-desc">
            {conta.descricao}
            {conta.totalParcelas ? ` (${conta.parcela}/${conta.totalParcelas})` : ''}
          </span>
          <span className="conta-sub">
            {[conta.pessoa, conta.categoria].filter(Boolean).join(' · ')}
            {rotulo && <span className={`etiqueta ${sit}`}>{rotulo}</span>}
          </span>
        </span>
        <span className="conta-valor">
          {conta.tipo === 'pagar' ? '−' : '+'} {formatarReais(valor)}
          {comJuros && <small>orig. {formatarReais(conta.valor)}</small>}
        </span>
      </button>
      {!conta.pagoEm && (
        <button className="botao-pagar" onClick={() => onPagar(conta)}>
          {conta.tipo === 'pagar' ? 'Pagar' : 'Receber'}
        </button>
      )}
    </li>
  )
}
