# App desktop

The desktop app wraps the static PWA in Electron and serves its bundled files
from a loopback-only HTTP server. This keeps relative assets, video range
requests, and the service worker on a secure localhost origin.

## Build locally

```sh
npm ci
npm run dist:mac   # macOS Apple Silicon: DMG + ZIP
npm run dist:win   # Windows x64: NSIS setup executable
```

The release workflow builds each installer on its native GitHub Actions runner
and publishes all artifacts when a `v*` tag is pushed. Stable DMG and setup
links are shown on the PWA's Info page.

## Updates and platform limits

- Windows checks GitHub Releases on launch and every four hours. It downloads
  the compatible NSIS update and installs it by restarting the app.
- macOS checks the latest GitHub release and offers the ARM64 DMG. Because
  this release is intentionally unsigned, macOS requires the user to open the
  downloaded DMG and replace the app manually. Electron's macOS updater
  requires a signed app and cannot safely install this unsigned build.
- Both installers are unsigned. Windows SmartScreen and macOS Gatekeeper may
  warn on first install. Signing/notarization needs certificates that are not
  part of this repository.

Keep the app version in `package.json` aligned with the release tag. Do not
publish an update release until both platform artifacts and updater metadata
are present.
