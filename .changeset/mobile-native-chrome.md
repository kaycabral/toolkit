---
'@cbrl/design': minor
---

Phone layout like the Claude iOS app; tablets and desktops are unchanged.

- `AppShell`: round menu button, centered screen title (active route or `title`), drawer with native-size routes and the account avatar + create pill at the bottom, create pill floating over the content.
- `SettingsDialog`: full-screen sheet with the sections listed in grouped cards, push navigation with a back button, an identity card (`account`) and an (i) menu with version and links (`about`). `SettingsGroup`/`SettingsItem` render as cards and larger rows.
- Safe areas: header, content, drawer and settings clear the status bar and the home indicator / gesture bar when the app sets `viewportFit: 'cover'`; new `pt-safe`, `pb-safe`, `px-safe` utilities.
- 17px root font on phones (iOS Body), so text, icons and touch targets reach native size.

Behavior change: on phones the compact `account` menu moves from the header to the drawer's footer.

Also on phones: `AppShell` `mobileAccount` (round initials that open the settings, no menu; without it the drawer folds the `footer` trigger into a round button); `SettingsDialog` `workspaces` (switcher on top), `appearance` (theme tiles at the end) and `signOut`; new `WorkspacePicker` for the first-run workspace choice.

Phones also get: a translucent app bar fixed over the content (the content scrolls under it) and the same bar on the settings sheet (shared `lib/mobile-chrome`); no flash of the desktop header before hydration (`useMobileState`); `primaryAction` may be a callback (`onSelect`); `PageHeader` keeps the title for screen readers only (the app bar shows it); no floating create pill (the action lives in the drawer).
