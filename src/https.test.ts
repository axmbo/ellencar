import { describe, expect, it } from 'vitest'
import { destinoHttps } from './https'

describe('destinoHttps', () => {
  it('site publicado em http vai para a mesma URL em https, preservando caminho e rota', () => {
    expect(destinoHttps('http://www.axmbo.dev/ellencar/#/contas')).toBe('https://www.axmbo.dev/ellencar/#/contas')
  })
})
