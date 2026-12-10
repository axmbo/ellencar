import { useRef, useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Conta } from '../db'
import { exportarBackup, lerBackup, restaurarBackup } from '../backup'

export default function Ajustes({ onVerMensagem }: { onVerMensagem: () => void }) {
  const total = useLiveQuery(() => db.contas.count(), [])
  const entrada = useRef<HTMLInputElement>(null)
  const [aRestaurar, setARestaurar] = useState<Conta[] | null>(null)
  const [mensagem, setMensagem] = useState('')

  async function escolherArquivo(arquivo?: File) {
    setMensagem('')
    if (!arquivo) return
    try {
      setARestaurar(await lerBackup(arquivo))
    } catch (e) {
      setMensagem((e as Error).message || 'Não consegui ler o arquivo.')
    }
    if (entrada.current) entrada.current.value = ''
  }

  async function confirmarRestauracao() {
    if (!aRestaurar) return
    await restaurarBackup(aRestaurar)
    setMensagem(`Backup restaurado: ${aRestaurar.length} contas.`)
    setARestaurar(null)
  }

  return (
    <>
      <header className="topo">
        <h1>Ajustes</h1>
      </header>

      <section className="painel">
        <h2>Backup</h2>
        <p>
          Os dados ficam guardados só neste aparelho ({total ?? 0} contas). Faça um backup de vez em quando e guarde o
          arquivo em lugar seguro (Arquivos, Drive, e-mail). Ele também serve para passar os dados para outro celular.
        </p>
        <button className="botao primario largo" onClick={() => exportarBackup()}>
          Fazer backup agora
        </button>
        <button className="botao largo" onClick={() => entrada.current?.click()}>
          Restaurar um backup
        </button>
        <input
          ref={entrada}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => escolherArquivo(e.target.files?.[0])}
        />

        {aRestaurar && (
          <div className="confirmar-exclusao">
            <p>
              O backup tem {aRestaurar.length} contas. Restaurar <strong>substitui</strong> as {total} contas atuais.
              Continuar?
            </p>
            <button className="botao perigo largo" onClick={confirmarRestauracao}>
              Substituir e restaurar
            </button>
            <button className="botao largo" onClick={() => setARestaurar(null)}>
              Cancelar
            </button>
          </div>
        )}
        {mensagem && <p className="dica">{mensagem}</p>}
      </section>

      <section className="painel">
        <h2>Instalar no celular</h2>
        <p>
          <strong>iPhone (Safari):</strong> toque em Compartilhar ⬆️ e depois em "Adicionar à Tela de Início".
        </p>
        <p>
          <strong>Android (Chrome):</strong> toque no menu ⋮ e depois em "Instalar app" ou "Adicionar à tela inicial".
        </p>
      </section>

      <section className="painel">
        <h2>Sobre</h2>
        <p>Ellencar — Ellen Contas A Receber (e a pagar também). Versão 1.0.</p>
        <button className="botao largo" onClick={onVerMensagem}>
          Ver a mensagem de aniversário 🎁
        </button>
      </section>
    </>
  )
}
