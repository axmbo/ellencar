import { MENSAGEM_ANIVERSARIO } from '../mensagem'

const CHAVE = 'ellencar:boas-vindas-vista'

export function jaViuBoasVindas(): boolean {
  try {
    return localStorage.getItem(CHAVE) === '1'
  } catch {
    return false
  }
}

export default function BoasVindas({ onFechar }: { onFechar: () => void }) {
  function fechar() {
    try {
      localStorage.setItem(CHAVE, '1')
    } catch {
      /* sem armazenamento: mostra de novo na próxima vez */
    }
    onFechar()
  }

  return (
    <div className="boas-vindas" role="dialog" aria-modal="true">
      <div className="cartao-presente">
        <div className="confete" aria-hidden="true">
          🎂
        </div>
        <h1>{MENSAGEM_ANIVERSARIO.titulo}</h1>
        {MENSAGEM_ANIVERSARIO.texto.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className="assinatura">{MENSAGEM_ANIVERSARIO.assinatura}</p>
        <button className="botao primario largo" onClick={fechar}>
          Começar
        </button>
      </div>
    </div>
  )
}
