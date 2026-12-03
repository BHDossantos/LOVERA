# Store listing and screenshots — how they are made and pushed

Everything in this folder is the paperwork side of a release: words, screenshots, review notes.
It uploads no binary and submits nothing for review. Building and submitting the app itself is
`docs/STORE-SUBMISSION.md`.

| File | What it is |
| --- | --- |
| `listing.json` | The listing copy (en-US), one source for both stores |
| `store.config.js` | EAS Metadata for the App Store (reads `listing.json` and `review-notes.txt`) |
| `fastlane/metadata/android/en-US/` | Google Play text, generated from `listing.json` |
| `review-notes.txt` | App Review notes / Play "App access" instructions |
| `check_listing.py` | Character limits, keyword rules, banned phrases; `--write` regenerates the Play files |
| `screenshots/` | The screenshot pipeline (see below) |
| `release.sh` | The one command per platform |

## Screenshots

`.github/workflows/store-screenshots.yml` runs on any pull request that touches this folder, or by
hand from Actions → *Store screenshots* → *Run workflow*. It needs no secrets.

1. Builds the **release** app for an iOS simulator (macOS runner) and an Android emulator.
   `EAS_BUILD_PROFILE` is unset, so `app.config.ts` treats it as a developer build, and the
   workflow first proves that a production profile refuses the `http://localhost:8000` origin it uses.
2. Starts the API on the runner with a fresh database, sandbox providers and
   `MM_EXPOSE_DEV_OTP=true`, and creates three fictional members (Ana, Ben, Marco) with drawn
   initials for photos (`screenshots/prepare_data.py`). Nothing deployed is touched.
3. Signs in as Ana with Maestro, deep-links to each screen and takes the screenshot with
   `xcrun simctl io … screenshot` / `adb exec-out screencap`.
4. Checks every image is exactly the size its slot needs and uploads the artifacts
   `store-screenshots-ios` (`ios-6.9/` 1320×2868, `ios-6.5/` 1284×2778) and
   `store-screenshots-android` (`play-phone/` 1080×1920, `play-feature-graphic.png` 1024×500).

The app does not support iPad (`supportsTablet: false`), so there are no iPad screenshots.

The screens, in store order: the pending introduction with its reasons, Today, a mutual
conversation, a confirmed date with its safety plan, the Safety centre, and Welcome.

## Pushing — one-time setup (account holder only)

- **App Store:** an App Store Connect API key (Users and Access → Integrations) saved as a
  fastlane-format JSON outside the repo, `fastlane` installed (`brew install fastlane`), and
  `npx eas-cli login` (EAS already holds the ASC key for submissions).
- **Google Play:** the Play service-account JSON with *View app information* and *Release apps to
  testing tracks* on Lovera (docs/STORE-SUBMISSION.md §2). Play only accepts listing uploads once
  the app has at least one build uploaded to a track.
- Optional, so App Review information is filled in too: `ASC_REVIEW_FIRST_NAME`,
  `ASC_REVIEW_LAST_NAME`, `ASC_REVIEW_EMAIL`, `ASC_REVIEW_PHONE`, `ASC_REVIEW_DEMO_USERNAME`,
  `ASC_REVIEW_DEMO_PASSWORD` (the demo account's fixed code), and `STORE_COPYRIGHT_HOLDER` (the
  registered company name). None of these is ever committed.

## Pushing — the commands

Download the two artifacts from the latest green *Store screenshots* run and unzip them, then from
`apps/mobile`:

```bash
ASC_API_KEY_PATH=~/keys/asc-api-key.json store/release.sh ios     ~/Downloads/store-screenshots-ios
PLAY_JSON_KEY=~/keys/play-service-account.json store/release.sh android ~/Downloads/store-screenshots-android
```

Each one checks the listing first and stops on any problem.

## What still has to be done in the consoles by hand

These have no reliable API and are answered once:

- App Store Connect → **App Privacy** (answers: `docs/STORE-PRIVACY-ANSWERS.md` §2).
- App Store Connect → **Age Rating**: the 18+ override and Apple's 2025 questions on messaging,
  user-generated content and age assurance (`docs/STORE-SUBMISSION.md` §5).
- Play Console → **Data safety**, **Content rating (IARC)**, **Target audience** (18+),
  **App access** (paste `review-notes.txt`), **Ads** (No), and the **account deletion URL**.

## Changing the words

Edit `listing.json`, then:

```bash
python3 store/check_listing.py --write
```
