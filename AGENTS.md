# Calculadora de Story Points

App de uma página que transforma incerteza e complexidade em story points. É usado por times no dia a dia e serve de portfólio, então clareza e acabamento contam tanto quanto a função.

## Comandos

Use o Node da versão em `.nvmrc`.

- `npm run dev`: ambiente de desenvolvimento. Para usar as salas, rode também o servidor de `worker/`.
- `npm run lint`: ESLint
- `npm test`: testes com Vitest
- `npm run build`: build de produção, que também confere os tipos

Antes de concluir uma mudança, rode lint, testes e build. O GitHub Actions roda os três em cada pull request.

O servidor das salas fica em `worker/`, com o próprio `package.json`, para o site não instalar as ferramentas da Cloudflare. Dentro dessa pasta:

- `npm run dev`: servidor local em `http://localhost:8787`
- `npm run typecheck` e `npm test`: tipos e testes no ambiente da Cloudflare. Rode os dois se mudar `worker/`, `lib/room.ts` ou algo que ele importa.
- `npm run deploy`: publica na Cloudflare. Só com pedido explícito.

## Onde fica cada coisa

- `lib/estimate.ts`: regra de cálculo, sem React. Os testes ficam em `lib/estimate.test.ts`.
- `lib/i18n.ts`: todos os textos, em inglês e português, e a detecção de idioma.
- `lib/share.ts`: link da estimativa, lido e escrito no hash da URL. Links já enviados precisam continuar abrindo.
- `lib/history.ts`: histórico de estimativas, salvo no `localStorage` por `lib/browser-store.ts`. Dados já salvos precisam continuar abrindo.
- `lib/scale.ts`: escalas prontas e personalizada, sem React, porque o servidor das salas também usa. A escolhida pelo time fica no `localStorage`, em `lib/scale-store.ts`. Links e itens do histórico guardam o nome da escala pronta ou os valores da personalizada: não mude os valores de uma escala pronta existente.
- `lib/room.ts`: regras da sala de votação e mensagens trocadas com o servidor, usadas dos dois lados.
- `lib/room-connection.ts`: conexão do navegador com a sala, que reconecta sozinha. O endereço do servidor vem de `NEXT_PUBLIC_ROOMS_URL`. Sem ela, o site em produção esconde as salas.
- `lib/room-sessions.ts`: quem a pessoa é em cada sala, salvo no `localStorage` para recarregar a página sem perder o lugar.
- `components/room-page.tsx`: página da sala. Mostra `room-entry.tsx`, para criar ou entrar, ou `voting-room.tsx`, com a votação.
- `components/level-fields.tsx` e `components/estimate-result.tsx`: controles e resultado, iguais na calculadora e na sala.
- `worker/src/voting-room.ts`: a sala, um Durable Object por votação. Guarda os votos, avisa quem está conectado e se apaga em 24 horas.
- `worker/src/index.ts`: cria salas, abre conexões e barra outros sites e excesso de pedidos.
- `lib/settings.ts`: o que aparece na página, salvo no `localStorage`. Título e histórico começam desligados.
- `lib/theme.ts`: tema claro e escuro.
- `components/story-points-calculator.tsx`: a tela, igual para os dois idiomas.
- `components/level-slider.tsx`: controle de nível, com botões de menos e mais e a cor do resultado (`--accent`).
- `components/scale-table.tsx`: tabela 5×5 com a posição atual ou, na sala, com os votos.
- `components/dialog.tsx`: base dos modais. `components/history-dialog.tsx` mostra o histórico.
- `components/settings-dialog.tsx`: modal da engrenagem, com a escala e as funcionalidades. As opções usam `components/option-card.tsx`.
- `components/web-analytics.tsx`: Cloudflare Web Analytics, só em produção. Mantenha `spa: false` e nunca ponha dados da tarefa fora do hash da URL, que o script não envia.
- `lib/manifest.ts`: manifesto do PWA, um por idioma. Não mude `id`, porque os apps já instalados deixariam de ser reconhecidos.
- `public/sw.js`: service worker, que faz o app abrir sem internet. Uma página nova precisa entrar em `PAGES`. Só é registrado em produção: teste com `npm run build` e `npm start`.
- `public/icons` e `app/apple-icon.png`: ícones do app instalado, com o mesmo desenho de `app/icon.svg`. Se um mudar, atualize todos.
- `components/document.tsx`: `<html>`, fonte e scripts que rodam antes da primeira pintura.
- `app/(en)` e `app/(pt-br)/pt-br`: rotas `/` e `/pt-br/`, e a sala em `room/`, cada grupo com o próprio layout raiz.

## Regras do projeto

- **Pontuação:** não mude `DEFAULT_SCALE` nem os limites de `lib/estimate.ts` sem pedido explícito, porque times já usam esses valores. Se mudar, atualize os testes e a tabela dos dois READMEs.
- **Textos:** nada de texto fixo nos componentes. Todo texto novo entra nos dois idiomas em `lib/i18n.ts`.
- **README:** `README.md` em inglês e `README-PTBR.md` em português dizem o mesmo. Mude os dois juntos.
- **Páginas estáticas:** o site não tem servidor nem banco de dados, e a calculadora funciona sem as salas. Idioma e tema são resolvidos no navegador.
- **Salas:** antes da revelação, nenhum voto alheio sai do servidor. Tudo que vai para o navegador passa por `getRoomView`, que também esconde as chaves.
- **Temas:** toda cor precisa funcionar no claro e no escuro. O tema é a classe `dark` no `<html>`.
- **Telas pequenas:** o layout precisa funcionar a partir de 320px de largura, sem rolagem lateral.
- **Acessibilidade:** mantenha o uso por teclado, os nomes dos controles e o respeito a `prefers-reduced-motion`.

## Commits

Conventional Commits em inglês, com um emoji que represente a mudança na frente, e um assunto por commit:

```
🇧🇷 feat: add Portuguese page at /pt-br/
```

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
