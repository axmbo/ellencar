import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useLiveQuery } from 'dexie-react-hooks'
import { CATEGORIAS_PADRAO, db, type Conta, type ModoJuros, type Tipo } from '../db'
import { dataLonga, hojeISO, somarMeses } from '../datas'
import { formatarPercentual, formatarReais, lerPercentual, lerReais, paraCampo } from '../dinheiro'
import { calcularJuros } from '../juros'

type Repetir = 'nao' | 'mensal' | 'parcelas'

/** Série compartilhada pelas contas geradas juntas (recorrência ou parcelamento). */
function novaSerie(): string {
  return crypto.randomUUID?.() ?? String(Date.now())
}

export default function ContaForm() {
  const { id } = useParams()
  const editando = id !== undefined
  const conta = useLiveQuery(() => (editando ? db.contas.get(Number(id)) : undefined), [id])

  if (editando && conta === undefined) return null
  // A key recria o formulário ao trocar de conta; atualizações da mesma conta no banco
  // (ex.: desfazer pagamento) não apagam o que já foi digitado.
  return <Formulario key={id ?? 'nova'} conta={conta} />
}

function Formulario({ conta }: { conta?: Conta }) {
  const navigate = useNavigate()
  const editando = conta !== undefined
  const categoriasUsadas = useLiveQuery(async () => {
    const todas = await db.contas.toArray()
    return [...new Set([...CATEGORIAS_PADRAO, ...todas.map((c) => c.categoria).filter(Boolean)])]
  }, [])

  const [tipo, setTipo] = useState<Tipo>(conta?.tipo ?? 'pagar')
  const [descricao, setDescricao] = useState(conta?.descricao ?? '')
  const [valorTexto, setValorTexto] = useState(conta ? paraCampo(conta.valor) : '')
  const [vencimento, setVencimento] = useState(conta?.vencimento ?? hojeISO)
  const [pessoa, setPessoa] = useState(conta?.pessoa ?? '')
  const [categoria, setCategoria] = useState(conta?.categoria ?? '')
  const [modoJuros, setModoJuros] = useState<ModoJuros>(conta?.juros.modo ?? 'nenhum')
  const [multaTexto, setMultaTexto] = useState(conta ? String(conta.juros.multaPct).replace('.', ',') : '2')
  const [jurosTexto, setJurosTexto] = useState(conta ? String(conta.juros.jurosMesPct).replace('.', ',') : '1')
  const [obs, setObs] = useState(conta?.obs ?? '')
  const [repetir, setRepetir] = useState<Repetir>('nao')
  const [vezesTexto, setVezesTexto] = useState('12')
  const [tentouSalvar, setTentouSalvar] = useState(false)
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false)

  const valor = lerReais(valorTexto)
  const multaPct = lerPercentual(multaTexto)
  const jurosMesPct = lerPercentual(jurosTexto)
  const vezes = Math.floor(Number(vezesTexto))
  const vezesOk = repetir === 'nao' || (vezes >= 2 && vezes <= 120)
  const valido =
    descricao.trim() !== '' &&
    valor !== null &&
    valor > 0 &&
    !!vencimento &&
    multaPct !== null &&
    jurosMesPct !== null &&
    vezesOk

  async function salvar() {
    setTentouSalvar(true)
    if (!valido) return
    const base: Omit<Conta, 'id' | 'vencimento' | 'criadoEm'> = {
      tipo,
      descricao: descricao.trim(),
      pessoa: pessoa.trim(),
      categoria: categoria.trim(),
      valor: valor!,
      juros: { modo: modoJuros, multaPct: multaPct!, jurosMesPct: jurosMesPct! },
      obs: obs.trim(),
    }
    if (conta) {
      await db.contas.update(conta.id!, { ...base, vencimento })
    } else if (repetir === 'nao') {
      await db.contas.add({ ...base, vencimento, criadoEm: new Date().toISOString() })
    } else {
      const serie = novaSerie()
      const novas: Conta[] = Array.from({ length: vezes }, (_, i) => ({
        ...base,
        vencimento: somarMeses(vencimento, i),
        serie,
        ...(repetir === 'parcelas' ? { parcela: i + 1, totalParcelas: vezes } : {}),
        criadoEm: new Date().toISOString(),
      }))
      await db.contas.bulkAdd(novas)
    }
    navigate(-1)
  }

  async function excluir(escopo: 'esta' | 'proximas') {
    if (!conta) return
    if (escopo === 'proximas' && conta.serie) {
      await db.contas
        .where('serie')
        .equals(conta.serie)
        .and((c) => c.vencimento >= conta.vencimento)
        .delete()
    } else {
      await db.contas.delete(conta.id!)
    }
    navigate(-1)
  }

  async function desfazerPagamento() {
    if (!conta) return
    await db.contas
      .where('id')
      .equals(conta.id!)
      .modify((c) => {
        delete c.pagoEm
        delete c.valorPago
      })
  }

  const simulacao =
    modoJuros !== 'nenhum' && valor && multaPct !== null && jurosMesPct !== null
      ? calcularJuros(
          { valor, vencimento: '2000-01-01', juros: { modo: modoJuros, multaPct, jurosMesPct } },
          '2000-01-31',
        )
      : null

  return (
    <>
      <header className="topo com-voltar">
        <button className="voltar" onClick={() => navigate(-1)} aria-label="Voltar">
          ‹
        </button>
        <h1>{editando ? 'Editar conta' : 'Nova conta'}</h1>
      </header>

      <div className="formulario">
        <div className="segmentado">
          <button className={tipo === 'pagar' ? 'ativo pagar' : ''} onClick={() => setTipo('pagar')}>
            A pagar
          </button>
          <button className={tipo === 'receber' ? 'ativo receber' : ''} onClick={() => setTipo('receber')}>
            A receber
          </button>
        </div>

        {conta?.pagoEm && (
          <div className="aviso-pago">
            {tipo === 'pagar' ? 'Paga' : 'Recebida'} em {dataLonga(conta.pagoEm)}:{' '}
            {formatarReais(conta.valorPago ?? conta.valor)}
            <button className="link" onClick={desfazerPagamento}>
              Desfazer
            </button>
          </div>
        )}

        <label className="campo">
          <span>Descrição *</span>
          <input
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
            placeholder={tipo === 'pagar' ? 'Ex.: Aluguel' : 'Ex.: Serviço para Fulano'}
          />
          {tentouSalvar && !descricao.trim() && <small className="erro">Informe uma descrição</small>}
        </label>

        <div className="linha">
          <label className="campo">
            <span>Valor (R$) *{repetir === 'parcelas' ? ' por parcela' : ''}</span>
            <input
              inputMode="decimal"
              value={valorTexto}
              onChange={(e) => setValorTexto(e.target.value)}
              placeholder="0,00"
            />
            {tentouSalvar && !(valor && valor > 0) && <small className="erro">Valor inválido</small>}
          </label>
          <label className="campo">
            <span>{repetir === 'nao' ? 'Vencimento *' : '1º vencimento *'}</span>
            <input type="date" value={vencimento} onChange={(e) => setVencimento(e.target.value)} />
          </label>
        </div>

        <label className="campo">
          <span>{tipo === 'pagar' ? 'Pagar para' : 'Receber de'}</span>
          <input value={pessoa} onChange={(e) => setPessoa(e.target.value)} placeholder="Opcional" />
        </label>

        <label className="campo">
          <span>Categoria</span>
          <input
            list="categorias"
            value={categoria}
            onChange={(e) => setCategoria(e.target.value)}
            placeholder="Escolha ou digite"
          />
          <datalist id="categorias">
            {categoriasUsadas?.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </label>

        <fieldset className="grupo">
          <legend>Juros por atraso</legend>
          <div className="segmentado pequeno">
            {(['nenhum', 'simples', 'composto'] as ModoJuros[]).map((m) => (
              <button key={m} className={modoJuros === m ? 'ativo' : ''} onClick={() => setModoJuros(m)}>
                {m === 'nenhum' ? 'Sem juros' : m === 'simples' ? 'Simples (boleto)' : 'Compostos'}
              </button>
            ))}
          </div>
          {modoJuros !== 'nenhum' && (
            <>
              <div className="linha">
                <label className="campo">
                  <span>Multa (%)</span>
                  <input inputMode="decimal" value={multaTexto} onChange={(e) => setMultaTexto(e.target.value)} />
                </label>
                <label className="campo">
                  <span>Juros ao mês (%)</span>
                  <input inputMode="decimal" value={jurosTexto} onChange={(e) => setJurosTexto(e.target.value)} />
                </label>
              </div>
              <small className="dica">
                {modoJuros === 'simples'
                  ? 'Como nos boletos: multa única + juros proporcionais aos dias de atraso.'
                  : 'Juros sobre juros, como em empréstimos e cartão.'}
                {simulacao && multaPct !== null && jurosMesPct !== null && (
                  <>
                    {' '}
                    Com 30 dias de atraso: {formatarReais(simulacao.total)} (multa {formatarPercentual(multaPct)} +
                    juros {formatarPercentual(jurosMesPct)}).
                  </>
                )}
              </small>
            </>
          )}
        </fieldset>

        {!editando && (
          <fieldset className="grupo">
            <legend>Repetir</legend>
            <div className="segmentado pequeno">
              {(['nao', 'mensal', 'parcelas'] as Repetir[]).map((r) => (
                <button
                  key={r}
                  className={repetir === r ? 'ativo' : ''}
                  onClick={() => {
                    setRepetir(r)
                    if (r === 'mensal') setVezesTexto('12')
                    if (r === 'parcelas') setVezesTexto('2')
                  }}
                >
                  {r === 'nao' ? 'Não' : r === 'mensal' ? 'Todo mês' : 'Parcelado'}
                </button>
              ))}
            </div>
            {repetir !== 'nao' && (
              <label className="campo">
                <span>{repetir === 'mensal' ? 'Por quantos meses' : 'Número de parcelas'}</span>
                <input inputMode="numeric" value={vezesTexto} onChange={(e) => setVezesTexto(e.target.value)} />
                {!vezesOk && <small className="erro">Entre 2 e 120</small>}
              </label>
            )}
          </fieldset>
        )}

        <label className="campo">
          <span>Observações</span>
          <textarea rows={2} value={obs} onChange={(e) => setObs(e.target.value)} placeholder="Opcional" />
        </label>

        <button className="botao primario largo" onClick={salvar}>
          Salvar
        </button>

        {editando && !confirmandoExclusao && (
          <button className="botao perigo largo" onClick={() => setConfirmandoExclusao(true)}>
            Excluir conta
          </button>
        )}
        {editando && confirmandoExclusao && (
          <div className="confirmar-exclusao">
            <p>Excluir esta conta?</p>
            <button className="botao perigo largo" onClick={() => excluir('esta')}>
              Excluir só esta
            </button>
            {conta?.serie && (
              <button className="botao perigo largo" onClick={() => excluir('proximas')}>
                Excluir esta e as próximas
              </button>
            )}
            <button className="botao largo" onClick={() => setConfirmandoExclusao(false)}>
              Cancelar
            </button>
          </div>
        )}
      </div>
    </>
  )
}
