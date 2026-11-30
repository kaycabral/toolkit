---
'@cbrl/design': patch
---

Installed app (home-screen PWA on iOS and Android): the app shell is pinned to the screen edges (`position: fixed; inset: 0`) instead of `100dvh`, which iOS standalone with `viewport-fit=cover` reports short by the safe area (WebKit bug 254868) and Android WebView PWAs report tall. New `h-app` utility does the same for an app's own full-screen surfaces.
