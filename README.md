# mr1upmachine website

A dumb website for stuff I wanna host

## Commands

| Command            | What it does                                                  |
| ------------------ | ------------------------------------------------------------- |
| `npm start`        | Runs the site at `localhost:4321`, rebuilding as files change |
| `npm run build`    | Builds the site for Cloudflare                                |
| `npm run preview`  | Serves what was built                                         |
| `npm run deploy`   | Deploys what was built                                        |
| `npm run lint`     | Lints and checks formatting (`lint-fix` fixes what it can)    |
| `npm run check`    | Type-checks the Astro and TypeScript files                    |
| `npm test`         | Runs the unit tests (`test:watch` reruns them on change)      |
| `npm run test:e2e` | Builds the site and runs the browser tests against it         |

## Tests

- Unit tests are next to what they test, in `src/lib/*.test.ts`, and run with [Vitest](https://vitest.dev).
- Browser tests are in `e2e/` and run with [Playwright](https://playwright.dev), at a desktop and a
  phone size. Before the first run, get its browser with `npx playwright install chromium`.

The lists the site reads from Cloudflare KV (quotes, treats, bounties...) come from
`e2e/fixtures/` in the browser tests: each file there is one key. They go in a local KV of the tests'
own, so `npm start` never sees them.
