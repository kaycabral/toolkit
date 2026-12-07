---
'@cbrl/design': patch
'@cbrl/testing': patch
---

`useMobileState` decides phone vs desktop by `matchMedia('(width < 48rem)')` alone — the exact complement of Tailwind's `md` the chrome's CSS uses — instead of `window.innerWidth`, so JS and CSS can no longer pick different layouts at the 768px threshold and leave the account menu unreachable. The jsdom `matchMedia` stub now evaluates viewport-width queries against `window.innerWidth`, so tests keep choosing a layout by setting `innerWidth`.
