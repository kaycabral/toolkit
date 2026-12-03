---
'@cbrl/br': patch
---

`maskBrazilPhone` drops the `55` country code of a pasted number (`+55 92 99255-8006` → `(92) 99255-8006`) instead of reading it as the area code.
