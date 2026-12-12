import { describe, expect, test } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { db, type Conta } from '../db'
import ContaForm from './ContaForm'

const CONTA_PAGA: Conta = {
  tipo: 'pagar',
  descricao: 'Aluguel',
  pessoa: '',
  categoria: 'Moradia',
  valor: 150000,
  vencimento: '2026-12-05',
  juros: { modo: 'nenhum', multaPct: 2, jurosMesPct: 1 },
  pagoEm: '2026-12-05',
  valorPago: 150000,
  obs: '',
  criadoEm: '2026-11-01T12:00:00.000Z',
}

function abrirEdicao(id: number) {
  render(
    <MemoryRouter initialEntries={[`/conta/${id}`]}>
      <Routes>
        <Route path="/conta/:id" element={<ContaForm />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ContaForm, editando conta paga', () => {
  test('desfazer o pagamento não apaga o que foi digitado', async () => {
    const id = await db.contas.add(CONTA_PAGA)
    const usuaria = userEvent.setup()
    abrirEdicao(id!)

    const descricao = await screen.findByRole('textbox', { name: /descrição/i })
    await usuaria.clear(descricao)
    await usuaria.type(descricao, 'Aluguel de dezembro')
    await usuaria.click(screen.getByRole('button', { name: 'Desfazer' }))

    // O aviso some quando o banco atualiza a conta e o formulário renderiza de novo.
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Desfazer' })).toBeNull())
    expect(screen.getByRole('textbox', { name: /descrição/i })).toHaveProperty('value', 'Aluguel de dezembro')
  })
})
