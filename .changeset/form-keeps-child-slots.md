---
'@cbrl/design': patch
---

Form: `FormControl` and `FormLabel` no longer overwrite the child's `data-slot` (they mark it with `data-form-control`/`data-form-label`), so CreateDialog's phone pill fields and labels reach react-hook-form fields too.
