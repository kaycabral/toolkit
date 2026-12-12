# toolkit

Shared engineering foundation for my products: lint, TypeScript and formatting
presets, runtime utilities and a design system, published to npm under `@cbrl/*`.

| Package                                                 | What it is                                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| [`@cbrl/tsconfig`](packages/tsconfig)                   | Strict TypeScript presets: `base`, `nextjs`, `react-library`                                |
| [`@cbrl/eslint-config`](packages/eslint-config)         | ESLint flat config (TS type-aware, React, Next, tests) + custom `cbrl/*` rules              |
| [`@cbrl/prettier-config`](packages/prettier-config)     | Prettier config, with a `/tailwind` variant                                                 |
| [`@cbrl/commitlint-config`](packages/commitlint-config) | Conventional Commits with required scope                                                    |
| [`@cbrl/env`](packages/env)                             | Fail-fast environment variable readers                                                      |
| [`@cbrl/log`](packages/log)                             | PII-safe structured logger + per-request correlation context                                |
| [`@cbrl/supabase`](packages/supabase)                   | Supabase Auth for Next.js 16: clients, proxy refresh, callback/test routes, local stack     |
| [`@cbrl/next`](packages/next)                           | Next.js 16: security headers with a reporting CSP, health and CSP-report routes, `safeNext` |
| [`@cbrl/testing`](packages/testing)                     | Vitest coverage base, `server-only` shim, axe matcher                                       |
| [`@cbrl/design`](packages/design)                       | Radix + Tailwind v4 design system with overridable tokens                                   |

Also in this repo:

- **CI building blocks**, always consumed pinned to a commit SHA
  (`kaycabral/toolkit/<path>@<sha>`, kept current by Dependabot's
  `github-actions` updates):

  | Path                                                                                                 | What it does                                                                                               |
  | ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
  | [`.github/actions/setup`](.github/actions/setup/action.yml)                                          | pnpm + Node from `packageManager`/`.nvmrc`, store cache, frozen install                                    |
  | [`.github/actions/playwright`](.github/actions/playwright/action.yml)                                | Chromium + its system packages, both cached (offline `.deb` install on a hit)                              |
  | [`.github/actions/supabase-migrations`](.github/actions/supabase-migrations/action.yml)              | Applied `supabase/migrations` are immutable; generated database types match the migrations                 |
  | [`.github/workflows/provenance.yml`](.github/workflows/provenance.yml)                               | On main: was this exact tree proven by a merged PR? Skips re-running checks when it was                    |
  | [`.github/workflows/dependabot-auto-merge.yml`](.github/workflows/dependabot-auto-merge.yml)         | Merges trusted Dependabot groups after the PR gate is green, then starts the main workflow                 |
  | [`.github/workflows/dependabot-rebase.yml`](.github/workflows/dependabot-rebase.yml)                 | After main moves, asks Dependabot to rebase the oldest BEHIND auto-merge PR (needs a GitHub App)           |
  | [`.github/workflows/vercel-deploy.yml`](.github/workflows/vercel-deploy.yml)                         | Builds on the runner, uploads the prebuilt output to Vercel (preview, or production with promote)          |
  | [`.github/workflows/vercel-promote.yml`](.github/workflows/vercel-promote.yml)                       | Moves the production domains to a deployment uploaded with `promote: false` (after a smoke)                |
  | [`.github/workflows/supabase-migrate.yml`](.github/workflows/supabase-migrate.yml)                   | `supabase db push` on the CLI's temporary login role: scoped token, no database password                   |
  | [`.github/workflows/supabase-functions-deploy.yml`](.github/workflows/supabase-functions-deploy.yml) | After the migrations, deploys the Edge Functions whose module graph changed; `verify_jwt` must be explicit |

  Each app keeps only its own composition: a `checks.yml` (which suites run), a
  `pull-request.yml` with the `CI passed` gate, a `main.yml` with its migration
  command, and `scorecard.yml` (the Scorecard action must live in the repo it
  scores).

- **Vercel deploys**: apps don't let Vercel's Git integration build (it builds
  every PR push, Dependabot's included, against the Hobby daily deployment cap).
  `vercel.json` sets `"git": { "deploymentEnabled": false }`; `main.yml` deploys
  production after its migrations, and `preview.yml` deploys a PR only while it
  carries the `preview` label (never Dependabot, never forks). Per app: GitHub
  environments `production` (main only) and `preview`, each with the
  `VERCEL_TOKEN` secret, and repo variables `VERCEL_ORG_ID`/`VERCEL_PROJECT_ID`.
  `scripts/set-vercel-token.sh` rotates the token in every app at once.

- **Dependabot rebase App**: `dependabot-rebase.yml` needs a GitHub App,
  because Dependabot only obeys `@dependabot rebase` from someone with push
  access (the `GITHUB_TOKEN` and read-only Apps are refused). One-time setup:
  1. Create a GitHub App (no webhook) with repository permissions
     **Pull requests: write**, **Contents: write** and Metadata: read, and
     install it only on the repos that use the workflow (`cbrl-dependabot-rebase`).
  2. In each app repo, add the variable (or secret) `DEPENDABOT_REBASE_APP_ID`
     and the secret `DEPENDABOT_REBASE_APP_PRIVATE_KEY` (generate the key
     straight into the secret; don't keep it on disk).
  3. Add the caller from the header of
     [`dependabot-rebase.yml`](.github/workflows/dependabot-rebase.yml), pinned
     to a toolkit SHA.

  `Contents: write` lets a leaked key push branches; the `main` ruleset (PR +
  `CI passed`, no bypass) still guards production.

- **Dependency updates**: copy [`templates/dependabot.yml`](templates/dependabot.yml)
  to the app unchanged. It runs from the workspace root only (per-workspace
  directories never see the root lockfile), quarantines new releases for 3 days,
  and groups `@cbrl/*` so a toolkit release lands as one PR per app.

## Development

```sh
pnpm install
pnpm build && pnpm lint && pnpm typecheck && pnpm test && pnpm check:package
```

Requires Node (see `.nvmrc`) and pnpm (see `packageManager`).

## Releasing

Versioning is per package with [Changesets](https://github.com/changesets/changesets):

1. In your PR, run `pnpm changeset` and describe the change (patch/minor/major).
2. On merge, the Release workflow opens a "version packages" PR.
3. Merging that PR publishes to npm through trusted publishing (OIDC, no stored
   token), with provenance.

Breaking changes are major bumps. While a package is `0.x`, a minor bump may break.

## Testing an unreleased change in an app

```sh
# in the app repo
pnpm add @cbrl/design@link:../toolkit/packages/design   # rebuild the package with `pnpm build`
```

Revert to the registry version before merging the app.

## License

[MIT](LICENSE)
