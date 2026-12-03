#!/usr/bin/env bash
# Runs inside reactivecircus/android-emulator-runner (one command, because that action runs each
# line of `script:` in its own shell). Installs the release APK, points the emulator's localhost
# at the runner's API, puts the status bar in demo mode, and captures.
set -euo pipefail
DEVICE="${DEVICE:-emulator-5554}"
APK=apps/mobile/android/app/build/outputs/apk/release/app-release.apk

adb -s "$DEVICE" wait-for-device
adb -s "$DEVICE" install -r "$APK"
adb -s "$DEVICE" reverse tcp:8000 tcp:8000
adb -s "$DEVICE" shell pm grant com.joinlovera.app android.permission.POST_NOTIFICATIONS || true
adb -s "$DEVICE" shell wm size

demo() { adb -s "$DEVICE" shell am broadcast -a com.android.systemui.demo -e command "$@" >/dev/null; }
adb -s "$DEVICE" shell settings put global sysui_demo_allowed 1
demo enter
demo clock -e hhmm 0941
demo battery -e level 100 -e plugged false
demo network -e wifi show -e level 4 -e mobile show -e datatype none -e level 4
demo notifications -e visible false

LOGDIR="${RUNNER_TEMP:-/tmp}/logs/play-phone" bash apps/mobile/store/screenshots/capture.sh android "$DEVICE" out/play-phone
