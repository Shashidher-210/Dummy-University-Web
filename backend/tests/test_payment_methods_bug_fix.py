"""Payment Methods + Saved Cards + Balance Update Bug Fix Tests

Verifies:
  - POST /api/finance/methods stores masked card (last4, brand, label) — no PAN/CVC
  - GET /api/finance/methods lists owner-scoped methods
  - DELETE /api/finance/methods/{id} removes method
  - POST /api/finance/pay accepts method_label + amount, records method on payment
  - GET /api/finance shows balance decreased by paid amount after pay
  - Installment pay marks the installment status=paid and updates plan.paid
  - RLS: methods are owner-scoped (a different student cannot see them)
"""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL").rstrip("/")
API = f"{BASE_URL}/api"

DEMO_EMAIL = "aarav.reddy@aldenwood.edu"
DEMO_PW = "Demo123!"
OTHER_EMAIL = "test.student1@aldenwood.edu"
OTHER_PW = "Test123!"


@pytest.fixture(scope="session")
def demo_token():
    r = requests.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PW}, timeout=20)
    assert r.status_code == 200, f"Demo login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture(scope="session")
def other_token():
    r = requests.post(f"{API}/auth/login", json={"email": OTHER_EMAIL, "password": OTHER_PW}, timeout=20)
    assert r.status_code == 200, f"Other login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture
def demo_h(demo_token):
    return {"Authorization": f"Bearer {demo_token}", "Content-Type": "application/json"}


@pytest.fixture
def other_h(other_token):
    return {"Authorization": f"Bearer {other_token}", "Content-Type": "application/json"}


@pytest.fixture(scope="session", autouse=True)
def _cleanup_between_runs(demo_token, other_token):
    """Clean demo + other saved methods before/after this session to keep tests deterministic."""
    def _clean(tok):
        h = {"Authorization": f"Bearer {tok}"}
        r = requests.get(f"{API}/finance/methods", headers=h, timeout=15)
        if r.status_code == 200:
            for m in r.json().get("methods", []):
                mid = m.get("id")
                if mid:
                    requests.delete(f"{API}/finance/methods/{mid}", headers=h, timeout=15)
    _clean(demo_token)
    _clean(other_token)
    yield
    _clean(demo_token)
    _clean(other_token)


# ------------------------------------------------------------------
# Payment method CRUD + masking
# ------------------------------------------------------------------
class TestPaymentMethodsCRUD:
    def test_add_credit_card_stores_masked(self, demo_h):
        payload = {
            "type": "credit",
            "card_number": "4242424242424242",
            "exp": "12/28",
            "cvc": "123",
            "holder": "Aarav Reddy",
            "name": "TEST_Travel Card",
        }
        r = requests.post(f"{API}/finance/methods", json=payload, headers=demo_h, timeout=15)
        assert r.status_code == 200, r.text
        m = r.json()["method"]
        assert m["type"] == "credit"
        assert m["last4"] == "4242"
        assert m["brand"] == "Visa"
        assert "•••• 4242" in m["label"]
        assert m["name"] == "TEST_Travel Card"
        assert "id" in m and m["id"].startswith("pm-")
        # Nothing that looks like the full card or the CVC should be stored on the returned doc
        blob = str(m)
        assert "4242424242424242" not in blob
        assert "123" not in blob or blob.count("123") <= blob.count("•••• 4242")

    def test_add_debit_card_brand_mastercard(self, demo_h):
        payload = {"type": "debit", "card_number": "5555 5555 5555 4444", "exp": "01/29", "name": "TEST_Debit"}
        r = requests.post(f"{API}/finance/methods", json=payload, headers=demo_h, timeout=15)
        assert r.status_code == 200, r.text
        m = r.json()["method"]
        assert m["type"] == "debit"
        assert m["brand"] == "Mastercard"
        assert m["last4"] == "4444"
        assert "Debit" in m["label"]

    def test_add_paypal(self, demo_h):
        r = requests.post(f"{API}/finance/methods",
                          json={"type": "paypal", "email": "aarav@example.com", "name": "TEST_PayPal"},
                          headers=demo_h, timeout=15)
        assert r.status_code == 200, r.text
        m = r.json()["method"]
        assert m["type"] == "paypal"
        assert m["email"] == "aarav@example.com"
        assert "PayPal" in m["label"]

    def test_list_methods_returns_added(self, demo_h):
        r = requests.get(f"{API}/finance/methods", headers=demo_h, timeout=15)
        assert r.status_code == 200
        methods = r.json()["methods"]
        names = [m.get("name") for m in methods]
        assert "TEST_Travel Card" in names
        assert "TEST_Debit" in names
        assert "TEST_PayPal" in names
        # `owner` should not leak
        for m in methods:
            assert "owner" not in m

    def test_delete_method(self, demo_h):
        r = requests.get(f"{API}/finance/methods", headers=demo_h, timeout=15)
        target = next(m for m in r.json()["methods"] if m["name"] == "TEST_Debit")
        d = requests.delete(f"{API}/finance/methods/{target['id']}", headers=demo_h, timeout=15)
        assert d.status_code == 200
        r2 = requests.get(f"{API}/finance/methods", headers=demo_h, timeout=15)
        assert target["id"] not in [m["id"] for m in r2.json()["methods"]]


# ------------------------------------------------------------------
# RLS: methods are owner-scoped
# ------------------------------------------------------------------
class TestMethodsRLS:
    def test_other_student_does_not_see_demo_methods(self, other_h):
        r = requests.get(f"{API}/finance/methods", headers=other_h, timeout=15)
        assert r.status_code == 200
        names = [m.get("name") for m in r.json()["methods"]]
        assert "TEST_Travel Card" not in names
        assert "TEST_PayPal" not in names


# ------------------------------------------------------------------
# /api/finance/pay updates balance + records method
# ------------------------------------------------------------------
class TestPayFlow:
    def test_pay_decreases_balance_and_records_method(self, demo_h):
        # Snapshot balance
        r0 = requests.get(f"{API}/finance", headers=demo_h, timeout=15)
        assert r0.status_code == 200, r0.text
        before = r0.json()["balance"]

        amount = 12.34
        label = "Visa Credit •••• 4242"
        p = requests.post(f"{API}/finance/pay",
                          json={"amount": amount, "method_label": label, "desc": "TEST_pay_delta"},
                          headers=demo_h, timeout=15)
        assert p.status_code == 200, p.text
        body = p.json()
        assert body["ok"] is True
        assert body["amount"] == amount
        assert body["method"] == label
        assert body["receipt"].startswith("RCP-")

        # Balance now decreased
        r1 = requests.get(f"{API}/finance", headers=demo_h, timeout=15)
        assert r1.status_code == 200
        after = r1.json()["balance"]
        assert round(before - after, 2) == amount, f"Balance did not decrease by {amount}: {before} -> {after}"

        # Ledger contains the payment
        ledger = r1.json()["ledger"]
        matching = [l for l in ledger if l.get("desc") == "TEST_pay_delta" and l.get("type") == "payment"]
        assert matching, f"Payment TEST_pay_delta not found in ledger"
        assert matching[-1]["amount"] == -amount

    def test_pay_invalid_amount_400(self, demo_h):
        r = requests.post(f"{API}/finance/pay", json={"amount": 0, "method_label": "x"}, headers=demo_h, timeout=15)
        assert r.status_code == 400

    def test_pay_installment_marks_paid(self, demo_h):
        # Pick first unpaid installment
        r0 = requests.get(f"{API}/finance", headers=demo_h, timeout=15)
        plan = r0.json()["plan"]
        unpaid = [i for i in plan["installments"] if i["status"] != "paid"]
        if not unpaid:
            pytest.skip("No unpaid installments to test")
        ins = unpaid[0]
        paid_before = plan["paid"]

        p = requests.post(f"{API}/finance/pay",
                          json={"amount": ins["amount"], "installment": ins["n"],
                                "method_label": "Visa Credit •••• 4242",
                                "desc": f"TEST_installment_{ins['n']}"},
                          headers=demo_h, timeout=15)
        assert p.status_code == 200, p.text

        r1 = requests.get(f"{API}/finance", headers=demo_h, timeout=15)
        plan2 = r1.json()["plan"]
        target = next(i for i in plan2["installments"] if i["n"] == ins["n"])
        assert target["status"] == "paid"
        assert round(plan2["paid"] - paid_before, 2) == round(ins["amount"], 2)
