# 🧮 Story Points Calculator

[![CI](https://github.com/adammacias/story-points-calculator-app/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adammacias/story-points-calculator-app/actions/workflows/ci.yml)

**English** | [Português](README-PTBR.md)

Estimate tasks in story points by answering two simple questions: **how much uncertainty** is there, and **how complex** is the work?

**[Open the calculator](https://story-points-calculator.macias.dev/)**

![Calculator on desktop showing 5 points](docs/desktop-en.png)

<img src="docs/mobile-en.png" alt="Calculator on a phone showing 100 points" width="260">

## The problem

In estimation sessions, people often land on a number without being able to explain why. The calculator gives the team shared criteria: instead of arguing about the number, the conversation turns to uncertainty and complexity.

## How it works

Each criterion has five levels, from "Minimal" to "Maximum", with an example for each one. Together they set the score, on the Planning Poker scale, an adapted Fibonacci sequence:

| Uncertainty ↓ / Complexity → | Minimal | Low | Moderate | Extreme | Maximum |
| --- | --- | --- | --- | --- | --- |
| **Minimal** | 1 | 2 | 3 | 5 | 8 |
| **Low** | 2 | 3 | 5 | 8 | 13 |
| **Moderate** | 3 | 5 | 8 | 13 | 20 |
| **Extreme** | 5 | 8 | 13 | 20 | 40 |
| **Maximum** | 8 | 13 | 20 | 40 | 100 |

The same table appears in the app, with the current position highlighted. Besides the score, the app suggests a next step:

- **Refine**, when uncertainty is extreme or maximum.
- **Split**, when the task has 13 points or more on the default scale.
- **Simplify**, when complexity is extreme or maximum but the task has fewer than 13 points.

## Team scale

The table uses nine values, one for each sum of levels. In the settings, the team picks one of five ready-made scales or sets its own values under "Custom":

| Scale | Values |
| --- | --- |
| **Planning Poker** (default) | 1, 2, 3, 5, 8, 13, 20, 40, 100 |
| **Fibonacci** | 1, 2, 3, 5, 8, 13, 21, 34, 55 |
| **With half point** | 0.5, 1, 2, 3, 5, 8, 13, 20, 40 |
| **Doubling** | 1, 2, 4, 8, 16, 32, 64, 128, 256 |
| **1 to 9** | 1, 2, 3, 4, 5, 6, 7, 8, 9 |

The suggestions follow the position on the scale: splitting is suggested from the sixth value on.

The choice is saved in the browser and travels with the links. Anyone who opens an estimate made with another scale sees a notice and can adopt that scale or keep their own.

## Sharing

The copy button takes the task title, if there is one, the score, the chosen levels and a link that opens the same estimate, ready to paste into Jira or a chat. Anyone who opens a link with a title sees the title, even with that field turned off. The estimate lives in the URL hash, which the browser does not send to the server.

## Voting as a team

"Vote as a team" creates a room, and the invite link lets the others in with just a name. Everyone votes on uncertainty and complexity on their own device, and the votes stay hidden until the person who created the room reveals them. The table then shows who voted where, and the app points out whether the team disagrees on uncertainty or on complexity.

A room fits 30 people. Names, task titles and votes go through the server and are deleted 24 hours after the room is created.

## History

An estimate can be saved to the history, which opens in a dialog next to the save button, and reopened later. The last 100 are kept, only in the browser that saved them. The history and the task title start turned off, and the table starts turned on. Each one can be changed in the settings.

## Install as an app

The calculator is a PWA: it can be installed from the browser, opens in its own window and works offline after the first visit.

- **Chrome and Edge on desktop:** install icon in the address bar.
- **Android:** browser menu, then "Install app" or "Add to Home screen".
- **iPhone and iPad:** share button, then "Add to Home Screen".
- **Safari on Mac:** File menu, then "Add to Dock".

On iPhone, iPad and Safari on Mac, the installed app keeps its settings and history separate from the browser's.

## Languages and themes

The app is in English at `/` and in Portuguese at `/pt-br/`. Anyone who opens `/` with a browser set to Portuguese goes straight to `/pt-br/`, and the choice made with the language button is saved. The light or dark theme follows the system until the person changes it.

## Technical decisions

- **Rules kept apart from the UI:** the calculation lives in `lib/estimate.ts`, does not depend on React and is covered by tests.
- **Static pages:** the calculator needs no server, and estimates never leave the browser unless you share them or vote in a room.
- **One small server per room:** each room is a Cloudflare Durable Object that talks to the browsers over WebSocket and sleeps between messages without dropping anyone. Other people's votes only leave the server after the reveal.
- **Offline without a library:** a small service worker, in `public/sw.js`, fetches the page from the network and only uses the saved version when the connection fails or takes too long. A new version shows up the first time the app is opened.
- **Cookieless visit counts:** Cloudflare Web Analytics counts the visits. It does not receive the URL hash, which holds the task title and the estimate.
- **Language detected in the browser:** the pages stay static, and all texts live in `lib/i18n.ts`.
- **Accessibility:** the controls work with the keyboard and have names and descriptions for screen readers.

Built with Next.js, React, TypeScript, Ant Design, Tailwind CSS, Cloudflare Workers and Vitest.

## Running locally

You need Node.js 26.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To use the voting rooms, start their server in another terminal:

```bash
cd worker
npm install
npm run dev
```

In production, the site finds the server through the `NEXT_PUBLIC_ROOMS_URL` variable. Without it, the rooms stay hidden.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development environment |
| `npm run lint` | Checks the code with ESLint |
| `npm test` | Runs the tests |
| `npm run build` | Creates the production build |

GitHub Actions runs lint, tests and build on every pull request and every push to `main`.

## Author

**Adam Macias**, Software Architect, AI Engineer and Information Security Analyst. JavaScript and TypeScript end to end, with React, Next.js, Vue, Nuxt, Node.js and NestJS.

[LinkedIn](https://www.linkedin.com/in/adamrmac) | [GitHub](https://github.com/adammacias) | [macias.dev](https://macias.dev) | [public@macias.dev](mailto:public@macias.dev)

## License

MIT, see [LICENSE](LICENSE).
