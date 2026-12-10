// O Pages não força HTTPS neste site; http e https são origens diferentes (IndexedDB separado).

/** URL para onde redirecionar, ou null se a página já está onde deve. */
export function destinoHttps(url: string): string | null {
  return url.replace(/^http:/, 'https:')
}
