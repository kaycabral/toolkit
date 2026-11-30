---
'@cbrl/design': minor
---

App chrome and settings like the Claude app.

- `AppShell` defaults to `collapsible="offcanvas"` with a fixed toolbar (sidebar toggle, history back/forward — disabled when the browser's Navigation API says there is nowhere to go); collapsed, the sidebar peeks over the content on hover of the toggle or the left edge, a click pins it and the rail collapses a pinned one; a peek with a menu open from it (e.g. the account menu) stays until a click lands outside. With nothing in `headerStart`/`headerEnd` the top bar shows only on phones; the new `primaryAction` (a nav item) is the first, highlighted row of the sidebar list, in the nav rhythm; `brand` is optional. The rows have no tooltip (their label is visible); `collapsible="icon"` keeps the previous behavior, tooltips included. New parts for custom shells: `SidebarPeekProvider`, `PeekSidebar`, `AppToolbar`, `useSidebarPeek`, `APP_TOOLBAR_HEIGHT`.
- `SettingsDialog` gets a title bar, a search with a clear button (label and `keywords`, ignoring case, accents and plurals), grouped sections (`group`) and new building blocks `SettingsGroup` and `SettingsItem`. **Breaking:** `navLabel` and `title` move to `labels` (`labels.nav`, `labels.title`); the active section's label is no longer a heading.
- Standard sections: `AccountSettings` (profile; `profileRows` puts the app's editable rows in the same group) and `ThemeSetting` (system / light / dark).
- The sidebar is wider by default: 20rem (was 14rem), close to the Claude app's.
- The account menu popup (`UserMenu`) is 17rem wide (was 14rem), like the Claude app's; `USER_MENU_WIDTH` gives the same width to account menus composed by apps.
- The `AppShell` content keeps a stable scrollbar gutter; screens that fill the viewport opt out with `data-fills-viewport`.
- `Avatar` gets `shape="square"` (for businesses, spaces) and `AvatarFallback` a `colorSeed` that paints a stable color per id; `DropdownMenuItem` gets `variant="highlight"` (blue label) for creation actions.
- Settings rows: `SettingsItem` gets `htmlFor`, `leading` (icon/avatar), `layout="stacked"`, `as="li"` and the standard compact width for inputs/selects; `SettingsGroup` gets `listLabel`; new `SettingsEmpty`. `AlertDialogAction` takes a `variant`. New `DropdownMenuAccountHeader` (the `UserMenu` header) for app-composed account menus.
- `Table variant="settings"`: the Claude-app list inside a settings group (small muted header, 44px rows, edges aligned, no hover fill).
- `useAutosaveForm`: settings fields that save themselves (blur/Enter, Escape undoes — the settings dialog no longer closes on that Escape, select/switch on change), with a confirmation toast and `onSaved`.
- Tooltips open after 500ms by default (was 0), so clicking a button does not flash its tooltip; `AppShell` no longer forces 0.
- Sidebar texts are pt-BR ("Alternar barra lateral", "Barra lateral").
- `ThemeProvider` defaults to `attribute="class"`, `defaultTheme="system"`, `enableSystem`.
