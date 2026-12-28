# @cbrl/testing

## 0.4.3

### Patch Changes

- [#328](https://github.com/kaycabral/toolkit/pull/328) [`af70fca`](https://github.com/kaycabral/toolkit/commit/af70fca956c2648f4a31097a4a62081a3391fd86) Thanks [@kaycabral](https://github.com/kaycabral)! - `defineE2EConfig` records traces without the filmstrip (`screenshots: false`), which was most of the recording cost: about 20% less E2E time measured on one app. Traces of failing tests keep the actions, DOM snapshots, network and console. To get the filmstrip back, override `use.trace` in the app's config.

## 0.4.2

### Patch Changes

- [#313](https://github.com/kaycabral/toolkit/pull/313) [`30508dc`](https://github.com/kaycabral/toolkit/commit/30508dcb4cc934d84021e7a01c8ae1bb60bd6e41) Thanks [@kaycabral](https://github.com/kaycabral)! - `installJsdomPolyfills` now always replaces jsdom's native `matchMedia` (width queries follow `innerWidth`) and pointer capture (no-op), which jsdom 31.3 ships but which broke layout and drag tests.

## 0.4.1

### Patch Changes

- [#232](https://github.com/kaycabral/toolkit/pull/232) [`279cdbe`](https://github.com/kaycabral/toolkit/commit/279cdbe512905a7c3ab21053a710470843d83ac8) Thanks [@kaycabral](https://github.com/kaycabral)! - `useMobileState` decides phone vs desktop by `matchMedia('(width < 48rem)')` alone — the exact complement of Tailwind's `md` the chrome's CSS uses — instead of `window.innerWidth`, so JS and CSS can no longer pick different layouts at the 768px threshold and leave the account menu unreachable. The jsdom `matchMedia` stub now evaluates viewport-width queries against `window.innerWidth`, so tests keep choosing a layout by setting `innerWidth`.

## 0.4.0

### Minor Changes

- [#49](https://github.com/kaycabral/toolkit/pull/49) [`c878791`](https://github.com/kaycabral/toolkit/commit/c87879179537e65954f914c7bbaedefa7dd0de4c) Thanks [@kaycabral](https://github.com/kaycabral)! - Bump `jest-axe` to `^11.0.0`, which moves axe-core from 4.10.2 to 4.12.1. `expectNoA11yViolations` keeps the same API and options, but the newer axe-core rules can report violations that component tests did not flag before.

## 0.3.0

### Minor Changes

- [#36](https://github.com/kaycabral/toolkit/pull/36) [`8a45455`](https://github.com/kaycabral/toolkit/commit/8a45455bb4c0e66bdc3575217bd5089bd6de45e3) Thanks [@kaycabral](https://github.com/kaycabral)! - Support Vitest 5 (the `vitest` peer stays `>=3`). `expectNoA11yViolations` now runs jest-axe's matcher directly instead of registering it with `expect.extend`, because Vitest 5 no longer merges jest-axe's `jest.Matchers` typings into `Assertion`. Importing `@cbrl/testing/a11y` therefore has no side effects anymore: code that called `expect(results).toHaveNoViolations()` relying on that import must switch to `expectNoA11yViolations(container)` (or call `expect.extend(toHaveNoViolations)` itself).

## 0.2.0

### Minor Changes

- [#19](https://github.com/kaycabral/toolkit/pull/19) [`9b7fcb3`](https://github.com/kaycabral/toolkit/commit/9b7fcb3aaa17ad47a17d75151feaf9c331d355a3) Thanks [@kaycabral](https://github.com/kaycabral)! - Add the `@cbrl/testing/playwright` entry (optional `@playwright/test` peer) with `defineE2EConfig()` (chromium E2E preset: production build, no server reuse, `forbidOnly` and GitHub reporter on CI; dev server locally), `defineSmokeConfig()` (post-deploy smoke config that fails fast without its base-URL env var) and `smokeSuite()` (health endpoint and home page smoke tests), plus `@cbrl/testing/vitest/jsdom` with `installJsdomPolyfills()` for the browser APIs Radix needs under jsdom. Breaking: the unused `@cbrl/testing/firebase` entry is removed, and `vitest` is now an optional peer.

### Patch Changes

- [#20](https://github.com/kaycabral/toolkit/pull/20) [`2a2777a`](https://github.com/kaycabral/toolkit/commit/2a2777a64bf04738bbd20fe7fc7bd6e85064909d) Thanks [@kaycabral](https://github.com/kaycabral)! - The `layering` purity walls (`features/*/core/**`, `domain/**`) now ban the I/O clients the apps actually use (`pg`, `drizzle-orm`, `@supabase/*`, `stripe`, `@cbrl/pg`, `@cbrl/supabase`) instead of the Firebase SDKs nobody uses anymore. Docs and examples in `@cbrl/env` and `@cbrl/testing` no longer mention Firebase.
- Updated dependencies [[`2a2777a`](https://github.com/kaycabral/toolkit/commit/2a2777a64bf04738bbd20fe7fc7bd6e85064909d)]:
  - @cbrl/env@0.1.1
