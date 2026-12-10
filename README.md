# Ellencar

**Ellen Contas A Receber** (e a pagar também). App de contas para celular (PWA), feito de presente de aniversário.

## Rodar no computador

```bash
npm install
npm run dev
```

Abra o endereço que aparecer (ex.: `http://localhost:5173/ellencar/`). Como o `dev` usa `--host`, dá para abrir também no celular, na mesma rede Wi-Fi, pelo endereço "Network".

## Desenvolvimento

| Comando             | O que faz                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `npm run lint`      | ESLint (flat config: `@eslint/js`, `typescript-eslint`, `react-hooks`) e checagem do Prettier |
| `npm run format`    | Formata o código com o Prettier (sem ponto e vírgula, aspas simples, 120 colunas)             |
| `npm run typecheck` | Checa os tipos com `tsc -b` (app e arquivos de configuração)                                  |
| `npm test`          | Roda os testes uma vez com o Vitest (`npm run test:watch` fica observando)                    |

O ESLint não opina sobre formatação (usa `eslint-config-prettier`); quem formata é o Prettier, com a configuração em `.prettierrc.json`.

O workflow `.github/workflows/ci.yml` roda lint, typecheck e testes no GitHub Actions a cada push. Na `main`, ele roda como primeira etapa do deploy: se falhar, nada é publicado.

Os testes ficam ao lado do código (`src/*.test.ts`) e rodam sempre no fuso `America/Sao_Paulo` (definido em `vitest.config.ts`), para o resultado não depender do fuso da máquina. O fuso tem horário de verão no histórico (até 2019), o que permite testar as funções de data nos dias em que a meia-noite não existiu.

## Personalizar

- **Mensagem de aniversário:** `src/mensagem.ts`
- **Cor do tema:** `--cor` e `--cor-escura` no topo de `src/estilo.css` (lembre de trocar também `theme_color` no `vite.config.ts` e no `index.html`)
- **Ícone:** `public/icon.svg` (e os PNGs gerados a partir dele)

## Publicar (GitHub Pages)

1. O repositório precisa se chamar `ellencar` (ou troque `BASE` em `vite.config.ts`).
2. No GitHub: **Settings → Pages → Source: GitHub Actions**.
3. Cada `git push` na branch `main` roda lint, typecheck e testes e, se passarem, publica em `https://SEU_USUARIO.github.io/ellencar/`.
4. Se o site abrir em `http://`, o app redireciona para `https://` (`src/https.ts`; troque `HOST_PUBLICADO` se usar outro domínio). Os dados ficam no navegador por origem, e `http` e `https` são origens diferentes.

## Funcionalidades

- Contas a pagar e a receber, com categoria, pessoa e observações
- Status: em dia, vence em breve, vence hoje, atrasada, quitada
- Juros por atraso: simples (multa + mora pro rata, como boleto) ou compostos
- Registro de pagamento com cálculo automático e valor ajustável
- Contas mensais (repetidas) e parceladas
- Resumo do mês com saldo previsto, atrasadas e próximos 7 dias
- Backup e restauração em JSON (dados ficam só no aparelho)

## Stack

React + Vite + TypeScript, vite-plugin-pwa, Dexie (IndexedDB), React Router (HashRouter).
