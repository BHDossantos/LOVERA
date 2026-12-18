#!/usr/bin/env bash
# Push the store listing and screenshots. One command per platform:
#
#   store/release.sh ios     SCREENSHOTS_DIR     # App Store Connect
#   store/release.sh android SCREENSHOTS_DIR     # Google Play
#
# Run from apps/mobile by the account holder. See store/STORE-RELEASE.md for the one-time setup.
# SCREENSHOTS_DIR is the unzipped "store-screenshots-ios" / "store-screenshots-android" artifact
# of the Store screenshots workflow (or the kit's screenshots/ folder, which has the same layout).
# Text only changes listings; it uploads no binary and submits nothing for review.
set -euo pipefail
cd "$(dirname "$0")/.."
PLATFORM="${1:?ios or android}"
SHOTS="$(cd "${2:?path to the screenshots folder}" && pwd)"
python3 store/check_listing.py
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

case "$PLATFORM" in
  ios)
    : "${ASC_API_KEY_PATH:?path to the App Store Connect API key JSON (fastlane format)}"
    # Listing text, categories, URLs, content descriptors (and review contact if ASC_REVIEW_* set).
    npx eas-cli@latest metadata:push --profile production
    # Screenshots: fastlane deliver sorts them into device slots by pixel size.
    mkdir -p "$WORK/en-US"
    cp "$SHOTS"/ios-6.9/*.png "$WORK/en-US/"
    for f in "$SHOTS"/ios-6.5/*.png; do cp "$f" "$WORK/en-US/65-$(basename "$f")"; done
    fastlane deliver --api_key_path "$ASC_API_KEY_PATH" --app_identifier com.joinlovera.app \
      --skip_binary_upload true --skip_metadata true --skip_app_version_update true \
      --screenshots_path "$WORK" --overwrite_screenshots true \
      --submit_for_review false --run_precheck_before_submit false --force true
    ;;
  android)
    : "${PLAY_JSON_KEY:?path to the Play service-account JSON (never commit it)}"
    cp -R store/fastlane/metadata/android "$WORK/android"
    IMG="$WORK/android/en-US/images"
    mkdir -p "$IMG/phoneScreenshots"
    cp "$SHOTS"/play-phone/*.png "$IMG/phoneScreenshots/"
    cp "$SHOTS"/play-feature-graphic.png "$IMG/featureGraphic.png"
    # Play's hi-res icon is 512x512; the app icon is 1024x1024, so scale it down.
    cp assets/icon.png "$IMG/icon.png"
    python3 -c "from PIL import Image; Image.open('$IMG/icon.png').convert('RGB').resize((512,512)).save('$IMG/icon.png')"
    fastlane supply --package_name com.joinlovera.app --json_key "$PLAY_JSON_KEY" \
      --metadata_path "$WORK/android" --skip_upload_apk true --skip_upload_aab true \
      --skip_upload_changelogs true --sync_image_upload true
    ;;
  *) echo "usage: store/release.sh ios|android SCREENSHOTS_DIR" >&2; exit 2 ;;
esac
