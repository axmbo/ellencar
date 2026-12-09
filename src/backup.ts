import { db, type Conta } from './db'
import { hojeISO } from './datas'

interface ArquivoBackup {
  app: 'ellencar'
  versao: 1
  geradoEm: string
  contas: Conta[]
}

export async function exportarBackup(): Promise<void> {
  const contas = await db.contas.toArray()
  const dados: ArquivoBackup = { app: 'ellencar', versao: 1, geradoEm: new Date().toISOString(), contas }
  const nome = `ellencar-backup-${hojeISO()}.json`
  const blob = new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' })
  const arquivo = new File([blob], nome, { type: 'application/json' })

  // No celular, abre a folha de compartilhamento (salvar em Arquivos, WhatsApp, e-mail...)
  if (navigator.canShare?.({ files: [arquivo] })) {
    try {
      await navigator.share({ files: [arquivo], title: 'Backup do Ellencar' })
      return
    } catch (e) {
      if ((e as Error).name === 'AbortError') return
    }
  }
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nome
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function lerBackup(arquivo: File): Promise<Conta[]> {
  const dados = JSON.parse(await arquivo.text()) as Partial<ArquivoBackup>
  if (dados.app !== 'ellencar' || !Array.isArray(dados.contas)) {
    throw new Error('Este arquivo não é um backup do Ellencar.')
  }
  return dados.contas
}

export async function restaurarBackup(contas: Conta[]): Promise<void> {
  await db.transaction('rw', db.contas, async () => {
    await db.contas.clear()
    await db.contas.bulkAdd(contas)
  })
}
