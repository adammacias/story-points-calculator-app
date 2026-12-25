# 🧮 Calculadora de Story Points

[![CI](https://github.com/adammacias/story-points-calculator-app/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adammacias/story-points-calculator-app/actions/workflows/ci.yml)

[English](README.md) | **Português**

Estime tarefas em story points a partir de duas perguntas simples: **quanta incerteza** existe e **quão complexa** é a entrega.

**[Abrir a calculadora](https://story-points-calculator.macias.dev/pt-br/)**

![Calculadora no desktop mostrando 5 pontos](docs/desktop.png)

<img src="docs/celular.png" alt="Calculadora no celular mostrando 100 pontos" width="260">

## O problema

Em uma estimativa, é comum cada pessoa chegar a um número sem conseguir explicar o motivo. A calculadora dá ao time um critério comum: em vez de discutir o número, a conversa passa a ser sobre incerteza e complexidade.

## Como funciona

Cada critério tem cinco níveis, de "Mínima" a "Máxima", com um exemplo para cada um. A combinação dos dois define a pontuação, na escala do Planning Poker, uma Fibonacci adaptada:

| Incerteza ↓ / Complexidade → | Mínima | Pouca | Moderada | Extrema | Máxima |
| --- | --- | --- | --- | --- | --- |
| **Mínima** | 1 | 2 | 3 | 5 | 8 |
| **Pouca** | 2 | 3 | 5 | 8 | 13 |
| **Moderada** | 3 | 5 | 8 | 13 | 20 |
| **Extrema** | 5 | 8 | 13 | 20 | 40 |
| **Máxima** | 8 | 13 | 20 | 40 | 100 |

A mesma tabela aparece no app, com a posição atual destacada. Além da pontuação, o app sugere o próximo passo:

- **Refinar**, quando a incerteza é extrema ou máxima.
- **Dividir**, quando a tarefa tem 13 pontos ou mais na escala inicial.
- **Simplificar**, quando a complexidade é extrema ou máxima, mas a tarefa tem menos de 13 pontos.

## Escala do time

A tabela usa nove valores, um para cada soma de níveis. Na engrenagem, o time escolhe uma das cinco escalas prontas ou define os próprios valores em "Personalizada":

| Escala | Valores |
| --- | --- |
| **Planning Poker** (inicial) | 1, 2, 3, 5, 8, 13, 20, 40, 100 |
| **Fibonacci** | 1, 2, 3, 5, 8, 13, 21, 34, 55 |
| **Com meio ponto** | 0,5, 1, 2, 3, 5, 8, 13, 20, 40 |
| **Dobrando** | 1, 2, 4, 8, 16, 32, 64, 128, 256 |
| **De 1 a 9** | 1, 2, 3, 4, 5, 6, 7, 8, 9 |

As sugestões seguem a posição na escala: dividir aparece a partir do sexto valor.

A escolha fica salva no navegador e vai junto nos links. Quem abre uma estimativa com outra escala vê um aviso e pode adotá-la ou usar a sua.

## Compartilhar

O botão de copiar leva o título da tarefa, quando houver, a pontuação, os níveis escolhidos e um link que abre a mesma estimativa, prontos para colar no Jira ou no chat. Quem abre um link com título vê o título, mesmo com o campo desligado. A estimativa fica no hash da URL, que o navegador não envia ao servidor.

## Votar em time

"Votar em time" cria uma sala, e o link de convite deixa os outros entrarem só com um nome. Cada pessoa vota em incerteza e complexidade no próprio aparelho, e os votos ficam escondidos até quem criou a sala revelar. A tabela mostra então quem votou onde, e o app aponta se o time discorda na incerteza ou na complexidade.

Cabem 30 pessoas em uma sala. Nomes, títulos de tarefas e votos passam pelo servidor e são apagados 24 horas depois de criar a sala.

## Histórico

A estimativa pode ser salva no histórico, que abre em um modal ao lado do botão de salvar, e reaberta depois. Ficam guardadas as últimas 100, só no navegador de quem salvou. O histórico e o título da tarefa começam desligados, e a tabela começa ligada. Cada um pode ser trocado na engrenagem.

## Instalar como app

A calculadora é um PWA: pode ser instalada pelo navegador, abre em janela própria e funciona sem internet depois da primeira visita.

- **Chrome e Edge no computador:** ícone de instalar na barra de endereço.
- **Android:** menu do navegador e "Instalar app" ou "Adicionar à tela inicial".
- **iPhone e iPad:** botão de compartilhar e "Adicionar à Tela de Início".
- **Safari no Mac:** menu Arquivo e "Adicionar ao Dock".

No iPhone, no iPad e no Safari do Mac, o app instalado guarda ajustes e histórico separados dos do navegador.

## Idiomas e temas

O app está em inglês em `/` e em português em `/pt-br/`. Quem abre `/` com o navegador em português vai direto para `/pt-br/`, e a escolha feita no botão de idioma fica salva. O tema claro ou escuro segue o sistema até a pessoa trocar.

## Decisões técnicas

- **Regra separada da tela:** o cálculo fica em `lib/estimate.ts`, sem depender de React, e é coberto por testes.
- **Páginas estáticas:** a calculadora não precisa de servidor, e as estimativas não saem do navegador, a menos que você as compartilhe ou vote em uma sala.
- **Um pequeno servidor por sala:** cada sala é um Durable Object da Cloudflare, que conversa com os navegadores por WebSocket e dorme entre as mensagens sem derrubar ninguém. O voto dos outros só sai do servidor depois da revelação.
- **Offline sem biblioteca:** um service worker pequeno, em `public/sw.js`, busca a página na rede e só usa a versão salva quando a conexão falha ou demora. Assim, uma versão nova aparece logo na primeira abertura.
- **Visitas sem cookies:** o Cloudflare Web Analytics conta as visitas. Ele não recebe o hash da URL, onde ficam o título da tarefa e a estimativa.
- **Idioma detectado no navegador:** as páginas continuam estáticas, e os textos ficam reunidos em `lib/i18n.ts`.
- **Acessibilidade:** os controles funcionam pelo teclado e têm nome e descrição para leitores de tela.

Feito com Next.js, React, TypeScript, Ant Design, Tailwind CSS, Cloudflare Workers e Vitest.

## Como rodar

É preciso ter o Node.js 26.

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

Para usar as salas de votação, inicie o servidor delas em outro terminal:

```bash
cd worker
npm install
npm run dev
```

Em produção, o site encontra o servidor pela variável `NEXT_PUBLIC_ROOMS_URL`. Sem ela, as salas ficam escondidas.

| Comando | O que faz |
| --- | --- |
| `npm run dev` | Inicia o ambiente de desenvolvimento |
| `npm run lint` | Verifica o código com ESLint |
| `npm test` | Roda os testes |
| `npm run build` | Gera a versão de produção |

O GitHub Actions roda lint, testes e build a cada pull request e a cada push na `main`.

## Autor

**Adam Macias**, Arquiteto de software, Engenheiro de IA e Analista de segurança da informação. JavaScript e TypeScript de ponta a ponta, com React, Next.js, Vue, Nuxt, Node.js e NestJS.

[LinkedIn](https://www.linkedin.com/in/adamrmac) | [GitHub](https://github.com/adammacias) | [macias.dev](https://macias.dev) | [public@macias.dev](mailto:public@macias.dev)

## Licença

MIT, veja [LICENSE](LICENSE).
