---
'@cbrl/design': minor
---

Claude-referenced foundation tokens: three-step surfaces (page/sidebar/elevated) plus `sunken`, hairline `border-subtle`, a single blue interaction accent (`interactive`, `interactive-hover`, `interactive-foreground`; `ring` now follows it) separate from `brand`, segmented-control tokens, a two-layer `shadow-sm/md/lg` elevation scale driven by `--shadow-ambient`, `ease-standard`, a semantic type scale (`text-ui`, `text-body`, `text-input`, `text-title`, `text-display`, `text-hero`), a system serif `font-display`, a `--z-*` layer scale and a 0.5rem base radius.

Migration: visuals shift app-wide (darker dark palette, smaller radius, blue focus rings). Prefer `bg-interactive` for selection/"today"/focus and keep `primary` for the main CTA.
