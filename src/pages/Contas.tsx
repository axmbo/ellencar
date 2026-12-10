import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Conta, type Tipo } from '../db'
import { mesAtual } from '../datas'
import MesNav from '../components/MesNav'
import ContaItem from '../components/ContaItem'
import Pagamento from '../components/Pagamento'

type Filtro = 'todas' | Tipo
type FiltroSituacao = 'todas' | 'pendentes' | 'pagas'

export default function Contas() {
  const [mes, setMes] = useState(mesAtual())
  const [filtro, setFiltro] = useState<Filtro>('todas')
  const [sit, setSit] = useState<FiltroSituacao>('todas')
  const [pagando, setPagando] = useState<Conta | null>(null)

  const contas = useLiveQuery(
    () => db.contas.where('vencimento').between(`${mes}-01`, `${mes}-31`, true, true).sortBy('vencimento'),
    [mes],
  )

  const visiveis = (contas ?? [])
    .filter((c) => filtro === 'todas' || c.tipo === filtro)
    .filter((c) => sit === 'todas' || (sit === 'pagas' ? !!c.pagoEm : !c.pagoEm))

  return (
    <>
      <header className="topo">
        <h1>Contas</h1>
      </header>

      <MesNav mes={mes} onMudar={setMes} />

      <div className="segmentado">
        {(['todas', 'pagar', 'receber'] as Filtro[]).map((f) => (
          <button key={f} className={filtro === f ? 'ativo' : ''} onClick={() => setFiltro(f)}>
            {f === 'todas' ? 'Todas' : f === 'pagar' ? 'A pagar' : 'A receber'}
          </button>
        ))}
      </div>
      <div className="segmentado pequeno">
        {(['todas', 'pendentes', 'pagas'] as FiltroSituacao[]).map((f) => (
          <button key={f} className={sit === f ? 'ativo' : ''} onClick={() => setSit(f)}>
            {f === 'todas' ? 'Todas' : f === 'pendentes' ? 'Pendentes' : 'Quitadas'}
          </button>
        ))}
      </div>

      {contas && visiveis.length === 0 ? (
        <p className="vazio">Nenhuma conta neste mês.</p>
      ) : (
        <ul className="lista">
          {visiveis.map((c) => (
            <ContaItem key={c.id} conta={c} onPagar={setPagando} />
          ))}
        </ul>
      )}

      <Link className="fab" to="/nova" aria-label="Nova conta">
        +
      </Link>
      {pagando && <Pagamento conta={pagando} onFechar={() => setPagando(null)} />}
    </>
  )
}
