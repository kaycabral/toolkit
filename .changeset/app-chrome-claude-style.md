---
'@cbrl/design': minor
---

App chrome and settings like the Claude app.

- `AppShell` defaults to `collapsible="offcanvas"` with a fixed toolbar (sidebar toggle, history back/forward); collapsed, the sidebar peeks over the content on hover of the toggle or the left edge, a click pins it and the rail collapses a pinned one. `collapsible="icon"` keeps the previous behavior. New parts for custom shells: `SidebarPeekProvider`, `PeekSidebar`, `AppToolbar`, `useSidebarPeek`, `APP_TOOLBAR_HEIGHT`.
- `SettingsDialog` gets a title bar, a search with a clear button (label and `keywords`, ignoring case, accents and plurals), grouped sections (`group`) and new building blocks `SettingsGroup` and `SettingsItem`. **Breaking:** `navLabel` and `title` move to `labels` (`labels.nav`, `labels.title`); the active section's label is no longer a heading.
- Standard sections: `AccountSettings` (profile) and `ThemeSetting` (system / light / dark).
- `ThemeProvider` defaults to `attribute="class"`, `defaultTheme="system"`, `enableSystem`.
