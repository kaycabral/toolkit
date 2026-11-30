---
'@cbrl/design': minor
---

Claude app spacing and settings behavior on phones: the app bar is 56px (was 64) and `Main` starts the content right under it with 64px at the bottom for the floating action (was 8px / 96px); settings forms built on `useAutosaveForm` save only from a ✓ on the settings bar (`saveAction`), disabled until something changes, leaving the section discards the draft (larger screens keep saving on blur); `AccountSettings` takes `onDeleteAccount` and shows "Excluir conta" as the last row, behind a confirmation.
