#!/usr/bin/env python3
"""Put a throwaway local API into the state the store screenshots need.

Screenshot-only. This talks to an API started by `.github/workflows/store-screenshots.yml` on the
CI runner itself (`http://127.0.0.1:8000`, `MM_EXPOSE_DEV_OTP=true`, a fresh PostgreSQL), never to
a deployed environment: it refuses any other origin. Nothing in the app is mocked: the screenshots
are the release build of the real app talking to the real API, and this script only drives the
same public endpoints the API's own journey tests use (apps/api/tests/test_journey.py,
apps/web/e2e/helpers.ts).

The people are fictional first names with drawn initials for photos — no real person's likeness.

Two phases, because one screen has to be taken before the member decides:

  intro   onboard Ana, Ben and Marco, run the weekly batch, and have Ben say yes privately.
          Ana's introduction to Ben is still pending on her side, so it shows the three reasons.
  journey Ana says yes (the chat opens), they exchange messages, Ana proposes a public venue,
          Ben confirms, and Ana sets a check-in with a trusted contact.

Both phases append to a JSON state file that the capture script reads ids from.
Standard library only, plus Pillow for the drawn avatars.
"""
from __future__ import annotations

import base64
import io
import json
import sys
import time
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ORIGIN = "http://127.0.0.1:8000"
API = f"{ORIGIN}/v1"
ANA = "ana.screens@example.test"
BEN = "ben.screens@example.test"
MARCO = "marco.screens@example.test"
CONCIERGE = "concierge@example.test"  # must be in MM_STAFF_BOOTSTRAP_EMAILS on the API

ANSWERS = {
    "children": {"choice": "open", "tier": "must", "partner_values": ["want", "open"]},
    "relationship_structure": {"choice": "monogamous", "tier": "must", "partner_values": ["monogamous"]},
    "age_range": {"range": {"min": 28, "max": 45}},
    "distance": {"range": {"value": 25}},
    "marriage": {"choice": "open", "tier": "open", "partner_values": ["important", "open", "not_important"]},
    "smoking": {"choice": "never", "tier": "prefer", "partner_values": ["never", "socially"]},
    "relocation": {"choice": "maybe", "tier": "open", "partner_values": ["open", "maybe", "no"]},
    "faith": {"skip": True},
    "weekend": {"choice": "calm"},
    "weeknight_party": {"choice": "balanced"},
    "conflict": {"choice": "talk_now"},
    "contact": {"choice": "few_times_week"},
    "spontaneous_trip": {"choice": "mixed"},
    "affection": {"choice": "moderate"},
    "family": {"choice": "close"},
    "movement": {"choice": "moderate"},
    "bonus": {"choice": "balanced"},
    "career": {"choice": "balanced"},
    "drinking": {"choice": "socially", "tier": "open", "partner_values": ["never", "socially"]},
    "pets": {"choice": "none"},
    "sleep": {"choice": "flexible"},
    "readiness": {"choice": "14"},
}

PEOPLE = {
    ANA: dict(name="Ana", gender="woman", seeking=["man"], birth="1991-04-12", colour=(180, 45, 85),
              bio="Architect. Slow Sunday markets, long lunches and honest conversations about what comes next.",
              prompts=[("second_date", "A walk along the Tiber and a coffee somewhere with no music."), ("repair", "Say what I felt, then listen properly.")]),
    BEN: dict(name="Ben", gender="man", seeking=["woman"], birth="1989-02-02", colour=(46, 98, 120),
              bio="Teacher, amateur cook, terrible at keeping plants alive. Looking for something that lasts.",
              prompts=[("second_date", "Cooking together. I bring the pasta, you judge it."), ("repair", "Ask what the other person needed.")]),
    MARCO: dict(name="Marco", gender="man", seeking=["woman"], birth="1987-09-21", colour=(120, 86, 40),
                bio="Translator. Weekend cyclist, weekday reader, always on time.",
                prompts=[("second_date", "A small exhibition and a long dinner after."), ("repair", "Take a breath, then come back to it.")]),
}


def call(method: str, path: str, token: str | None = None, body: dict | None = None, headers: dict | None = None) -> dict:
    url = f"{API}{path}"
    if not url.startswith(ORIGIN + "/"):
        raise SystemExit(f"refusing to call {url}: this script only talks to the local CI API")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Content-Type", "application/json")
    if token:
        req.add_header("Authorization", f"Bearer {token}")
    for k, v in (headers or {}).items():
        req.add_header(k, v)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            raw = r.read()
    except urllib.error.HTTPError as e:
        raise SystemExit(f"{method} {path} -> {e.code}: {e.read().decode(errors='replace')[:800]}")
    return json.loads(raw) if raw else {}


def sign_in(email: str) -> dict:
    start = call("POST", "/auth/start", body={"email": email})
    if not start.get("dev_code"):
        raise SystemExit("the API did not expose a dev code: MM_EXPOSE_DEV_OTP must be true on the CI API")
    tok = call("POST", "/auth/verify", body={"challenge_id": start["challenge_id"], "code": start["dev_code"], "device_id": "store-screens"})
    me = call("GET", "/me", token=tok["access_token"])
    return {"email": email, "token": tok["access_token"], "id": me["id"]}


def avatar(initial: str, colour: tuple[int, int, int]) -> str:
    """An illustrated placeholder: a flat colour field with the initial. Not a photo of anyone."""
    from PIL import Image, ImageDraw, ImageFont

    img = Image.new("RGB", (600, 750), colour)
    d = ImageDraw.Draw(img)
    light = tuple(min(255, c + 70) for c in colour)
    d.ellipse((150, 140, 450, 440), fill=light)
    d.rounded_rectangle((90, 470, 510, 820), radius=180, fill=light)
    font = None
    for path in ("/System/Library/Fonts/Supplemental/Arial Bold.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", "/Library/Fonts/Arial Bold.ttf"):
        try:
            font = ImageFont.truetype(path, 170)
            break
        except OSError:
            continue
    d.text((300, 290), initial, fill=colour, font=font or ImageFont.load_default(), anchor="mm")
    buf = io.BytesIO()
    img.save(buf, "PNG", optimize=True)
    return "data:image/png;base64," + base64.b64encode(buf.getvalue()).decode()


def onboard(email: str) -> dict:
    p = PEOPLE[email]
    a = sign_in(email)
    t = a["token"]
    call("POST", "/me/adult-consent", t, {"birth_date": p["birth"], "accept_terms": True, "accept_privacy": True, "accept_community": True, "ai_processing_consent": True})
    ref = call("POST", "/verification/sessions", t)["session"]["provider_ref"]
    call("POST", "/verification/sandbox/complete", t, {"provider_ref": ref, "outcome": "verified"})
    call("POST", "/me/intent", t, {"intent": "long_term", "home_city_id": "rome", "home_zone_id": "rome:ostia", "gender": p["gender"], "seeking": p["seeking"], "max_distance_km": 25})
    state = call("POST", "/blueprint/sessions", t, {"mode": "initial"})
    for _ in range(40):
        q = state.get("next_question")
        if not q:
            break
        state = call("POST", f"/blueprint/sessions/{state['session_id']}/answers", t, {"question_key": q["key"], **ANSWERS.get(q["key"], {"skip": True})})
    call("POST", "/blueprint/confirm", t, {"session_id": state["session_id"]})
    call("PATCH", "/profile", t, {"display_name": p["name"], "bio": p["bio"], "languages": ["en", "it"], "prompts": [{"key": k, "answer": v} for k, v in p["prompts"]]})
    data_url = avatar(p["name"][0], p["colour"])
    size = len(base64.b64decode(data_url.split(",", 1)[1]))
    media = call("POST", "/profile/media", t, {"type": "photo", "content_type": "image/png", "size_bytes": size, "alt_text": f"Illustrated placeholder for {p['name']}"})
    call("POST", f"/profile/media/{media['media']['id']}/complete", t, {"data_url": data_url})
    call("PUT", "/availability", t, {"recurring_windows": [{"weekday": 3, "start": "18:00", "end": "22:00"}, {"weekday": 5, "start": "10:00", "end": "16:00"}], "date_styles": ["coffee", "walk"], "date_ready": True})
    # Sandbox payment, so the batch may offer more than one introduction a week.
    co = call("POST", "/subscriptions/checkout", t, {"plan": "pro"}, {"Idempotency-Key": str(uuid.uuid4())})
    call("POST", "/subscriptions/sandbox/pay", t, {"checkout_ref": co["provider_ref"], "outcome": "paid"})
    return a


def intro_with(actor: dict, other_id: str) -> dict | None:
    for i in call("GET", "/introductions", actor["token"]).get("current", []):
        if (i.get("profile") or {}).get("member_id") == other_id:
            return i
    return None


def phase_intro(state: dict) -> None:
    ana, ben, marco = onboard(ANA), onboard(BEN), onboard(MARCO)
    concierge = sign_in(CONCIERGE)
    run = call("POST", "/admin/matching/runs", concierge["token"], {"market_id": "rome", "auto_publish": True})
    print("batch:", json.dumps({k: run.get(k) for k in ("id", "allocation_count")}))
    intro = intro_with(ana, ben["id"]) or intro_with(ana, marco["id"])
    if not intro:
        raise SystemExit("the batch produced no introduction for Ana; see the batch output above")
    partner = ben if (intro.get("profile") or {}).get("member_id") == ben["id"] else marco
    # The partner says yes first. Ana's side still shows the pending introduction with its reasons.
    theirs = intro_with(partner, ana["id"])
    call("POST", f"/introductions/{theirs['id']}/decision", partner["token"], {"decision": "accept"}, {"Idempotency-Key": str(uuid.uuid4())})
    state.update(ana_email=ANA, intro_id=intro["id"], partner_email=partner["email"], partner_name=PEOPLE[partner["email"]]["name"])


def phase_journey(state: dict) -> None:
    ana, partner = sign_in(ANA), sign_in(state["partner_email"])
    r = call("POST", f"/introductions/{state['intro_id']}/decision", ana["token"], {"decision": "accept"}, {"Idempotency-Key": str(uuid.uuid4())})
    conv = r.get("conversation_id") or call("GET", "/conversations", ana["token"])["items"][0]["id"]
    name = state["partner_name"]
    lines = [
        (partner, f"Hi Ana! The matchmaker says we both like slow Saturdays. Is that true or is it the algorithm being generous?"),
        (ana, f"Very true. Market in the morning, nothing planned after. You?"),
        (partner, "Same, plus a long walk if the weather holds. Coffee somewhere quiet this week?"),
        (ana, "I'd like that. I'll suggest a place near the sea."),
    ]
    for who, text in lines:
        call("POST", f"/conversations/{conv}/messages", who["token"], {"client_message_id": str(uuid.uuid4()), "text": text})
        time.sleep(0.3)
    plan = call("POST", "/date-plans", ana["token"], {"conversation_id": conv})
    overlaps = call("GET", f"/date-plans/{plan['id']}/overlaps", ana["token"])["items"]
    venues = call("GET", f"/date-plans/{plan['id']}/venues", ana["token"])["items"]
    if not overlaps or not venues:
        raise SystemExit(f"no overlapping window ({len(overlaps)}) or venue ({len(venues)}) for the date plan")
    p = call("POST", f"/date-plans/{plan['id']}/proposals", ana["token"], {"starts_at": overlaps[0]["starts_at"], "duration_minutes": 90, "venue_id": venues[0]["id"], "date_style": "coffee"}, {"If-Match": str(plan["version"])})
    version = p.get("version", plan["version"] + 1)
    call("POST", f"/date-plans/{plan['id']}/respond", partner["token"], {"action": "accept"}, {"If-Match": str(version)})
    call("POST", f"/date-plans/{plan['id']}/check-in", ana["token"], {"trusted_contact_name": "Giulia", "trusted_contact_channel": "+39 333 000 0000", "share_scope": "plan_and_checkin"})
    state.update(conversation_id=conv, date_id=plan["id"], partner_name=name)


def main() -> None:
    if len(sys.argv) != 3 or sys.argv[1] not in ("intro", "journey"):
        raise SystemExit("usage: prepare_data.py intro|journey STATE.json")
    path = Path(sys.argv[2])
    state = json.loads(path.read_text()) if path.exists() else {}
    for _ in range(60):
        try:
            urllib.request.urlopen(f"{ORIGIN}/healthz", timeout=5)
            break
        except Exception:
            time.sleep(2)
    (phase_intro if sys.argv[1] == "intro" else phase_journey)(state)
    path.write_text(json.dumps(state, indent=2))
    print(json.dumps(state, indent=2))


if __name__ == "__main__":
    main()
