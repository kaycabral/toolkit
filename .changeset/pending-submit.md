---
'@cbrl/design': minor
---

Pending submits: `Button` gets `pending`/`pendingLabel` (spinner, disabled, `aria-busy`, width kept); new `Spinner`, `SubmitButton` (reads `useFormStatus`), `useSubmitGuard` and `pendingLabelFor`. `CreateDialog` accepts a promise from `onSubmit`, ignores re-submits while in flight and shows "Criando…" with an `aria-live` status; `SheetBar` (`submitPending`), `SheetDialogContent`/`RoutedEditorSheet` (`submit.pending`) and `AlertDialogAction` (`pending`) show the busy state.
