"""A sign-in challenge takes five guesses, and the count survives the failed requests."""
from tests.conftest import unique_email


def test_wrong_codes_are_counted_and_the_sixth_try_is_refused(client):
    start = client.post("/v1/auth/start", json={"email": unique_email("otp-attempts")})
    assert start.status_code == 200, start.text
    body = start.json()
    wrong = "000000" if body["dev_code"] != "000000" else "111111"
    for _ in range(5):
        r = client.post("/v1/auth/verify", json={"challenge_id": body["challenge_id"], "code": wrong, "device_id": "t"})
        assert r.status_code == 422, r.text
    # Even the right code is refused now: the five wrong guesses were kept, not rolled back.
    r = client.post("/v1/auth/verify", json={"challenge_id": body["challenge_id"], "code": body["dev_code"], "device_id": "t"})
    assert r.status_code == 429, r.text
    assert r.json()["error"]["code"] == "RATE_LIMITED"


def test_right_code_still_works_after_a_few_wrong_ones(client):
    start = client.post("/v1/auth/start", json={"email": unique_email("otp-retry")})
    body = start.json()
    wrong = "000000" if body["dev_code"] != "000000" else "111111"
    for _ in range(2):
        assert client.post("/v1/auth/verify", json={"challenge_id": body["challenge_id"], "code": wrong, "device_id": "t"}).status_code == 422
    r = client.post("/v1/auth/verify", json={"challenge_id": body["challenge_id"], "code": body["dev_code"], "device_id": "t"})
    assert r.status_code == 200, r.text
