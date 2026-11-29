#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")" && pwd)"
APK="${1:-$ROOT/android/app/build/outputs/apk/release/app-release.apk}"
ANDROID_HOME="${ANDROID_HOME:-$ANDROID_SDK_ROOT}"
BUILD_TOOLS="${ANDROID_BUILD_TOOLS_VERSION:-36.0.0}"
ZIPALIGN="$ANDROID_HOME/build-tools/$BUILD_TOOLS/zipalign"
APKSIGNER="$ANDROID_HOME/build-tools/$BUILD_TOOLS/apksigner"
EXPECTED_CERT="${ANDROID_EXPECTED_CERT_SHA256:-B3F073C50C04C89A6234EE33F032AD28129EA55D404E55787DBDDDCA60474B2E}"

test -s "$APK" || { echo "Release APK missing: $APK" >&2; exit 1; }
"$ZIPALIGN" -c -v 4 "$APK" >/dev/null

report="$("$APKSIGNER" verify --verbose --print-certs "$APK")"
for scheme in v2 v3; do
  if ! grep -Eq "Verified using ${scheme} scheme.*: true" <<<"$report"; then
    echo "APK is not verified with signature scheme ${scheme}." >&2
    exit 1
  fi
done

actual_cert="$(grep 'certificate SHA-256 digest:' <<<"$report" | head -1 | awk '{print toupper($NF)}')"
if [[ "$actual_cert" != "$EXPECTED_CERT" ]]; then
  echo "APK signer certificate does not match the permanent release key." >&2
  exit 1
fi

echo "Release APK is zip-aligned and verified with v2/v3 using the pinned release certificate."
