# Android release build

The app is a Capacitor Android shell around the bundled PWA. Its release APK
contains the offline web files and the four lesson videos. Exercise films are
not bundled in the app. It is signed with a
private RSA-3072 key held outside the repository; no Play Store account or paid
certificate is used.

## Signed release build

`android/app/build.gradle` reads the signing path, passwords, and alias from
environment variables. `assembleRelease` fails if the signing information is
missing. The build enables APK Signature Schemes v2 and v3. Gradle
zip-aligns the package; CI checks alignment and both signatures with
`zipalign` and `apksigner` before the APK can be attached to a GitHub Release.

Local build (macOS):

```sh
export ANDROID_KEYSTORE_PATH="$HOME/Library/Application Support/MaestroLivio/Subitizing/Android/release-signing.p12"
export ANDROID_KEYSTORE_PASSWORD="$(security find-generic-password -a "$USER" -s maestrolivio-subitizing-android-release -w)"
export ANDROID_KEY_PASSWORD="$ANDROID_KEYSTORE_PASSWORD"
export ANDROID_KEY_ALIAS=release
npm ci
npm run android:release
```

The tag workflow builds a universal APK. `versionName` comes from the release
tag; `versionCode` is the monotonically increasing GitHub Actions run number.
Every future release must use this same application ID and signing key so
Android can install it as an update instead of a second app.

## Private key: backup and restore

The working keystore is stored outside the repository at:

```text
~/Library/Application Support/MaestroLivio/Subitizing/Android/release-signing.p12
```

Its password is kept in the macOS login Keychain. GitHub Actions receives the
base64 keystore and passwords only as encrypted repository secrets:
`ANDROID_KEYSTORE_BASE64`, `ANDROID_SIGNING_PASSWORD`, and
`ANDROID_KEY_ALIAS`. The release workflow never uploads these secrets or the
keystore file.

The public SHA-256 certificate fingerprint is
`B3:F0:73:C5:0C:04:C8:9A:62:34:EE:33:F0:32:AD:28:12:9E:A5:5D:40:4E:55:78:7D:BD:DD:CA:60:47:4B:2E`.
CI pins this fingerprint so a changed or accidentally regenerated key cannot
silently ship as an update.

**Back up now and after any key rotation:** copy `release-signing.p12` to an
encrypted offline drive or a trusted encrypted password vault, and store its
password and alias in a separate protected entry. Do not place the backup in
this repository, a GitHub Release, or an unencrypted cloud folder. Test that
the backup can be read with `keytool -list` before relying on it.

**Restore:** copy the original keystore back to the path above and restrict it
to the owner (`chmod 600`). Restore the password to the macOS Keychain, then
update the three GitHub Actions secrets from the restored original key and
password. Do not generate a replacement key for an existing app: devices will
reject it as an update because its signing certificate differs.

Android may ask the user to allow installation from the browser or file manager
the first time. The APK itself is already signed and aligned; no ADB, root
access, Play Store, or user-side signing step is required.
