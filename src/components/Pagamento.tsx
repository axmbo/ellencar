import { useMemo, useState } from 'react'
import { db, type Conta } from '../db'
import { hojeISO } from '../datas'
import { formatarReais, lerReais, paraCampo } from '../dinheiro'
import { calcularJuros } from '../juros'

export default function Pagamento({ conta, onFechar }: { conta: Conta; onFechar: () => void }) {
  const [data, setData] = useState(hojeISO())
  const calc = useMemo(() => calcularJuros(conta, data), [conta, data])
  const [valorTexto, setValorTexto] = useState(paraCampo(calc.total))
  const [editouValor, setEditouValor] = useState(false)

  function mudarData(d: string) {
    setData(d)
    if (!editouValor && d) setValorTexto(paraCampo(calcularJuros(conta, d).total))
  }

  const valor = lerReais(valorTexto)
  const verbo = conta.tipo === 'pagar' ? 'pagamento' : 'recebimento'

  async function confirmar() {
    if (valor === null || !data) return
    await db.contas.update(conta.id!, { pagoEm: data, valorPago: valor })
    onFechar()
  }

  return (
    <div className="folha-fundo" onClick={onFechar}>
      <div className="folha" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <h2>Registrar {verbo}</h2>
        <p className="folha-sub">{conta.descricao}</p>

        <label className="campo">
          <span>Data do {verbo}</span>
          <input type="date" value={data} onChange={(e) => mudarData(e.target.value)} />
        </label>

        <dl className="calculo">
          <dt>Valor original</dt>
          <dd>{formatarReais(conta.valor)}</dd>
          {calc.diasAtraso > 0 && (
            <>
              <dt>Atraso</dt>
              <dd>
                {calc.diasAtraso} dia{calc.diasAtraso > 1 ? 's' : ''}
              </dd>
            </>
          )}
          {calc.multa > 0 && (
            <>
              <dt>Multa</dt>
              <dd>{formatarReais(calc.multa)}</dd>
            </>
          )}
          {calc.juros > 0 && (
            <>
              <dt>Juros</dt>
              <dd>{formatarReais(calc.juros)}</dd>
            </>
          )}
          <dt className="total">Total calculado</dt>
          <dd className="total">{formatarReais(calc.total)}</dd>
        </dl>

        <label className="campo">
          <span>Valor {conta.tipo === 'pagar' ? 'pago' : 'recebido'} (pode ajustar)</span>
          <input
            inputMode="decimal"
            value={valorTexto}
            onChange={(e) => {
              setValorTexto(e.target.value)
              setEditouValor(true)
            }}
          />
          {valor === null && <small className="erro">Valor inválido</small>}
        </label>

        <div className="acoes">
          <button className="botao" onClick={onFechar}>
            Cancelar
          </button>
          <button className="botao primario" onClick={confirmar} disabled={valor === null || !data}>
            Confirmar
          </button>
        </div>
      </div>
    </div>
  )
}
