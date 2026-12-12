# Ellencar — contexto para o Claude Code

App de presente de aniversário para a Ellen (aniversário em 12/12/2026), desenvolvido pelo Alexandre.
**Ellencar = Ellen Contas A Receber** — mas o app cobre contas a pagar e a receber.

## Idioma e estilo

- Responda e documente em **português do Brasil**. Termos técnicos (commit, build, lint, endpoint…) ficam em inglês.
- Código: identificadores de domínio em português (`conta`, `vencimento`, `calcularJuros`), como já está.
- Respostas curtas: conclusão primeiro. Perguntas ao Alexandre numeradas (1, 2, 3…), opções como (a), (b), (c).

## O que é

PWA instalável (iPhone e Android), offline, **sem backend**: todos os dados ficam no IndexedDB do aparelho.
Backup manual em JSON (exportar/importar em Ajustes) — é também a forma de passar dados entre aparelhos.

## Stack

- React 19 + Vite 8 + TypeScript 5.9 (strict)
- `vite-plugin-pwa` (manifest + service worker, `registerType: 'autoUpdate'`)
- Dexie 4 + `dexie-react-hooks` (`useLiveQuery`) — banco `ellencar`, tabela `contas`
- React Router com **`HashRouter`** (evita 404 em hospedagem estática)
- CSS puro em `src/estilo.css`, tema por variáveis (`--cor: #7c3aed`, roxo — decidido)

## Estrutura

```
src/
  main.tsx            redireciona para https, registra o service worker e pede storage persistente
  App.tsx             rotas + abas inferiores + boas-vindas
  db.ts               tipos (Conta, Juros) e schema Dexie
  juros.ts            calcularJuros, situacao, valorAtual  ← regra de negócio principal
  datas.ts            datas como texto 'AAAA-MM-DD' no fuso local (nunca usar Date ISO/UTC)
  dinheiro.ts         valores em CENTAVOS (inteiros); parse/format pt-BR
  backup.ts           exportar (Web Share API ou download) / restaurar
  https.ts            destinoHttps: para onde redirecionar quando o site publicado abre em http
  mensagem.ts         texto da mensagem de aniversário (aprovado, não mudar sem pedir)
  components/         ContaItem, Pagamento (bottom sheet), MesNav, BoasVindas, Icones
  pages/              Resumo, Contas, ContaForm, Ajustes
  teste/componentes.ts  preparo dos testes de componentes (IndexedDB falso zerado a cada teste)
```

## Regras de negócio

- **Valores sempre em centavos** (inteiros). Nunca somar `float` de reais.
- Valor digitado (`lerReais`): com vírgula, ela é o decimal e os pontos são milhar (`1.234,56`). Sem vírgula,
  ponto seguido de exatamente 3 dígitos é milhar (`1.234` = mil duzentos e trinta e quatro reais) e os demais
  são decimal (`1234.56`, `12.5`).
- **Datas sempre `'AAAA-MM-DD'`** em fuso local; use as funções de `datas.ts`.
- Juros por conta, três modos:
  - `nenhum`
  - `simples` (boleto): multa única % + mora pro rata die → `valor × multa% + valor × (juros_mês% / 30) × dias_atraso`
  - `composto`: multa única % + `valor × ((1 + juros_mês%)^(dias/30) − 1)`
  - Sem atraso → sem multa nem juros. Arredondamento ao centavo em cada parcela do cálculo.
- Ao registrar pagamento, o valor é calculado para a data escolhida e pode ser ajustado à mão (`valorPago`).
- Recorrência: "Todo mês" (N meses) ou "Parcelado" (N parcelas, `parcela`/`totalParcelas`) gera N registros com o mesmo `serie`. Exclusão: "só esta" ou "esta e as próximas".
- Situação: `paga`, `atrasada`, `hoje`, `breve` (≤ 3 dias), `em-dia`.
- Resumo do mês: saldo previsto = (recebido + a receber) − (pago + a pagar) do mês; pendentes usam valor atualizado com juros até hoje.

## Comandos

```bash
npm run dev       # servidor de desenvolvimento (--host)
npm run build     # tsc -b && vite build
npm run preview   # serve o build
npm run deploy    # build + gh-pages (alternativa ao workflow)
npm run lint      # ESLint + prettier --check
npm run format    # Prettier --write
npm run typecheck # tsc -b (app + config)
npm test          # Vitest (fuso fixo America/Sao_Paulo, ver vitest.config.ts)
                  # projetos: 'unidade' (*.test.ts, Node) e 'componentes' (*.test.tsx, jsdom + fake-indexeddb)
```

TypeScript em dois projetos: `tsconfig.app.json` (src, tipos de navegador) e `tsconfig.node.json`
(`vite.config.ts`, `vitest.config.ts`, tipos do Node); `tsc -b` checa os dois.

## Publicação

- Repositório: https://github.com/axmbo/ellencar (público). Site: https://www.axmbo.dev/ellencar/ (GitHub Pages com o domínio da conta).
- O Pages não força HTTPS neste repositório (a API recusa: certificado ainda inexistente). Por isso o app, antes de
  montar, troca `http:` por `https:` quando o host é `www.axmbo.dev` (`src/https.ts`): `http` e `https` são origens
  diferentes (IndexedDB separado, dados pareceriam sumir) e o PWA só instala em `https`. `localhost` e IPs da rede
  local continuam em `http` para o `npm run dev`.
- `BASE` é fixo em `vite.config.ts` (`'/ellencar/'`) e precisa ser igual ao nome do repositório. Para publicar na raiz
  (Netlify/Cloudflare/Vercel), troque para `'/'`.
- CI: `.github/workflows/ci.yml` roda lint, typecheck e testes a cada push nas outras branches. Na `main`, quem o chama
  é o `deploy.yml` (reusable workflow).
- GitHub Pages: `.github/workflows/deploy.yml` publica a cada push na `main`, só se o CI passar (Pages já ativado com
  **Source: GitHub Actions**).
- `server.allowedHosts`/`preview.allowedHosts` liberam `.trycloudflare.com` para prévias via túnel.

## Cuidados

- Não rodar `npm audit fix --force` (os avisos vêm das ferramentas de build do PWA).
- Inputs com `font-size: 16px` (evita zoom automático no iPhone). Respeitar `env(safe-area-inset-*)`.
- PWA no iOS não agenda notificações locais; alertas ficam dentro do app.
- Mudanças no schema do Dexie exigem nova `db.version(n)` com migração — nunca alterar a versão 1 existente.

## Próximos passos (backlog)

1. Mais testes de componentes (a infraestrutura e a regressão do "Desfazer" no `ContaForm` já existem):
   registrar pagamento, exclusão de série, restaurar backup
2. v1.1: busca, gráfico de gastos por categoria
