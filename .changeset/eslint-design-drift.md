---
'@cbrl/eslint-config': minor
---

New `cbrl/no-design-drift` rule (on by default for `.tsx` via the `designConformance` layer): bans Tailwind palette colors, arbitrary colors and arbitrary font sizes in class strings (`className`, `cn`/`clsx`/`cva`/`twMerge`). Use @cbrl/design tokens and the type scale; raw brand/data colors belong in `.ts` data modules. Existing violations can be grandfathered with ESLint bulk suppressions.
