from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os, jwt, bcrypt, uuid, copy, io
from datetime import datetime, timezone, timedelta
from fastapi import FastAPI, APIRouter, Request, HTTPException, Depends
from fastapi.responses import StreamingResponse
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from pydantic import BaseModel
from typing import Optional

import seed_data as SD
import seed_academics as SA
import seed_services as SS

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api = APIRouter(prefix="/api")

JWT_SECRET = os.environ['JWT_SECRET']
JWT_ALG = "HS256"

def hash_password(p): return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()
def verify_password(p, h): return bcrypt.checkpw(p.encode(), h.encode())
def create_token(uid, email):
    return jwt.encode({"sub": uid, "email": email, "exp": datetime.now(timezone.utc)+timedelta(days=7), "type": "access"}, JWT_SECRET, algorithm=JWT_ALG)

async def get_current_user(request: Request):
    token = request.cookies.get("access_token")
    if not token:
        h = request.headers.get("Authorization", "")
        if h.startswith("Bearer "): token = h[7:]
    if not token: raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        user = await db.users.find_one({"_id": ObjectId(payload["sub"])})
        if not user: raise HTTPException(401, "User not found")
        user["_id"] = str(user["_id"]); user.pop("password_hash", None)
        return user
    except jwt.ExpiredSignatureError: raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError: raise HTTPException(401, "Invalid token")

class RegisterIn(BaseModel):
    email: str; password: str; name: Optional[str] = "Student"
class LoginIn(BaseModel):
    email: str; password: str

@api.post("/auth/register")
async def register(body: RegisterIn):
    email = body.email.lower().strip()
    if await db.users.find_one({"email": email}): raise HTTPException(400, "Email already registered")
    doc = {"email": email, "password_hash": hash_password(body.password), "name": body.name, "role": "student", "is_demo": False, "created_at": datetime.now(timezone.utc).isoformat()}
    res = await db.users.insert_one(doc)
    uid = str(res.inserted_id)
    return {"token": create_token(uid, email), "user": {"id": uid, "email": email, "name": body.name, "role": "student"}}

@api.post("/auth/login")
async def login(body: LoginIn):
    email = body.email.lower().strip()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    uid = str(user["_id"])
    return {"token": create_token(uid, email), "user": {"id": uid, "email": email, "name": user.get("name"), "role": user.get("role"), "is_demo": user.get("is_demo", False)}}

@api.get("/auth/me")
async def me(user=Depends(get_current_user)):
    return {"id": user["_id"], "email": user["email"], "name": user.get("name"), "role": user.get("role"), "is_demo": user.get("is_demo", False)}

@api.post("/auth/logout")
async def logout(user=Depends(get_current_user)):
    return {"ok": True}

@api.post("/auth/forgot-password")
async def forgot(body: dict):
    print(f"[demo] password reset requested for {body.get('email')}")
    return {"ok": True, "message": "If the account exists, a reset link has been logged (demo)."}

# ---- helpers for owned mutation docs ----
async def owned(col, uid, extra=None):
    q = {"owner": uid}
    if extra: q.update(extra)
    docs = await db[col].find(q, {"_id": 0}).to_list(1000)
    return docs

def is_demo(user): return user.get("is_demo", False)

# ---- config / dashboard ----
@api.get("/config")
async def config():
    return {"university": SD.UNIVERSITY, "hero_image": "https://images.unsplash.com/photo-1591123120675-6f7f1aae0e5b?crop=entropy&cs=srgb&fm=jpg&q=85&w=1600", "library_image": "https://images.unsplash.com/photo-1689459448454-7725b81a304f?crop=entropy&cs=srgb&fm=jpg&q=85&w=1200"}

@api.get("/dashboard")
async def dashboard(user=Depends(get_current_user)):
    if not is_demo(user):
        return {"student": {"preferred_name": user.get("name")}, "empty": True, "courses": [], "announcements": [], "advisor": None, "term_progress": None, "urgent": None}
    courses = [c for c in SA.COURSES if c["status"] == "current"]
    return {
        "student": SD.STUDENT,
        "courses": [{"id": c["id"], "code": c["code"], "title": c["title"], "instructor": c["instructor"], "schedule": c["schedule"], "progress": c["progress"], "unread": c["unread"]} for c in courses],
        "announcements": [
            {"title": "Fall Homecoming Week begins Oct 17", "date": "2026-09-21"},
            {"title": "Spring 2027 registration opens Nov 2", "date": "2026-09-18"},
            {"title": "Library extends 24-hour access", "date": "2026-09-01"},
        ],
        "advisor": {"name": SD.STUDENT["advisor"], "title": "Graduate Advisor", "email": "elena.marsh@aldenwood.edu", "hours": "Tue/Thu 2–4 PM"},
        "term_progress": {"term": "Fall 2026", "credits": 9, "completed_pct": 54, "gpa": SD.STUDENT["gpa"]},
        "upcoming_term": {"term": "Spring 2027", "registration_opens": "2026-11-02"},
        "urgent": {"type": "billing", "text": "Balance of $4,820.00 due November 15, 2026.", "action": "/finance"},
        "quick_links": ["University Mail", "LMS", "Library", "Registration", "Student Account", "Service Desk"],
    }

# ---- profile ----
@api.get("/profile")
async def get_profile(user=Depends(get_current_user)):
    if not is_demo(user): raise HTTPException(404, "No profile for this account")
    override = await db.profile_overrides.find_one({"owner": user["_id"]}, {"_id": 0})
    prof = copy.deepcopy(SD.STUDENT)
    if override: prof.update(override.get("fields", {}))
    return {"profile": prof, "international": SD.INTERNATIONAL}

@api.put("/profile")
async def update_profile(body: dict, user=Depends(get_current_user)):
    allowed = {k: v for k, v in body.items() if k in ["preferred_name", "pronouns", "personal_email", "phone", "alt_phone"]}
    await db.profile_overrides.update_one({"owner": user["_id"]}, {"$set": {"fields": allowed}}, upsert=True)
    return {"ok": True, "updated": allowed}

# ---- academics / lms ----
@api.get("/courses")
async def courses(user=Depends(get_current_user)):
    if not is_demo(user): return {"courses": []}
    return {"courses": [{k: c[k] for k in ["id","code","title","credits","instructor","section","modality","schedule","location","term","status","progress","unread"] } | ({"final_grade": c.get("final_grade")} if c.get("final_grade") else {}) for c in SA.COURSES]}

@api.get("/courses/{cid}")
async def course_detail(cid: str, user=Depends(get_current_user)):
    c = next((x for x in SA.COURSES if x["id"] == cid), None)
    if not c: raise HTTPException(404, "Course not found")
    subs = await owned("submissions", user["_id"], {"course_id": cid})
    posts = await owned("discussion_posts", user["_id"], {"course_id": cid})
    module_state = await db.module_state.find_one({"owner": user["_id"], "course_id": cid}, {"_id": 0})
    done_extra = module_state.get("done", []) if module_state else []
    course = copy.deepcopy(c)
    for m in course["modules"]:
        if m["id"] in done_extra: m["done"] = True
    assigns = [a for a in SA.ASSIGNMENTS if a["course_id"] == cid]
    return {"course": course, "assignments": assigns, "quizzes": [q for q in SA.QUIZZES if q["course_id"] == cid], "discussions": [d for d in SA.DISCUSSIONS if d["course_id"] == cid], "submissions": subs, "extra_posts": posts}

@api.post("/courses/{cid}/module/{mid}/complete")
async def complete_module(cid: str, mid: str, user=Depends(get_current_user)):
    await db.module_state.update_one({"owner": user["_id"], "course_id": cid}, {"$addToSet": {"done": mid}}, upsert=True)
    return {"ok": True}

@api.get("/assignments")
async def assignments(user=Depends(get_current_user)):
    if not is_demo(user): return {"assignments": [], "submissions": []}
    subs = await owned("submissions", user["_id"])
    return {"assignments": SA.ASSIGNMENTS, "submissions": subs}

@api.post("/assignments/{aid}/submit")
async def submit_assignment(aid: str, body: dict, user=Depends(get_current_user)):
    a = next((x for x in SA.ASSIGNMENTS if x["id"] == aid), None)
    if not a: raise HTTPException(404, "Assignment not found")
    doc = {"owner": user["_id"], "assignment_id": aid, "course_id": a["course_id"], "filename": body.get("filename", "submission.pdf"), "text": body.get("text", ""), "submitted_at": datetime.now(timezone.utc).isoformat(), "status": "submitted"}
    await db.submissions.update_one({"owner": user["_id"], "assignment_id": aid}, {"$set": doc}, upsert=True)
    await add_notification(user["_id"], "academic", f"Submitted: {a['title']}")
    return {"ok": True, "submission": {k: doc[k] for k in ["assignment_id","filename","submitted_at","status"]}}

def _build_document(filename: str, title: str, kind: str, lines: list):
    buf = io.BytesIO()
    if filename.lower().endswith(".pdf"):
        from reportlab.lib.pagesizes import letter
        from reportlab.pdfgen import canvas
        c = canvas.Canvas(buf, pagesize=letter)
        c.setFont("Helvetica-Bold", 16); c.drawString(72, 750, title[:80])
        c.setFont("Helvetica-Oblique", 11); c.drawString(72, 730, f"{kind} · Aldenwood University (fictional demo)")
        c.setFont("Helvetica", 11); y = 700
        for line in lines:
            for chunk in [line[i:i + 95] for i in range(0, max(len(line), 1), 95)]:
                if y < 72:
                    c.showPage(); c.setFont("Helvetica", 11); y = 750
                c.drawString(72, y, chunk); y -= 18
        c.save(); media = "application/pdf"
    else:
        from docx import Document
        doc = Document()
        doc.add_heading(title, level=1)
        doc.add_paragraph(f"{kind} · Aldenwood University (fictional demo)").italic = True
        for line in lines:
            doc.add_paragraph(line)
        doc.save(buf)
        media = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    buf.seek(0)
    return StreamingResponse(buf, media_type=media, headers={"Content-Disposition": f'attachment; filename="{filename}"'})

@api.get("/assignments/{aid}/materials/{idx}/download")
async def download_material(aid: str, idx: int, user=Depends(get_current_user)):
    a = next((x for x in SA.ASSIGNMENTS if x["id"] == aid), None)
    if not a or idx < 0 or idx >= len(a.get("files", [])):
        raise HTTPException(404, "Material not found")
    f = a["files"][idx]
    lines = [f"Course: {a['course']}", f"Assignment: {a['title']}", f"Points: {a['points']}", f"Due: {a['due']}",
             f"Allowed file types: {a['allowed']}", f"Late policy: {a['late_policy']}", "", "Instructions", a["instructions"], ""]
    if f["kind"] == "Rubric":
        lines += ["Grading Rubric", "- Technical accuracy and depth  (40%)", "- Analysis and reasoning  (30%)",
                  "- Structure and clarity  (20%)", "- Formatting and citations  (10%)"]
    elif f["kind"] == "Template":
        lines += ["Template", "1. Overview", "2. Approach / Methodology", "3. Design & Implementation",
                  "4. Evaluation", "5. Conclusion", "6. References"]
    else:
        lines += ["Guidance", "Read the instructions carefully, follow the rubric, and submit before the deadline.",
                  "Contact your instructor during office hours with any questions."]
    return _build_document(f["name"], f"{a['course']} — {a['title']}", f["kind"], lines)

@api.get("/documents/sample")
async def sample_document(filename: str = "document.pdf", title: str = "Aldenwood University Document", kind: str = "Document", user=Depends(get_current_user)):
    lines = [f"Generated for: {user.get('name')}", f"Date: {datetime.now(timezone.utc).date().isoformat()}", "",
             "This is a fictional sample document generated by the Aldenwood University student portal for demonstration purposes only.",
             "It does not represent an official university record."]
    return _build_document(filename, title, kind, lines)

@api.post("/quizzes/{qid}/attempt")
async def attempt_quiz(qid: str, body: dict, user=Depends(get_current_user)):
    q = next((x for x in SA.QUIZZES if x["id"] == qid), None)
    if not q: raise HTTPException(404, "Quiz not found")
    answers = body.get("answers", {})
    score = sum(1 for qq in q["questions"] if answers.get(qq["id"]) == qq["answer"])
    total = len(q["questions"])
    pts = round(score / total * q["points"]) if total else 0
    doc = {"owner": user["_id"], "quiz_id": qid, "score": pts, "correct": score, "total": total, "submitted_at": datetime.now(timezone.utc).isoformat()}
    await db.quiz_attempts.update_one({"owner": user["_id"], "quiz_id": qid}, {"$set": doc}, upsert=True)
    return {"ok": True, "score": pts, "correct": score, "total": total, "max": q["points"]}

@api.post("/discussions/{did}/post")
async def post_discussion(did: str, body: dict, user=Depends(get_current_user)):
    d = next((x for x in SA.DISCUSSIONS if x["id"] == did), None)
    if not d: raise HTTPException(404, "Discussion not found")
    doc = {"owner": user["_id"], "discussion_id": did, "course_id": d["course_id"], "author": SD.STUDENT["preferred_name"] if is_demo(user) else user.get("name"), "role": "Student", "date": datetime.now(timezone.utc).isoformat(), "body": body.get("body", "")}
    await db.discussion_posts.insert_one(doc)
    return {"ok": True, "post": {k: doc[k] for k in ["author","role","date","body"]}}

@api.get("/catalog")
async def catalog(user=Depends(get_current_user)):
    return {"catalog": SA.CATALOG}

@api.get("/records")
async def records(user=Depends(get_current_user)):
    if not is_demo(user): return {"empty": True}
    return {"degree": SA.DEGREE, "term_grades": SA.TERM_GRADES, "gpa": SD.STUDENT["gpa"], "standing": SD.STUDENT["academic_standing"], "calendar": SA.CALENDAR}

@api.get("/registration")
async def registration(user=Depends(get_current_user)):
    cart = await db.reg_cart.find_one({"owner": user["_id"]}, {"_id": 0})
    registered = await owned("registrations", user["_id"])
    holds = [{"type": "Advising Hold", "desc": "Meet with your advisor before registering for Spring 2027.", "level": "warning"}] if is_demo(user) else []
    return {"catalog": SA.CATALOG, "cart": cart.get("items", []) if cart else [], "registered": registered, "holds": holds, "current_credits": 9}

@api.post("/registration/cart")
async def add_cart(body: dict, user=Depends(get_current_user)):
    sid = body.get("section_id")
    sec = next((s for s in SA.CATALOG if s["id"] == sid), None)
    if not sec: raise HTTPException(404, "Section not found")
    cart = await db.reg_cart.find_one({"owner": user["_id"]})
    items = cart.get("items", []) if cart else []
    if any(i["id"] == sid for i in items): raise HTTPException(400, "Already in cart")
    # conflict detection
    conflict = None
    for i in items:
        if i.get("days") == sec["days"] and i.get("time") == sec["time"] and sec["time"] != "—":
            conflict = f"Time conflict with {i['code']}"
    sec = {**sec, "conflict": conflict}
    items.append(sec)
    await db.reg_cart.update_one({"owner": user["_id"]}, {"$set": {"items": items}}, upsert=True)
    return {"ok": True, "conflict": conflict, "count": len(items)}

@api.post("/registration/cart/remove")
async def remove_cart(body: dict, user=Depends(get_current_user)):
    cart = await db.reg_cart.find_one({"owner": user["_id"]})
    items = [i for i in (cart.get("items", []) if cart else []) if i["id"] != body.get("section_id")]
    await db.reg_cart.update_one({"owner": user["_id"]}, {"$set": {"items": items}}, upsert=True)
    return {"ok": True}

@api.post("/registration/register")
async def do_register(body: dict, user=Depends(get_current_user)):
    sid = body.get("section_id")
    sec = next((s for s in SA.CATALOG if s["id"] == sid), None)
    if not sec: raise HTTPException(404, "Section not found")
    if sec["seats"] <= 0:
        doc = {"owner": user["_id"], **sec, "reg_status": "waitlisted", "position": sec["waitlist"] + 1}
        await db.registrations.update_one({"owner": user["_id"], "id": sid}, {"$set": doc}, upsert=True)
        await add_notification(user["_id"], "academic", f"Waitlisted for {sec['code']}")
        return {"ok": True, "status": "waitlisted", "position": sec["waitlist"] + 1}
    doc = {"owner": user["_id"], **sec, "reg_status": "registered"}
    await db.registrations.update_one({"owner": user["_id"], "id": sid}, {"$set": doc}, upsert=True)
    await db.reg_cart.update_one({"owner": user["_id"]}, {"$pull": {"items": {"id": sid}}})
    await add_notification(user["_id"], "academic", f"Registered for {sec['code']} — {sec['title']}")
    return {"ok": True, "status": "registered"}

@api.post("/registration/drop")
async def do_drop(body: dict, user=Depends(get_current_user)):
    await db.registrations.delete_one({"owner": user["_id"], "id": body.get("section_id")})
    return {"ok": True}

# ---- mail ----
@api.get("/mail")
async def get_mail(folder: str = "inbox", user=Depends(get_current_user)):
    seed = [m for m in SS.MAIL if m["folder"] == folder] if is_demo(user) else []
    user_mail = await owned("mail", user["_id"], {"folder": folder})
    state = {s["mid"]: s for s in await owned("mail_state", user["_id"])}
    result = []
    for m in seed + user_mail:
        mm = dict(m)
        st = state.get(m["id"])
        if st:
            if "read" in st: mm["read"] = st["read"]
            if "starred" in st: mm["starred"] = st["starred"]
            if st.get("trashed"): continue
        result.append(mm)
    result.sort(key=lambda x: x.get("date", ""), reverse=True)
    return {"mail": result, "unread": len([m for m in ([x for x in SS.MAIL if x["folder"]=="inbox"] if is_demo(user) else []) if not state.get(m["id"], {}).get("read", m["read"])])}

@api.post("/mail/send")
async def send_mail(body: dict, user=Depends(get_current_user)):
    folder = "drafts" if body.get("draft") else "sent"
    doc = {"id": f"um-{uuid.uuid4().hex[:8]}", "owner": user["_id"], "folder": folder, "from": user.get("name"), "email": user["email"], "to": body.get("to"), "subject": body.get("subject", "(no subject)"), "body": body.get("body", ""), "date": datetime.now(timezone.utc).isoformat(), "read": True, "starred": False}
    await db.mail.insert_one({k: v for k, v in doc.items()})
    return {"ok": True, "id": doc["id"]}

@api.post("/mail/{mid}/action")
async def mail_action(mid: str, body: dict, user=Depends(get_current_user)):
    upd = {}
    if "read" in body: upd["read"] = body["read"]
    if "starred" in body: upd["starred"] = body["starred"]
    if body.get("trash"): upd["trashed"] = True
    await db.mail_state.update_one({"owner": user["_id"], "mid": mid}, {"$set": {"mid": mid, **upd}}, upsert=True)
    return {"ok": True}

# ---- appointments ----
@api.get("/appointments")
async def get_appointments(user=Depends(get_current_user)):
    seed = SS.APPOINTMENTS if is_demo(user) else []
    booked = await owned("appointments", user["_id"])
    cancelled = {c["apid"] for c in await owned("appt_state", user["_id"]) if c.get("cancelled")}
    result = []
    for a in seed + booked:
        aa = dict(a)
        if a["id"] in cancelled: aa["status"] = "cancelled"
        result.append(aa)
    result.sort(key=lambda x: x["date"])
    return {"appointments": result, "staff": SS.STAFF_FOR_BOOKING}

@api.post("/appointments/book")
async def book_appointment(body: dict, user=Depends(get_current_user)):
    doc = {"id": f"uap-{uuid.uuid4().hex[:6]}", "owner": user["_id"], "with": body.get("with"), "type": body.get("type", "Advising"), "date": body.get("date"), "duration": 30, "format": body.get("format", "In-Person"), "location": body.get("location", "TBD"), "status": "upcoming", "reason": body.get("reason", "")}
    await db.appointments.insert_one({k: v for k, v in doc.items()})
    await add_notification(user["_id"], "appointments", f"Appointment booked with {doc['with']}")
    return {"ok": True, "id": doc["id"]}

@api.post("/appointments/{apid}/cancel")
async def cancel_appointment(apid: str, user=Depends(get_current_user)):
    if apid.startswith("uap-"):
        await db.appointments.update_one({"owner": user["_id"], "id": apid}, {"$set": {"status": "cancelled"}})
    else:
        await db.appt_state.update_one({"owner": user["_id"], "apid": apid}, {"$set": {"apid": apid, "cancelled": True}}, upsert=True)
    return {"ok": True}

# ---- international ----
@api.get("/international")
async def international(user=Depends(get_current_user)):
    if not is_demo(user): return {"empty": True}
    reqs = await owned("intl_requests", user["_id"])
    return {"profile": SD.INTERNATIONAL, "request_types": SS.INTL_REQUESTS, "faqs": SS.INTL_FAQS, "requests": reqs}

@api.post("/international/request")
async def intl_request(body: dict, user=Depends(get_current_user)):
    doc = {"id": f"IR-{uuid.uuid4().hex[:6].upper()}", "owner": user["_id"], "type": body.get("type"), "status": "Submitted", "note": body.get("note", ""), "filename": body.get("filename"), "created": datetime.now(timezone.utc).isoformat(),
           "timeline": [{"status": "Submitted", "date": datetime.now(timezone.utc).isoformat()}]}
    await db.intl_requests.insert_one({k: v for k, v in doc.items()})
    await add_notification(user["_id"], "international", f"Request submitted: {doc['type']}")
    return {"ok": True, "id": doc["id"]}

# ---- finance ----
@api.get("/finance")
async def finance(user=Depends(get_current_user)):
    if not is_demo(user): return {"empty": True}
    payments = await owned("payments", user["_id"])
    fin = copy.deepcopy(SS.FINANCE)
    ledger = fin["ledger"] + [{"date": p["date"], "desc": p["desc"], "type": "payment", "amount": -p["amount"]} for p in payments]
    paid_extra = sum(p["amount"] for p in payments)
    fin["balance"] = round(fin["balance"] - paid_extra, 2)
    fin["amount_due"] = fin["balance"]
    ledger.sort(key=lambda x: x["date"])
    fin["ledger"] = ledger
    # mark installments paid
    paid_ns = {p.get("installment") for p in payments if p.get("installment")}
    for ins in fin["plan"]["installments"]:
        if ins["n"] in paid_ns: ins["status"] = "paid"
    fin["plan"]["paid"] = fin["plan"]["paid"] + sum(p["amount"] for p in payments if p.get("installment"))
    return fin

def _card_brand(num: str) -> str:
    if num.startswith("4"): return "Visa"
    if num[:1] in ("5", "2"): return "Mastercard"
    if num.startswith("3"): return "Amex"
    if num.startswith("6"): return "Discover"
    return "Card"

@api.get("/finance/methods")
async def list_methods(user=Depends(get_current_user)):
    methods = await owned("payment_methods", user["_id"])
    for m in methods:
        m.pop("owner", None)
    return {"methods": methods}

@api.post("/finance/methods")
async def add_method(body: dict, user=Depends(get_current_user)):
    typ = body.get("type", "credit")
    doc = {"id": f"pm-{uuid.uuid4().hex[:8]}", "owner": user["_id"], "type": typ, "name": (body.get("name") or "").strip() or ("PayPal" if typ == "paypal" else "My Card"), "created": datetime.now(timezone.utc).isoformat()}
    if typ == "paypal":
        doc["email"] = body.get("email", "")
        doc["label"] = f"PayPal · {doc['email']}"
    else:
        num = "".join(ch for ch in str(body.get("card_number", "")) if ch.isdigit())
        doc["last4"] = num[-4:] if len(num) >= 4 else "0000"
        doc["brand"] = _card_brand(num)
        doc["exp"] = body.get("exp", "")
        doc["label"] = f"{doc['brand']} {'Debit' if typ == 'debit' else 'Credit'} •••• {doc['last4']}"
    await db.payment_methods.insert_one({k: v for k, v in doc.items()})
    doc.pop("owner", None)
    return {"ok": True, "method": doc}

@api.delete("/finance/methods/{mid}")
async def delete_method(mid: str, user=Depends(get_current_user)):
    await db.payment_methods.delete_one({"owner": user["_id"], "id": mid})
    return {"ok": True}

@api.post("/finance/pay")
async def pay(body: dict, user=Depends(get_current_user)):
    amount = float(body.get("amount", 0))
    if amount <= 0: raise HTTPException(400, "Invalid amount")
    method_label = body.get("method_label") or "Demo Card •••• 4242"
    receipt = f"RCP-{uuid.uuid4().hex[:8].upper()}"
    doc = {"owner": user["_id"], "receipt": receipt, "date": datetime.now(timezone.utc).date().isoformat(), "desc": body.get("desc", "Online Payment (Demo)"), "amount": amount, "method": method_label, "installment": body.get("installment")}
    await db.payments.insert_one({k: v for k, v in doc.items()})
    await add_notification(user["_id"], "financial", f"Payment of ${amount:,.2f} received (demo)")
    return {"ok": True, "receipt": receipt, "amount": amount, "date": doc["date"], "method": method_label}

# ---- support / tickets ----
@api.get("/tickets")
async def tickets(user=Depends(get_current_user)):
    seed = SS.TICKETS if is_demo(user) else []
    user_t = await owned("tickets", user["_id"])
    extra_comments = await owned("ticket_comments", user["_id"])
    result = copy.deepcopy(seed) + user_t
    for t in result:
        cs = [c for c in extra_comments if c["ticket_id"] == t["id"]]
        if cs: t["comments"] = t.get("comments", []) + [{"author": c["author"], "date": c["date"], "body": c["body"]} for c in cs]
    result.sort(key=lambda x: x.get("created", ""), reverse=True)
    return {"tickets": result, "categories": SS.TICKET_CATEGORIES, "knowledge": SS.KNOWLEDGE}

@api.post("/tickets")
async def create_ticket(body: dict, user=Depends(get_current_user)):
    now = datetime.now(timezone.utc).isoformat()
    tid = f"TCK-{uuid.uuid4().hex[:6].upper()}"
    doc = {"id": tid, "owner": user["_id"], "subject": body.get("subject"), "category": body.get("category", "General Support"), "status": "Submitted", "priority": body.get("urgency", "Medium"), "group": "Service Desk", "assigned": "Unassigned", "created": now, "updated": now, "sla": "1 business day", "description": body.get("description", ""), "filename": body.get("filename"), "comments": [], "history": [{"date": now, "from": "—", "to": "Submitted"}]}
    await db.tickets.insert_one({k: v for k, v in doc.items()})
    await add_notification(user["_id"], "support", f"Ticket {tid} created")
    return {"ok": True, "id": tid}

@api.post("/tickets/{tid}/comment")
async def ticket_comment(tid: str, body: dict, user=Depends(get_current_user)):
    doc = {"owner": user["_id"], "ticket_id": tid, "author": user.get("name") or "You", "date": datetime.now(timezone.utc).isoformat(), "body": body.get("body", "")}
    await db.ticket_comments.insert_one(doc)
    return {"ok": True}

# ---- forms / requests ----
@api.get("/forms")
async def forms(user=Depends(get_current_user)):
    reqs = await owned("form_requests", user["_id"])
    return {"forms": SS.FORMS, "requests": reqs}

@api.post("/forms/submit")
async def submit_form(body: dict, user=Depends(get_current_user)):
    doc = {"id": f"REQ-{uuid.uuid4().hex[:6].upper()}", "owner": user["_id"], "form": body.get("form"), "category": body.get("category"), "status": "Submitted", "note": body.get("note", ""), "created": datetime.now(timezone.utc).isoformat(),
           "timeline": [{"status": "Submitted", "date": datetime.now(timezone.utc).isoformat()}]}
    await db.form_requests.insert_one({k: v for k, v in doc.items()})
    await add_notification(user["_id"], "academic", f"Request submitted: {doc['form']}")
    return {"ok": True, "id": doc["id"]}

# ---- library / career / campus / directory ----
@api.get("/library")
async def library(user=Depends(get_current_user)):
    if not is_demo(user): return {"items": SS.LIBRARY["items"], "loans": [], "databases": SS.LIBRARY["databases"], "reservations": []}
    renewed = {r["loan_id"]: r for r in await owned("loan_renewals", user["_id"])}
    lib = copy.deepcopy(SS.LIBRARY)
    for l in lib["loans"]:
        if l["id"] in renewed:
            l["due"] = renewed[l["id"]]["new_due"]; l["renewals"] += 1
    res = await owned("room_reservations", user["_id"])
    lib["reservations"] = lib["reservations"] + res
    return lib

@api.post("/library/renew")
async def renew_loan(body: dict, user=Depends(get_current_user)):
    new_due = (datetime.now(timezone.utc) + timedelta(days=14)).date().isoformat()
    await db.loan_renewals.update_one({"owner": user["_id"], "loan_id": body.get("loan_id")}, {"$set": {"loan_id": body.get("loan_id"), "new_due": new_due}}, upsert=True)
    return {"ok": True, "new_due": new_due}

@api.get("/career")
async def career(user=Depends(get_current_user)):
    saved = [s["job_id"] for s in await owned("saved_jobs", user["_id"])]
    apps = await owned("job_applications", user["_id"])
    car = copy.deepcopy(SS.CAREER)
    if not is_demo(user): car["applications"] = []
    car["applications"] = car["applications"] + apps
    return {**car, "saved": saved}

@api.post("/career/save")
async def save_job(body: dict, user=Depends(get_current_user)):
    await db.saved_jobs.update_one({"owner": user["_id"], "job_id": body.get("job_id")}, {"$set": {"job_id": body.get("job_id")}}, upsert=True)
    return {"ok": True}

@api.post("/career/apply")
async def apply_job(body: dict, user=Depends(get_current_user)):
    doc = {"owner": user["_id"], "job": body.get("job"), "employer": body.get("employer"), "status": "Submitted", "date": datetime.now(timezone.utc).date().isoformat()}
    await db.job_applications.insert_one(doc)
    await add_notification(user["_id"], "career", f"Application submitted: {doc['job']}")
    return {"ok": True}

@api.get("/campus")
async def campus(user=Depends(get_current_user)):
    reg = [r["event_id"] for r in await owned("event_regs", user["_id"])]
    data = copy.deepcopy(SS.CAMPUS) if is_demo(user) else {"events": SS.CAMPUS["events"], "clubs": SS.CAMPUS["clubs"], "news": SS.CAMPUS["news"], "housing": None, "dining": None, "maintenance": []}
    return {**data, "registered_events": reg}

@api.post("/campus/event/register")
async def register_event(body: dict, user=Depends(get_current_user)):
    await db.event_regs.update_one({"owner": user["_id"], "event_id": body.get("event_id")}, {"$set": {"event_id": body.get("event_id")}}, upsert=True)
    await add_notification(user["_id"], "campus", "Event registration confirmed")
    return {"ok": True}

@api.get("/directory")
async def directory(user=Depends(get_current_user)):
    return {"staff": SS.DIRECTORY}

# ---- notifications ----
async def add_notification(uid, cat, text):
    await db.notifications.insert_one({"owner": uid, "id": uuid.uuid4().hex[:10], "category": cat, "text": text, "date": datetime.now(timezone.utc).isoformat(), "read": False})

@api.get("/notifications")
async def notifications(user=Depends(get_current_user)):
    seed = [
        {"id": "n1", "category": "financial", "text": "Fall 2026 statement available — $4,820.00 due Nov 15", "date": "2026-09-10T08:00:00", "read": False},
        {"id": "n2", "category": "international", "text": "Travel signature expires February 2026", "date": "2026-09-15T11:00:00", "read": False},
        {"id": "n3", "category": "academic", "text": "Assignment 2 due Oct 2 — ITEC 6100", "date": "2026-09-20T09:00:00", "read": False},
    ] if is_demo(user) else []
    user_n = await owned("notifications", user["_id"])
    reads = {r["nid"] for r in await owned("notif_reads", user["_id"]) if r.get("read")}
    result = seed + user_n
    for n in result:
        if n["id"] in reads: n["read"] = True
    result.sort(key=lambda x: x["date"], reverse=True)
    return {"notifications": result, "unread": len([n for n in result if not n["read"]])}

@api.post("/notifications/read")
async def mark_read(body: dict, user=Depends(get_current_user)):
    ids = body.get("ids", [])
    for i in ids:
        await db.notif_reads.update_one({"owner": user["_id"], "nid": i}, {"$set": {"nid": i, "read": True}}, upsert=True)
    return {"ok": True}

# ---- global search ----
@api.get("/search")
async def search(q: str = "", user=Depends(get_current_user)):
    q = q.lower().strip()
    if not q: return {"results": {}}
    res = {}
    if is_demo(user):
        res["courses"] = [{"id": c["id"], "label": f"{c['code']} — {c['title']}", "route": f"/lms/{c['id']}"} for c in SA.COURSES if q in c["code"].lower() or q in c["title"].lower()]
    res["people"] = [{"id": s["id"], "label": s["name"] + " — " + s["title"], "route": "/directory"} for s in SS.DIRECTORY if q in s["name"].lower() or q in s["dept"].lower() or q in s["title"].lower()]
    res["forms"] = [{"id": f["id"], "label": f["name"], "route": "/forms"} for f in SS.FORMS if q in f["name"].lower()]
    res["library"] = [{"id": l["id"], "label": l["title"] + " — " + l["author"], "route": "/library"} for l in SS.LIBRARY["items"] if q in l["title"].lower() or q in l["author"].lower()]
    res["events"] = [{"id": e["id"], "label": e["title"], "route": "/campus"} for e in SS.CAMPUS["events"] if q in e["title"].lower()]
    res = {k: v for k, v in res.items() if v}
    return {"results": res}

app.include_router(api)
app.add_middleware(CORSMiddleware, allow_credentials=True, allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','), allow_methods=["*"], allow_headers=["*"])

@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    # seed admin
    admin_email = os.environ["ADMIN_EMAIL"]
    if not await db.users.find_one({"email": admin_email}):
        await db.users.insert_one({"email": admin_email, "password_hash": hash_password(os.environ["ADMIN_PASSWORD"]), "name": "Portal Admin", "role": "admin", "is_demo": False, "created_at": datetime.now(timezone.utc).isoformat()})
    # seed demo student
    demo_email = os.environ["DEMO_EMAIL"]
    if not await db.users.find_one({"email": demo_email}):
        await db.users.insert_one({"email": demo_email, "password_hash": hash_password(os.environ["DEMO_PASSWORD"]), "name": "Aarav Reddy", "role": "student", "is_demo": True, "created_at": datetime.now(timezone.utc).isoformat()})
    # hidden test students for RLS verification
    for e in ["test.student1@aldenwood.edu", "test.student2@aldenwood.edu"]:
        if not await db.users.find_one({"email": e}):
            await db.users.insert_one({"email": e, "password_hash": hash_password("Test123!"), "name": "Test Student", "role": "student", "is_demo": False, "created_at": datetime.now(timezone.utc).isoformat()})

@app.on_event("shutdown")
async def shutdown():
    client.close()
