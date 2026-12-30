"""The simulated checkout is for local work only, and only for the member's own checkout."""
import uuid

import pytest

from app.core.config import Settings
from app.main import check_production_secrets
from tests.conftest import Actor, unique_email


def _member(client, prefix):
    a = Actor(client, unique_email(prefix))
    a.sign_in()
    return a


def _checkout(actor):
    r = actor.post("/subscriptions/checkout", json={"plan": "pro", "cadence": "monthly"}, headers={"Idempotency-Key": str(uuid.uuid4())})
    assert r.status_code == 200, r.text
    return r.json()["provider_ref"]


def test_cannot_pay_somebody_elses_checkout(client):
    owner, other = _member(client, "pay-owner"), _member(client, "pay-other")
    ref = _checkout(owner)
    r = other.post("/subscriptions/sandbox/pay", json={"checkout_ref": ref, "outcome": "paid"})
    assert r.status_code == 404, r.text


def test_sandbox_pay_is_closed_on_staging(client, monkeypatch):
    a = _member(client, "pay-staging")
    ref = _checkout(a)
    staging = Settings(env="staging", payments_provider="sandbox")
    monkeypatch.setattr("app.modules.billing.router.get_settings", lambda: staging)
    r = a.post("/subscriptions/sandbox/pay", json={"checkout_ref": ref, "outcome": "paid"})
    assert r.status_code == 404, r.text


@pytest.mark.parametrize("field", ("secret_key", "identity_webhook_secret", "payments_webhook_secret"))
def test_staging_refuses_committed_default_secrets(monkeypatch, field):
    values = {name: "test-only-private-signing-value-123456789" for name in ("secret_key", "identity_webhook_secret", "payments_webhook_secret")}
    values.pop(field)
    monkeypatch.setattr("app.main.get_settings", lambda: Settings(env="staging", **values))
    with pytest.raises(RuntimeError, match=f"MM_{field.upper()}"):
        check_production_secrets()
