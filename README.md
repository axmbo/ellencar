# Ellencar

**Ellen Contas A Receber** (e a pagar também). App de contas para celular, feito de presente de aniversário.

- [Para a Ellen: instalar e usar](#para-a-ellen-instalar-e-usar)
- [Para quem desenvolve](#para-quem-desenvolve)

## Para a Ellen: instalar e usar

O Ellencar funciona como um aplicativo comum, com ícone na tela do celular, mas não vem da App Store nem da Play
Store: você instala direto pelo navegador, a partir deste endereço:

**https://www.axmbo.dev/ellencar/**

Depois de instalado, funciona até sem internet.

### Instalar no iPhone

1. Abra o endereço acima no **Safari**.
2. Toque no botão **Compartilhar** (o quadrado com uma seta para cima). Se ele não estiver na barra de baixo, toque
   antes em **•••**.
3. Role a lista e toque em **Adicionar à Tela de Início**. Se aparecer a opção **Abrir como App Web**, deixe ligada.
4. Toque em **Adicionar**. O ícone roxo do Ellencar aparece na tela de início.

> **Daqui em diante, abra sempre pelo ícone.** No iPhone, o app instalado e o site aberto no Safari guardam os dados
> separados: uma conta lançada no Safari não aparece no ícone, e vice-versa.

### Instalar no Android

1. Abra o endereço acima no **Chrome**.
2. Toque no menu **⋮** (três pontinhos, no canto de cima) e depois em **Instalar app**. Se não aparecer, toque em
   **Adicionar à tela inicial** e depois em **Instalar**.
3. O ícone do Ellencar aparece junto com os outros aplicativos. Abra sempre por ele.

### Primeira vez

Na primeira vez que abrir, tem uma mensagem esperando por você. 🎂 Quando quiser rever, ela fica em **Ajustes → Ver a
mensagem de aniversário 🎁**.

### Como usar

**As três abas, embaixo:**

- **Resumo:** quanto há a receber e a pagar no mês e o saldo previsto. Abaixo, as contas atrasadas e as que vencem nos
  próximos 7 dias, de qualquer mês.
- **Contas:** todas as contas do mês. Use as setas **‹ ›** para trocar de mês; tocar no nome do mês volta para o mês
  atual.
- **Ajustes:** backup, instruções de instalação e a mensagem de aniversário.

**Lançar uma conta:** toque no botão **+** (no Resumo ou em Contas).

1. Escolha **A pagar** ou **A receber**.
2. Preencha a **descrição**, o **valor** (os centavos vão depois da vírgula: `1.250,90`) e o **vencimento**.
3. Se quiser, informe para quem pagar ou de quem receber, a categoria e observações.
4. **Juros por atraso:** deixe **Sem juros** ou escolha **Simples (boleto)** ou **Compostos** e informe a multa e os
   juros ao mês. Se a conta atrasar, o app calcula o valor atualizado sozinho.
5. **Repetir:** **Todo mês** (conta fixa, como aluguel: diga por quantos meses) ou **Parcelado** (diga o número de
   parcelas; o valor é o de cada parcela). O app cria uma conta para cada mês.
6. Toque em **Salvar**.

**Pagou ou recebeu?** Toque em **Pagar** (ou **Receber**) ao lado da conta. O app mostra o valor (já com multa e
juros, se estiver atrasada) e a data de hoje. Dá para mudar os dois antes de tocar em **Confirmar**. Marcou por engano?
Abra a conta e toque em **Desfazer**.

**Mudar ou apagar:** toque na conta para abrir. Mude o que precisar e toque em **Salvar**, ou toque em **Excluir
conta**. Numa conta repetida ou parcelada, dá para excluir **só esta** ou **esta e as próximas**.

**Avisos:** o app não manda notificação. Os avisos ficam dentro dele: cada conta mostra se **vence hoje**, se vence em
poucos dias ou há quantos dias está atrasada. Vale dar uma olhada no Resumo de vez em quando.

### Backup: guarde uma cópia das suas contas

As contas ficam guardadas **só no seu celular**, em nenhum outro lugar. Se o celular for perdido, trocado ou
formatado (ou, no iPhone, se o app for apagado), as contas vão junto. O backup é a cópia que evita isso.

**Fazer o backup:** em **Ajustes**, toque em **Fazer backup agora**. Escolha onde guardar o arquivo:

- **iPhone:** **Salvar em Arquivos** (de preferência no iCloud Drive), ou mande para você mesma por e-mail ou WhatsApp.
- **Android:** salve no Google Drive ou mande para você mesma por e-mail ou WhatsApp. Se o celular não oferecer essas
  opções, o arquivo vai para a pasta **Downloads**.

O arquivo se chama `ellencar-backup-` seguido da data. Uma boa regra: fazer backup toda semana e sempre depois de lançar
muitas contas de uma vez.

**Restaurar (ou passar para outro celular):**

1. Instale o Ellencar no celular novo, como explicado acima.
2. Deixe o arquivo de backup guardado no celular novo. No iPhone, ele precisa estar no app **Arquivos** (ou no iCloud
   Drive): se veio por WhatsApp ou e-mail, abra o anexo e salve em Arquivos antes. No Android, vale o Drive ou a pasta
   Downloads.
3. Em **Ajustes**, toque em **Restaurar um backup** e escolha o arquivo.
4. Toque em **Substituir e restaurar**. Atenção: as contas que já estiverem no app são **trocadas** pelas do backup.

### Cuidados

- **Não apague o ícone do Ellencar sem ter um backup recente.** No iPhone, apagar o ícone apaga as contas.
- No Android, **não limpe os dados de sites do Chrome** (nem "cookies e dados de sites") sem ter um backup recente: as
  contas do app ficam guardadas junto com eles. Limpar só o cache não apaga nada.
- As atualizações do app chegam sozinhas, quando você abre com internet. Não precisa fazer nada.

Qualquer dúvida, é só chamar o Alexandre. 💜

---

## Para quem desenvolve

### Rodar no computador

```bash
npm install
npm run dev
```

Abra o endereço que aparecer (ex.: `http://localhost:5173/ellencar/`). Como o `dev` usa `--host`, dá para abrir também
no celular, na mesma rede Wi-Fi, pelo endereço "Network".

### Desenvolvimento

| Comando             | O que faz                                                                                     |
| ------------------- | --------------------------------------------------------------------------------------------- |
| `npm run lint`      | ESLint (flat config: `@eslint/js`, `typescript-eslint`, `react-hooks`) e checagem do Prettier |
| `npm run format`    | Formata o código com o Prettier (sem ponto e vírgula, aspas simples, 120 colunas)             |
| `npm run typecheck` | Checa os tipos com `tsc -b` (app e arquivos de configuração)                                  |
| `npm test`          | Roda os testes uma vez com o Vitest (`npm run test:watch` fica observando)                    |

O ESLint não opina sobre formatação (usa `eslint-config-prettier`); quem formata é o Prettier, com a configuração em
`.prettierrc.json`.

O workflow `.github/workflows/ci.yml` roda lint, typecheck e testes no GitHub Actions a cada push. Na `main`, ele roda
como primeira etapa do deploy: se falhar, nada é publicado.

Os testes ficam ao lado do código (`src/**/*.test.{ts,tsx}`) e rodam sempre no fuso `America/Sao_Paulo` (definido em
`vitest.config.ts`), para o resultado não depender do fuso da máquina. O fuso tem horário de verão no histórico (até
2019), o que permite testar as funções de data nos dias em que a meia-noite não existiu.

Há dois tipos de teste, separados em dois projetos do Vitest (`vitest.config.ts`):

- **Unidade** (`src/**/*.test.ts`): funções puras, rodando no Node.
- **Componentes** (`src/**/*.test.tsx`): telas do React com
  [Testing Library](https://testing-library.com/docs/react-testing-library/intro/), num DOM simulado (jsdom), e
  IndexedDB falso ([`fake-indexeddb`](https://github.com/dumbmatter/fakeIndexedDB)). O banco é zerado antes de cada
  teste (`src/teste/componentes.ts`). Os testes interagem como a usuária: acham elementos pelo texto ou rótulo
  visível e usam `user-event` para clicar e digitar.

### Personalizar

- **Mensagem de aniversário:** `src/mensagem.ts`
- **Cor do tema:** `--cor` e `--cor-escura` no topo de `src/estilo.css` (lembre de trocar também `theme_color` no
  `vite.config.ts` e no `index.html`)
- **Ícone:** `public/icon.svg` (e os PNGs gerados a partir dele)

### Publicar (GitHub Pages)

1. O repositório precisa se chamar `ellencar` (ou troque `BASE` em `vite.config.ts`).
2. No GitHub: **Settings → Pages → Source: GitHub Actions**.
3. Cada `git push` na branch `main` roda lint, typecheck e testes e, se passarem, publica em
   `https://SEU_USUARIO.github.io/ellencar/`.
4. Se o site abrir em `http://`, o app redireciona para `https://` (`src/https.ts`; troque `HOST_PUBLICADO` se usar
   outro domínio). Os dados ficam no navegador por origem, e `http` e `https` são origens diferentes.

### Funcionalidades

- Contas a pagar e a receber, com categoria, pessoa e observações
- Status: em dia, vence em breve, vence hoje, atrasada, quitada
- Juros por atraso: simples (multa + mora pro rata, como boleto) ou compostos
- Registro de pagamento com cálculo automático e valor ajustável
- Contas mensais (repetidas) e parceladas
- Resumo do mês com saldo previsto, atrasadas e próximos 7 dias
- Backup e restauração em JSON (dados ficam só no aparelho)

### Stack

PWA instalável e offline, sem backend. React + Vite + TypeScript, vite-plugin-pwa, Dexie (IndexedDB), React Router
(HashRouter).
