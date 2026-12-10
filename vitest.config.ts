import { defineConfig } from 'vitest/config'

// Fuso fixo: as datas do app são locais ('AAAA-MM-DD'), então os testes não podem depender da máquina.
// São Paulo teve horário de verão até 2019, o que permite testar dias em que a meia-noite não existiu.
// Definido aqui, antes de o Vitest criar os processos dos testes, que herdam a variável.
process.env.TZ = 'America/Sao_Paulo'

export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
  },
})
