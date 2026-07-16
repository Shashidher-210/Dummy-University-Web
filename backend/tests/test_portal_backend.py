"""Aldenwood Portal Backend Tests
Covers auth, dashboard, LMS, registration, records, mail, appointments,
international, finance, tickets, forms, library, career, campus, directory,
notifications, global search, and RLS gating for non-demo accounts.
"""
import os
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://requirements-4.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

DEMO_EMAIL = "aarav.reddy@aldenwood.edu"
DEMO_PW = "Demo123!"
TEST_EMAIL = "test.student1@aldenwood.edu"
TEST_PW = "Test123!"


# -----------------------------
# Fixtures
# -----------------------------
@pytest.fixture(scope="session")
def demo_token():
    r = requests.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PW}, timeout=20)
    assert r.status_code == 200, f"Demo login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture(scope="session")
def test_token():
    r = requests.post(f"{API}/auth/login", json={"email": TEST_EMAIL, "password": TEST_PW}, timeout=20)
    assert r.status_code == 200, f"Test student login failed: {r.status_code} {r.text}"
    return r.json()["token"]


@pytest.fixture
def demo_h(demo_token):
    return {"Authorization": f"Bearer {demo_token}", "Content-Type": "application/json"}


@pytest.fixture
def test_h(test_token):
    return {"Authorization": f"Bearer {test_token}", "Content-Type": "application/json"}


# -----------------------------
# Auth tests
# -----------------------------
class TestAuth:
    def test_login_demo_success(self):
        r = requests.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PW})
        assert r.status_code == 200
        d = r.json()
        assert "token" in d and d["user"]["is_demo"] is True
        assert d["user"]["email"] == DEMO_EMAIL

    def test_login_wrong_password(self):
        r = requests.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": "wrong!"})
        assert r.status_code == 401

    def test_me_no_token(self):
        r = requests.get(f"{API}/auth/me")
        assert r.status_code == 401

    def test_me_with_token(self, demo_h):
        r = requests.get(f"{API}/auth/me", headers=demo_h)
        assert r.status_code == 200
        assert r.json()["email"] == DEMO_EMAIL

    def test_register_new_user_then_login(self):
        import uuid as _u
        email = f"TEST_new_{_u.uuid4().hex[:8]}@aldenwood.edu"
        r = requests.post(f"{API}/auth/register", json={"email": email, "password": "Passw0rd!", "name": "New Test"})
        assert r.status_code == 200
        data = r.json()
        assert "token" in data
        # duplicate should 400
        r2 = requests.post(f"{API}/auth/register", json={"email": email, "password": "Passw0rd!"})
        assert r2.status_code == 400

    def test_config_public(self):
        r = requests.get(f"{API}/config")
        # config uses no auth wrapping; should be 200
        assert r.status_code == 200
        assert r.json()["university"]["short"] == "Aldenwood"


# -----------------------------
# Dashboard / profile (demo only)
# -----------------------------
class TestDashboardProfile:
    def test_dashboard_demo(self, demo_h):
        r = requests.get(f"{API}/dashboard", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert len(d["courses"]) >= 1
        assert d["term_progress"]["term"] == "Fall 2026"
        assert d["advisor"]["name"] == "Dr. Elena Marsh"

    def test_dashboard_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/dashboard", headers=test_h)
        assert r.status_code == 200
        d = r.json()
        assert d.get("empty") is True
        assert d["courses"] == []
        assert d["advisor"] is None

    def test_profile_demo(self, demo_h):
        r = requests.get(f"{API}/profile", headers=demo_h)
        assert r.status_code == 200
        assert r.json()["profile"]["legal_name"] == "Aarav Reddy"

    def test_profile_non_demo_404(self, test_h):
        r = requests.get(f"{API}/profile", headers=test_h)
        assert r.status_code == 404

    def test_profile_update_persists(self, demo_h):
        new_phone = "(555) 999-1234"
        r = requests.put(f"{API}/profile", headers=demo_h, json={"phone": new_phone})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/profile", headers=demo_h)
        assert r2.json()["profile"]["phone"] == new_phone


# -----------------------------
# LMS
# -----------------------------
class TestLMS:
    def test_list_courses_demo(self, demo_h):
        r = requests.get(f"{API}/courses", headers=demo_h)
        assert r.status_code == 200
        assert len(r.json()["courses"]) == 6

    def test_list_courses_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/courses", headers=test_h)
        assert r.status_code == 200
        assert r.json()["courses"] == []

    def test_course_detail_c1(self, demo_h):
        r = requests.get(f"{API}/courses/c1", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert d["course"]["code"] == "ITEC 6100"
        assert len(d["assignments"]) >= 1

    def test_course_detail_404(self, demo_h):
        r = requests.get(f"{API}/courses/xxxx", headers=demo_h)
        assert r.status_code == 404

    def test_complete_module_persists(self, demo_h):
        # mark m3 in c1 complete
        r = requests.post(f"{API}/courses/c1/module/m3/complete", headers=demo_h, json={})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/courses/c1", headers=demo_h)
        modules = r2.json()["course"]["modules"]
        m3 = next(m for m in modules if m["id"] == "m3")
        assert m3["done"] is True

    def test_submit_assignment_persists(self, demo_h):
        r = requests.post(f"{API}/assignments/a1/submit", headers=demo_h,
                          json={"filename": "TEST_zt.pdf", "text": "test submission"})
        assert r.status_code == 200
        assert r.json()["submission"]["status"] == "submitted"
        # verify persistence
        r2 = requests.get(f"{API}/courses/c1", headers=demo_h)
        subs = r2.json()["submissions"]
        assert any(s["assignment_id"] == "a1" and s["filename"] == "TEST_zt.pdf" for s in subs)

    def test_quiz_attempt_returns_score(self, demo_h):
        answers = {"qq1": 1, "qq2": 0, "qq3": 3, "qq4": 1}
        r = requests.post(f"{API}/quizzes/q1/attempt", headers=demo_h, json={"answers": answers})
        assert r.status_code == 200
        d = r.json()
        assert d["correct"] == 4 and d["total"] == 4 and d["score"] == 20

    def test_discussion_post_persists(self, demo_h):
        body = "TEST_discussion_reply_" + os.urandom(3).hex()
        r = requests.post(f"{API}/discussions/d1/post", headers=demo_h, json={"body": body})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/courses/c1", headers=demo_h)
        assert any(p["body"] == body for p in r2.json()["extra_posts"])


# -----------------------------
# Registration
# -----------------------------
class TestRegistration:
    def test_registration_has_hold_and_catalog(self, demo_h):
        r = requests.get(f"{API}/registration", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert len(d["catalog"]) >= 6
        assert any(h["type"] == "Advising Hold" for h in d["holds"])

    def test_cart_add_and_register_eligible(self, demo_h):
        # cleanup any previous
        requests.post(f"{API}/registration/drop", headers=demo_h, json={"section_id": "s6"})
        r = requests.post(f"{API}/registration/cart", headers=demo_h, json={"section_id": "s6"})
        # If already in cart, it returns 400 — reset by removing then re-adding
        if r.status_code == 400:
            requests.post(f"{API}/registration/cart/remove", headers=demo_h, json={"section_id": "s6"})
            r = requests.post(f"{API}/registration/cart", headers=demo_h, json={"section_id": "s6"})
        assert r.status_code == 200

        r2 = requests.post(f"{API}/registration/register", headers=demo_h, json={"section_id": "s6"})
        assert r2.status_code == 200
        assert r2.json()["status"] == "registered"

        r3 = requests.get(f"{API}/registration", headers=demo_h)
        assert any(x["id"] == "s6" and x["reg_status"] == "registered" for x in r3.json()["registered"])

    def test_register_full_goes_waitlist(self, demo_h):
        r = requests.post(f"{API}/registration/register", headers=demo_h, json={"section_id": "s2"})
        assert r.status_code == 200
        assert r.json()["status"] == "waitlisted"

    def test_drop_registration(self, demo_h):
        # ensure s6 registered
        requests.post(f"{API}/registration/register", headers=demo_h, json={"section_id": "s6"})
        r = requests.post(f"{API}/registration/drop", headers=demo_h, json={"section_id": "s6"})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/registration", headers=demo_h)
        assert not any(x["id"] == "s6" for x in r2.json()["registered"])

    def test_time_conflict_detected(self, demo_h):
        # Clean cart first
        for sid in ["s1", "s4"]:
            requests.post(f"{API}/registration/cart/remove", headers=demo_h, json={"section_id": sid})
        r1 = requests.post(f"{API}/registration/cart", headers=demo_h, json={"section_id": "s1"})
        assert r1.status_code == 200
        r2 = requests.post(f"{API}/registration/cart", headers=demo_h, json={"section_id": "s4"})
        assert r2.status_code == 200
        assert r2.json().get("conflict") and "conflict" in r2.json()["conflict"].lower()

    def test_registration_non_demo_no_hold(self, test_h):
        r = requests.get(f"{API}/registration", headers=test_h)
        assert r.status_code == 200
        assert r.json()["holds"] == []


# -----------------------------
# Records
# -----------------------------
class TestRecords:
    def test_records_demo(self, demo_h):
        r = requests.get(f"{API}/records", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert d["degree"]["total_required"] == 36
        assert len(d["term_grades"]) >= 2
        assert len(d["calendar"]) >= 5

    def test_records_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/records", headers=test_h)
        assert r.status_code == 200
        assert r.json().get("empty") is True


# -----------------------------
# Mail
# -----------------------------
class TestMail:
    def test_mail_inbox_demo(self, demo_h):
        r = requests.get(f"{API}/mail?folder=inbox", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert len(d["mail"]) >= 1
        assert isinstance(d["unread"], int)

    def test_mail_send_and_appears_in_sent(self, demo_h):
        r = requests.post(f"{API}/mail/send", headers=demo_h,
                          json={"to": "elena.marsh@aldenwood.edu", "subject": "TEST_send", "body": "Hi"})
        assert r.status_code == 200
        mid = r.json()["id"]
        r2 = requests.get(f"{API}/mail?folder=sent", headers=demo_h)
        assert any(m["id"] == mid for m in r2.json()["mail"])

    def test_mail_star_and_trash(self, demo_h):
        r = requests.post(f"{API}/mail/ml2/action", headers=demo_h, json={"starred": True, "read": True})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/mail?folder=inbox", headers=demo_h)
        item = next(m for m in r2.json()["mail"] if m["id"] == "ml2")
        assert item["starred"] is True

    def test_mail_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/mail?folder=inbox", headers=test_h)
        assert r.status_code == 200
        assert r.json()["mail"] == []
        assert r.json()["unread"] == 0


# -----------------------------
# Appointments
# -----------------------------
class TestAppointments:
    def test_book_and_cancel_appointment(self, demo_h):
        r = requests.post(f"{API}/appointments/book", headers=demo_h,
                          json={"with": "Dr. Elena Marsh", "type": "Advising",
                                "date": "2026-11-15T14:00:00", "format": "In-Person",
                                "location": "Whitfield 410", "reason": "TEST_booking"})
        assert r.status_code == 200
        apid = r.json()["id"]
        assert apid.startswith("uap-")
        r2 = requests.get(f"{API}/appointments", headers=demo_h)
        assert any(a["id"] == apid for a in r2.json()["appointments"])
        r3 = requests.post(f"{API}/appointments/{apid}/cancel", headers=demo_h)
        assert r3.status_code == 200
        r4 = requests.get(f"{API}/appointments", headers=demo_h)
        found = next(a for a in r4.json()["appointments"] if a["id"] == apid)
        assert found["status"] == "cancelled"

    def test_appointments_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/appointments", headers=test_h)
        assert r.status_code == 200
        assert r.json()["appointments"] == []


# -----------------------------
# International
# -----------------------------
class TestInternational:
    def test_intl_demo(self, demo_h):
        r = requests.get(f"{API}/international", headers=demo_h)
        assert r.status_code == 200
        assert r.json()["profile"]["visa_type"] == "F-1"

    def test_intl_submit_request(self, demo_h):
        r = requests.post(f"{API}/international/request", headers=demo_h,
                          json={"type": "Travel Signature Request", "note": "TEST_intl"})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/international", headers=demo_h)
        assert any(x["type"] == "Travel Signature Request" and x["note"] == "TEST_intl"
                   for x in r2.json()["requests"])

    def test_intl_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/international", headers=test_h)
        assert r.status_code == 200
        assert r.json().get("empty") is True


# -----------------------------
# Finance
# -----------------------------
class TestFinance:
    def test_finance_demo_ledger(self, demo_h):
        r = requests.get(f"{API}/finance", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert d["balance"] >= 0
        assert len(d["ledger"]) >= 5
        assert d["plan"]["name"].startswith("Fall")

    def test_payment_reduces_balance(self, demo_h):
        before = requests.get(f"{API}/finance", headers=demo_h).json()["balance"]
        r = requests.post(f"{API}/finance/pay", headers=demo_h,
                          json={"amount": 100.00, "desc": "TEST_payment"})
        assert r.status_code == 200
        assert r.json()["receipt"].startswith("RCP-")
        after = requests.get(f"{API}/finance", headers=demo_h).json()["balance"]
        assert round(before - after, 2) == 100.00

    def test_pay_installment_marks_paid(self, demo_h):
        r = requests.post(f"{API}/finance/pay", headers=demo_h,
                          json={"amount": 1200.00, "desc": "TEST_install2", "installment": 2})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/finance", headers=demo_h).json()
        inst2 = next(i for i in r2["plan"]["installments"] if i["n"] == 2)
        assert inst2["status"] == "paid"

    def test_finance_non_demo_empty(self, test_h):
        r = requests.get(f"{API}/finance", headers=test_h)
        assert r.status_code == 200
        assert r.json().get("empty") is True


# -----------------------------
# Support tickets
# -----------------------------
class TestSupport:
    def test_create_ticket_and_comment(self, demo_h):
        r = requests.post(f"{API}/tickets", headers=demo_h,
                          json={"subject": "TEST_ticket", "category": "LMS",
                                "urgency": "Medium", "description": "test bug"})
        assert r.status_code == 200
        tid = r.json()["id"]
        assert tid.startswith("TCK-")
        rc = requests.post(f"{API}/tickets/{tid}/comment", headers=demo_h,
                           json={"body": "TEST_comment"})
        assert rc.status_code == 200
        r2 = requests.get(f"{API}/tickets", headers=demo_h)
        tk = next(t for t in r2.json()["tickets"] if t["id"] == tid)
        assert any(c["body"] == "TEST_comment" for c in tk.get("comments", []))


# -----------------------------
# Forms
# -----------------------------
class TestForms:
    def test_forms_list(self, demo_h):
        r = requests.get(f"{API}/forms", headers=demo_h)
        assert r.status_code == 200
        assert len(r.json()["forms"]) >= 10

    def test_forms_submit(self, demo_h):
        r = requests.post(f"{API}/forms/submit", headers=demo_h,
                          json={"form": "Enrollment Verification", "category": "Registrar",
                                "note": "TEST_form"})
        assert r.status_code == 200
        rid = r.json()["id"]
        r2 = requests.get(f"{API}/forms", headers=demo_h)
        assert any(x["id"] == rid for x in r2.json()["requests"])


# -----------------------------
# Library
# -----------------------------
class TestLibrary:
    def test_library_demo(self, demo_h):
        r = requests.get(f"{API}/library", headers=demo_h)
        assert r.status_code == 200
        assert len(r.json()["loans"]) >= 1

    def test_renew_loan_updates_due(self, demo_h):
        r = requests.post(f"{API}/library/renew", headers=demo_h, json={"loan_id": "loan1"})
        assert r.status_code == 200
        new_due = r.json()["new_due"]
        r2 = requests.get(f"{API}/library", headers=demo_h)
        loan1 = next(l for l in r2.json()["loans"] if l["id"] == "loan1")
        assert loan1["due"] == new_due


# -----------------------------
# Career
# -----------------------------
class TestCareer:
    def test_save_and_apply_job(self, demo_h):
        r = requests.post(f"{API}/career/save", headers=demo_h, json={"job_id": "job2"})
        assert r.status_code == 200
        ra = requests.post(f"{API}/career/apply", headers=demo_h,
                           json={"job": "TEST_Cloud Engineer", "employer": "TEST_Northwind"})
        assert ra.status_code == 200
        r2 = requests.get(f"{API}/career", headers=demo_h)
        d = r2.json()
        assert "job2" in d["saved"]
        assert any(a["job"] == "TEST_Cloud Engineer" for a in d["applications"])


# -----------------------------
# Campus
# -----------------------------
class TestCampus:
    def test_register_for_event(self, demo_h):
        r = requests.post(f"{API}/campus/event/register", headers=demo_h, json={"event_id": "ev2"})
        assert r.status_code == 200
        r2 = requests.get(f"{API}/campus", headers=demo_h)
        assert "ev2" in r2.json()["registered_events"]

    def test_campus_non_demo_no_housing(self, test_h):
        r = requests.get(f"{API}/campus", headers=test_h)
        assert r.status_code == 200
        assert r.json()["housing"] is None


# -----------------------------
# Directory / Search / Notifications
# -----------------------------
class TestDirectorySearchNotif:
    def test_directory_list(self, demo_h):
        r = requests.get(f"{API}/directory", headers=demo_h)
        assert r.status_code == 200
        assert len(r.json()["staff"]) >= 10

    def test_global_search_itec(self, demo_h):
        r = requests.get(f"{API}/search?q=ITEC", headers=demo_h)
        assert r.status_code == 200
        res = r.json()["results"]
        assert "courses" in res and len(res["courses"]) >= 1

    def test_global_search_marsh(self, demo_h):
        r = requests.get(f"{API}/search?q=Marsh", headers=demo_h)
        assert r.status_code == 200
        res = r.json()["results"]
        assert "people" in res and any("Marsh" in p["label"] for p in res["people"])

    def test_notifications_and_mark_read(self, demo_h):
        r = requests.get(f"{API}/notifications", headers=demo_h)
        assert r.status_code == 200
        d = r.json()
        assert len(d["notifications"]) >= 1
        # Loop-mark to handle any new notifications created in parallel by other tests
        for _ in range(3):
            cur = requests.get(f"{API}/notifications", headers=demo_h).json()
            ids = [n["id"] for n in cur["notifications"] if not n["read"]]
            if not ids:
                break
            rr = requests.post(f"{API}/notifications/read", headers=demo_h, json={"ids": ids})
            assert rr.status_code == 200
        final = requests.get(f"{API}/notifications", headers=demo_h).json()
        assert final["unread"] == 0


# -----------------------------
# RLS: cross-account leakage checks
# -----------------------------
class TestRLS:
    def test_all_seeded_endpoints_empty_for_non_demo(self, test_h):
        # Records
        assert requests.get(f"{API}/records", headers=test_h).json().get("empty") is True
        # International
        assert requests.get(f"{API}/international", headers=test_h).json().get("empty") is True
        # Finance
        assert requests.get(f"{API}/finance", headers=test_h).json().get("empty") is True
        # Mail
        assert requests.get(f"{API}/mail?folder=inbox", headers=test_h).json()["mail"] == []
        # Notifications empty (aside from any user-created ones)
        n = requests.get(f"{API}/notifications", headers=test_h).json()
        # seeded 3 should not appear
        assert not any(nid in [x["id"] for x in n["notifications"]] for nid in ["n1", "n2", "n3"])
        # Tickets: no seeded tickets
        t = requests.get(f"{API}/tickets", headers=test_h).json()
        seeded_ids = {"TCK-100482", "TCK-100455", "TCK-100390", "TCK-100201"}
        assert not any(x["id"] in seeded_ids for x in t["tickets"])
        # Appointments empty of seed
        a = requests.get(f"{API}/appointments", headers=test_h).json()
        assert not any(ap["id"].startswith("ap") for ap in a["appointments"])
