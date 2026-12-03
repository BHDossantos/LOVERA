#!/usr/bin/env bash
# Capture the store screenshots from the release build of the real app, on one booted device.
#
#   capture.sh ios|android DEVICE OUTDIR
#
# Screenshot-only, and only ever run by .github/workflows/store-screenshots.yml on a CI runner:
#  - The app is the release build of apps/mobile, pointed at http://localhost:8000.
#  - That API is a throwaway one started here on the runner (fresh database, sandbox providers,
#    MM_EXPOSE_DEV_OTP=true). Nothing deployed is touched; prepare_data.py refuses other origins.
#  - The people are fictional (Ana, Ben, Marco) with drawn initials instead of photos.
#
# The database is rebuilt for every device, because one screen (the pending introduction) has to
# be taken before the member says yes, and the later screens after.
set -euo pipefail

PLATFORM="$1"
DEVICE="$2"
OUT="$3"
HERE="$(cd "$(dirname "$0")" && pwd)"
REPO="$(cd "$HERE/../../../.." && pwd)"
LOGDIR="${LOGDIR:-$OUT/logs}"
mkdir -p "$OUT" "$LOGDIR"
STATE="$LOGDIR/state.json"
rm -f "$STATE"

: "${PG_ADMIN_URL:?set PG_ADMIN_URL to the maintenance database of the CI PostgreSQL}"

# Never leave the throwaway API running after this script, whatever happens.
trap 'pkill -f "uvicorn app.main:app" 2>/dev/null || true' EXIT

log() { echo "::group::$*" >&2; }
endlog() { echo "::endgroup::" >&2; }

fresh_api() {
  log "fresh API for $PLATFORM $DEVICE"
  pkill -f "uvicorn app.main:app" 2>/dev/null || true
  sleep 2
  psql "$PG_ADMIN_URL" -v ON_ERROR_STOP=1 -c "DROP DATABASE IF EXISTS matchmaker WITH (FORCE)" -c "CREATE DATABASE matchmaker"
  (cd "$REPO/apps/api" && nohup uvicorn app.main:app --host 127.0.0.1 --port 8000 </dev/null >"$LOGDIR/api.log" 2>&1 &)
  for _ in $(seq 1 60); do curl -sf http://127.0.0.1:8000/healthz >/dev/null && break; sleep 2; done
  curl -sf http://127.0.0.1:8000/healthz >/dev/null || { cat "$LOGDIR/api.log"; echo "API did not come up" >&2; exit 1; }
  (cd "$REPO/apps/api" && python -m app.seed)
  endlog
}

state() { python3 -c "import json,sys; print(json.load(open('$STATE'))[sys.argv[1]])" "$1"; }

# What is on screen, written to the job log, so a failed wait can be diagnosed from the log alone.
diagnose() {
  echo "::group::diagnostics after a failed flow" >&2
  maestro --device "$DEVICE" hierarchy 2>/dev/null | python3 -c '
import json, sys
def walk(n, out):
    a = n.get("attributes", {})
    t = " | ".join(v for k, v in a.items() if k in ("text", "accessibilityText", "hintText", "resource-id") and v)
    if t: out.append(t)
    for c in n.get("children", []): walk(c, out)
out = []
try: walk(json.load(sys.stdin), out)
except Exception as e: out.append(f"(no hierarchy: {e})")
print("\n".join(out[:120]))' >&2 || true
  if [ "$PLATFORM" = android ]; then
    adb -s "$DEVICE" shell dumpsys window 2>/dev/null | grep -E "mCurrentFocus|mFocusedApp" >&2 || true
    adb -s "$DEVICE" logcat -d -t 400 2>/dev/null | grep -iE "ReactNativeJS|AndroidRuntime|FATAL|ANR|joinlovera" | tail -60 >&2 || true
  else
    xcrun simctl spawn "$DEVICE" log show --last 3m --style compact --predicate 'process == "Lovera"' 2>/dev/null | tail -60 >&2 || true
  fi
  echo "::endgroup::" >&2
}

maestro_run() {
  local flow="$1"; shift
  local args=()
  for kv in "$@"; do args+=(-e "$kv"); done
  maestro --device "$DEVICE" test ${args[@]+"${args[@]}"} --format junit --output "$LOGDIR/$(basename "$flow" .yaml)-$RANDOM.xml" "$HERE/flows/$flow" \
    || { diagnose; return 1; }
}

# The first launch on a freshly booted device can lose to a system dialog or a slow cold start.
launch_app() {
  for attempt in 1 2 3; do
    maestro_run launch.yaml && return 0
    echo "launch attempt $attempt did not reach Welcome; retrying" >&2
    if [ "$PLATFORM" = android ]; then
      adb -s "$DEVICE" shell am broadcast -a android.intent.action.CLOSE_SYSTEM_DIALOGS >/dev/null 2>&1 || true
      adb -s "$DEVICE" shell am force-stop com.joinlovera.app || true
    else
      xcrun simctl terminate "$DEVICE" com.joinlovera.app 2>/dev/null || true
    fi
    sleep 5
  done
  return 1
}

shoot() {
  local name="$1"
  if [ "$PLATFORM" = ios ]; then
    xcrun simctl io "$DEVICE" screenshot --type=png "$OUT/$name.png" >/dev/null
  else
    adb -s "$DEVICE" exec-out screencap -p >"$OUT/$name.png"
  fi
  echo "captured $OUT/$name.png" >&2
}

open_link() {
  local url="$1"
  if [ "$PLATFORM" = ios ]; then
    xcrun simctl openurl "$DEVICE" "$url"
  else
    adb -s "$DEVICE" shell am start -W -a android.intent.action.VIEW -d "$url" com.joinlovera.app >/dev/null
  fi
  sleep 2
}

show() {  # deep link, wait for a marker, take the screenshot
  local url="$1" marker="$2" name="$3"
  log "$name"
  open_link "$url"
  maestro_run wait.yaml "MARKER=$marker"
  sleep 1
  shoot "$name"
  endlog
}

fresh_api

log "data: introduction phase"
python3 "$HERE/prepare_data.py" intro "$STATE"
endlog
PARTNER="$(state partner_name)"

log "launch and sign in"
launch_app
sleep 2
shoot 06-welcome
maestro_run signin.yaml "EMAIL=$(state ana_email)"
sleep 2
shoot 02-today
endlog

show "lovera://introductions/$(state intro_id)" "${PARTNER}.*" 01-introduction

log "data: journey phase"
python3 "$HERE/prepare_data.py" journey "$STATE"
endlog

show "lovera://messages/$(state conversation_id)" ".*Coffee somewhere quiet this week.*" 03-conversation
show "lovera://dates/$(state date_id)" "With ${PARTNER}" 04-date
show "lovera://safety" "Safety centre" 05-safety

ls -la "$OUT"
