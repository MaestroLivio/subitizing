# App desktop

The desktop app wraps the static PWA in Electron and serves its bundled files
from a loopback-only HTTP server. This keeps relative assets, video range
requests, and the service worker on a secure localhost origin.

The desktop installers use the app's custom "eye and five beads" artwork
(`build/app.icns` on macOS and `build/app.ico` on Windows), generated from the
shared PWA icon rather than Electron's default icon.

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
- macOS checks the latest GitHub release and offers the ARM64 DMG. The app is
  ad-hoc signed but not notarized: on first launch, macOS may block it until
  the user approves it in System Settings → Privacy & Security → Open Anyway.
  Updates are installed by opening the new DMG and replacing the app manually;
  Electron's macOS updater requires a Developer ID signature.
- Windows installers are unsigned, so SmartScreen may warn on first install.
  Developer ID and Authenticode certificates are not available in this project.

Keep the app version in `package.json` aligned with the release tag. Do not
publish an update release until both platform artifacts and updater metadata
are present.
