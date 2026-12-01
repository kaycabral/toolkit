---
'@cbrl/design': minor
---

Perfil like the Claude app on phones: `AccountSettings` shows the big photo on top (with "Editar foto" through `onEditPhoto`) and leaves the photo and e-mail rows to larger screens; settings rows with a text field put it in the row itself, borderless, after a fixed label column ("Nome completo  Guardian"); "Excluir conta" carries the trash icon. Fix: translucent bars (app bar, settings bar, sheet bar) repaint right away when the theme changes instead of keeping the old color until a scroll.
