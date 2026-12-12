// Preparo dos testes de componentes (projeto 'componentes' do vitest.config.ts).
import 'fake-indexeddb/auto'
import { afterEach, beforeEach } from 'vitest'
import { cleanup } from '@testing-library/react'
import { db } from '../db'

// Cada teste começa com o banco vazio.
beforeEach(async () => {
  await db.contas.clear()
})

// Sem globals do Vitest, a Testing Library não desmonta sozinha entre os testes.
afterEach(() => {
  cleanup()
})
