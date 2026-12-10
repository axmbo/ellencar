import { describe, expect, it } from 'vitest'
import { destinoHttps } from './https'

describe('destinoHttps', () => {
  it('site publicado em http vai para a mesma URL em https, preservando caminho e rota', () => {
    expect(destinoHttps('http://www.axmbo.dev/ellencar/#/contas')).toBe('https://www.axmbo.dev/ellencar/#/contas')
  })

  it.each(['http://localhost:5173/ellencar/', 'http://192.168.0.10:5173/ellencar/'])(
    'fora do domínio publicado (dev, rede local) continua em http: %s',
    (url) => {
      expect(destinoHttps(url)).toBeNull()
    },
  )

  it('site publicado já em https não redireciona', () => {
    expect(destinoHttps('https://www.axmbo.dev/ellencar/')).toBeNull()
  })
})
