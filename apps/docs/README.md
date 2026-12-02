# @cbrl/docs

Documentation and catalog site for `@cbrl/design`, built with [Fumadocs](https://fumadocs.dev)
(Next.js App Router). Content is in pt-BR under `content/docs`; live examples render the workspace
`@cbrl/design`, so the site always shows the current source.

Private package: it is never published and has no deployment configured.

## Running locally

From the repo root:

```bash
pnpm install
pnpm --filter @cbrl/design build   # the site consumes the DS from dist/
pnpm --filter @cbrl/docs dev       # http://localhost:3000
```

Or `cd apps/docs && pnpm dev`. Other scripts: `build`, `start`, `lint`, `typecheck`.

## Layout

- `content/docs/` — MDX pages (`fundamentos`, `componentes`, `padroes`, `guias`); sidebar order
  comes from each folder's `meta.json`.
- `src/components/` — MDX helpers (`Preview`, `DoDont`, `ColorTokens`) and client examples
  (`examples/`, `patterns/`).
- `src/app/global.css` — imports `@cbrl/design/globals.css` and maps Fumadocs' `--color-fd-*`
  variables onto the DS tokens.

Reference screenshots of claude.ai are cited by filename only (`ref: web-desktop/09`) and must
never be committed.
