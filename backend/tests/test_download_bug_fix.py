"""Regression test for the "unable to download demo document" bug fix.

Verifies backend endpoints:
 - GET /api/assignments/{aid}/materials/{idx}/download returns real PDF/DOCX
 - GET /api/documents/sample returns real PDF
 - Auth required (401 without token), 404 for out-of-range idx
 - No-regression: dashboard/registration/mail/finance/courses still load
"""
import os
import pytest
import requests

BASE_URL = (os.environ.get("REACT_APP_BACKEND_URL") or "https://requirements-4.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"

DEMO_EMAIL = "aarav.reddy@aldenwood.edu"
DEMO_PW = "Demo123!"

PDF_MAGIC = b"%PDF"
ZIP_MAGIC = b"PK"  # docx is a zip


@pytest.fixture(scope="module")
def demo_token():
    r = requests.post(f"{API}/auth/login", json={"email": DEMO_EMAIL, "password": DEMO_PW}, timeout=20)
    assert r.status_code == 200, r.text
    return r.json()["token"]


@pytest.fixture
def demo_h(demo_token):
    return {"Authorization": f"Bearer {demo_token}"}


# ---------------------------------------------------------------------------
# Assignment material download
# ---------------------------------------------------------------------------
class TestAssignmentMaterialsDownload:
    def test_a1_idx0_docx_download(self, demo_h):
        r = requests.get(f"{API}/assignments/a1/materials/0/download", headers=demo_h, timeout=30)
        assert r.status_code == 200, r.text
        ctype = r.headers.get("content-type", "")
        assert "wordprocessingml.document" in ctype, f"unexpected content-type: {ctype}"
        cd = r.headers.get("content-disposition", "")
        assert "attachment" in cd.lower()
        assert ".docx" in cd.lower()
        assert r.content[:2] == ZIP_MAGIC, f"docx should start with PK zip magic, got {r.content[:4]!r}"
        # Should be a non-trivial file
        assert len(r.content) > 500

    def test_a1_idx1_pdf_download(self, demo_h):
        r = requests.get(f"{API}/assignments/a1/materials/1/download", headers=demo_h, timeout=30)
        assert r.status_code == 200, r.text
        ctype = r.headers.get("content-type", "")
        assert "application/pdf" in ctype, f"unexpected content-type: {ctype}"
        cd = r.headers.get("content-disposition", "")
        assert "attachment" in cd.lower()
        assert ".pdf" in cd.lower()
        assert r.content[:4] == PDF_MAGIC, f"pdf should start with %PDF, got {r.content[:8]!r}"
        assert len(r.content) > 500

    def test_a7_all_indices_download(self, demo_h):
        # a7 has idx 0,1,2 per reviewer note
        for idx in (0, 1, 2):
            r = requests.get(f"{API}/assignments/a7/materials/{idx}/download", headers=demo_h, timeout=30)
            assert r.status_code == 200, f"idx={idx} -> {r.status_code}: {r.text[:200]}"
            # Body must be a valid PDF or DOCX
            head = r.content[:4]
            assert head[:4] == PDF_MAGIC or head[:2] == ZIP_MAGIC, f"idx={idx} invalid magic: {head!r}"
            assert len(r.content) > 500

    def test_out_of_range_idx_returns_404(self, demo_h):
        r = requests.get(f"{API}/assignments/a1/materials/99/download", headers=demo_h, timeout=30)
        assert r.status_code == 404, r.text

    def test_unknown_assignment_returns_404(self, demo_h):
        r = requests.get(f"{API}/assignments/does-not-exist/materials/0/download", headers=demo_h, timeout=30)
        assert r.status_code == 404, r.text

    def test_requires_auth(self):
        r = requests.get(f"{API}/assignments/a1/materials/0/download", timeout=30)
        assert r.status_code in (401, 403), f"expected 401/403 without token, got {r.status_code}"


# ---------------------------------------------------------------------------
# Generic sample document download (transcript, tax, i-20 all use this)
# ---------------------------------------------------------------------------
class TestSampleDocumentDownload:
    def test_transcript_pdf(self, demo_h):
        r = requests.get(
            f"{API}/documents/sample",
            headers=demo_h,
            params={"filename": "Unofficial_Transcript.pdf", "title": "Unofficial Transcript", "kind": "Transcript"},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        assert "application/pdf" in r.headers.get("content-type", "")
        cd = r.headers.get("content-disposition", "").lower()
        assert "attachment" in cd and "unofficial_transcript.pdf" in cd
        assert r.content[:4] == PDF_MAGIC
        assert len(r.content) > 500

    def test_tax_1098t_pdf(self, demo_h):
        r = requests.get(
            f"{API}/documents/sample",
            headers=demo_h,
            params={"filename": "1098-T_2025.pdf", "title": "1098-T Tax Form (Sample)", "kind": "Tax"},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        assert "application/pdf" in r.headers.get("content-type", "")
        assert r.content[:4] == PDF_MAGIC
        assert "1098-t_2025.pdf" in r.headers.get("content-disposition", "").lower()

    def test_i20_pdf(self, demo_h):
        r = requests.get(
            f"{API}/documents/sample",
            headers=demo_h,
            params={"filename": "I-20_Sample.pdf", "title": "I-20 (Sample)", "kind": "Immigration"},
            timeout=30,
        )
        assert r.status_code == 200, r.text
        assert "application/pdf" in r.headers.get("content-type", "")
        assert r.content[:4] == PDF_MAGIC

    def test_requires_auth(self):
        r = requests.get(f"{API}/documents/sample", params={"filename": "x.pdf"}, timeout=30)
        assert r.status_code in (401, 403)


# ---------------------------------------------------------------------------
# Assignment 'files' list is present in course payload (needed by frontend)
# ---------------------------------------------------------------------------
class TestAssignmentHasFilesInPayload:
    def test_c1_a1_files_present(self, demo_h):
        r = requests.get(f"{API}/courses/c1", headers=demo_h, timeout=20)
        assert r.status_code == 200
        d = r.json()
        a1 = next((a for a in d["assignments"] if a["id"] == "a1"), None)
        assert a1 is not None
        files = a1.get("files") or []
        assert len(files) >= 2, f"expected >=2 files on a1, got {files}"
        # Verify shape
        for f in files:
            assert "name" in f and "kind" in f


# ---------------------------------------------------------------------------
# No-regression sanity
# ---------------------------------------------------------------------------
class TestNoRegression:
    def test_dashboard(self, demo_h):
        r = requests.get(f"{API}/dashboard", headers=demo_h, timeout=20)
        assert r.status_code == 200
        assert len(r.json()["courses"]) >= 1

    def test_registration(self, demo_h):
        r = requests.get(f"{API}/registration", headers=demo_h, timeout=20)
        assert r.status_code == 200

    def test_mail(self, demo_h):
        r = requests.get(f"{API}/mail?folder=inbox", headers=demo_h, timeout=20)
        assert r.status_code == 200

    def test_finance(self, demo_h):
        r = requests.get(f"{API}/finance", headers=demo_h, timeout=20)
        assert r.status_code == 200

    def test_courses_c1_upcoming_still_present(self, demo_h):
        r = requests.get(f"{API}/courses/c1", headers=demo_h, timeout=20)
        assert r.status_code == 200
        ids = {a["id"]: a["status"] for a in r.json()["assignments"]}
        # Do not accidentally regress the previous fix
        assert "a1" in ids
