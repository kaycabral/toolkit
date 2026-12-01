---
'@cbrl/design': minor
---

Claude app measurements and the last shared pieces: the phone app bar is the Claude app's (44px row flush with the top safe area + 10px, 54px in all); `Main` stacks a screen's blocks with the DS rhythm (`flex flex-col gap-6`), so every route and its skeleton share the same vertical spacing; `SheetDialogContent` (a dialog that is a sheet with the ✕/title/✓ bar on phones) and `RoutedEditorSheet` (a routed editor that opens as a sheet on phones, inline elsewhere); `CreateDialog` hands the form's `FormData` to `onSubmit`; `DialogContent` caps its height and scrolls on larger screens; a long settings value truncates instead of widening the row.
