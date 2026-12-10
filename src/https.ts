// O Pages não força HTTPS neste site; http e https são origens diferentes (IndexedDB separado).

export const HOST_PUBLICADO = 'www.axmbo.dev'

/** URL para onde redirecionar, ou null se a página já está onde deve. */
export function destinoHttps(url: string): string | null {
  const u = new URL(url)
  if (u.hostname !== HOST_PUBLICADO || u.protocol !== 'http:') return null
  return url.replace(/^http:/, 'https:')
}
