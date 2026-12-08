---
'@cbrl/design': patch
---

Toasts stay tappable while a modal is open: the toaster no longer inherits the `pointer-events: none` an open dialog sets on the body, so a toast action (e.g. "Atualizar") works on the first tap.
