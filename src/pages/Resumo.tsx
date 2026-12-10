import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Conta } from '../db'
import { diasEntre, hojeISO, mesAtual } from '../datas'
import { formatarReais } from '../dinheiro'
import { valorAtual } from '../juros'
import MesNav from '../components/MesNav'
import ContaItem from '../components/ContaItem'
import Pagamento from '../components/Pagamento'

function soma(contas: Conta[]) {
  return contas.reduce((t, c) => t + valorAtual(c), 0)
}

export default function Resumo() {
  const [mes, setMes] = useState(mesAtual())
  const [pagando, setPagando] = useState<Conta | null>(null)
  const todas = useLiveQuery(() => db.contas.toArray(), [])

  if (!todas) return null

  const hoje = hojeISO()
  const doMes = todas.filter((c) => c.vencimento.startsWith(mes))
  const receber = doMes.filter((c) => c.tipo === 'receber')
  const pagar = doMes.filter((c) => c.tipo === 'pagar')

  const recebido = soma(receber.filter((c) => c.pagoEm))
  const aReceber = soma(receber.filter((c) => !c.pagoEm))
  const pago = soma(pagar.filter((c) => c.pagoEm))
  const aPagar = soma(pagar.filter((c) => !c.pagoEm))
  const saldo = recebido + aReceber - pago - aPagar

  const pendentes = todas.filter((c) => !c.pagoEm).sort((a, b) => a.vencimento.localeCompare(b.vencimento))
  const atrasadas = pendentes.filter((c) => c.vencimento < hoje)
  const proximas = pendentes.filter((c) => {
    const d = diasEntre(hoje, c.vencimento)
    return d >= 0 && d <= 7
  })

  return (
    <>
      <header className="topo">
        <h1>Ellencar</h1>
      </header>

      <MesNav mes={mes} onMudar={setMes} />

      <section className="cartoes">
        <div className="cartao receber">
          <span>A receber</span>
          <strong>{formatarReais(aReceber)}</strong>
          <small>recebido: {formatarReais(recebido)}</small>
        </div>
        <div className="cartao pagar">
          <span>A pagar</span>
          <strong>{formatarReais(aPagar)}</strong>
          <small>pago: {formatarReais(pago)}</small>
        </div>
        <div className={`cartao saldo ${saldo < 0 ? 'negativo' : ''}`}>
          <span>Saldo previsto do mês</span>
          <strong>{formatarReais(saldo)}</strong>
          <small>tudo que entra − tudo que sai no mês</small>
        </div>
      </section>

      {todas.length === 0 && (
        <div className="vazio">
          <p>Nenhuma conta ainda.</p>
          <Link className="botao primario" to="/nova">
            Cadastrar a primeira conta
          </Link>
        </div>
      )}

      {atrasadas.length > 0 && (
        <section>
          <h2 className="secao alerta">Atrasadas ({atrasadas.length})</h2>
          <ul className="lista">
            {atrasadas.map((c) => (
              <ContaItem key={c.id} conta={c} onPagar={setPagando} />
            ))}
          </ul>
        </section>
      )}

      {proximas.length > 0 && (
        <section>
          <h2 className="secao">Próximos 7 dias</h2>
          <ul className="lista">
            {proximas.map((c) => (
              <ContaItem key={c.id} conta={c} onPagar={setPagando} />
            ))}
          </ul>
        </section>
      )}

      <Link className="fab" to="/nova" aria-label="Nova conta">
        +
      </Link>
      {pagando && <Pagamento conta={pagando} onFechar={() => setPagando(null)} />}
    </>
  )
}
