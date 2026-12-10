import { mesAtual, navegarMes, nomeMes } from '../datas'

export default function MesNav({ mes, onMudar }: { mes: string; onMudar: (m: string) => void }) {
  return (
    <div className="mes-nav">
      <button aria-label="Mês anterior" onClick={() => onMudar(navegarMes(mes, -1))}>
        ‹
      </button>
      <button className="mes-nome" onClick={() => onMudar(mesAtual())} title="Voltar ao mês atual">
        {nomeMes(mes)}
      </button>
      <button aria-label="Próximo mês" onClick={() => onMudar(navegarMes(mes, 1))}>
        ›
      </button>
    </div>
  )
}
