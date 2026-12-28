---
'@cbrl/testing': patch
---

`defineE2EConfig` records traces without the filmstrip (`screenshots: false`), which was most of the recording cost: about 20% less E2E time measured on one app. Traces of failing tests keep the actions, DOM snapshots, network and console. To get the filmstrip back, override `use.trace` in the app's config.
