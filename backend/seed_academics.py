"""Academic, LMS, records and calendar seed data."""

COURSES = [
    {"id": "c1", "code": "ITEC 6100", "title": "Advanced Network Security", "credits": 3, "instructor": "Dr. Marcus Feld", "section": "01", "modality": "In-Person", "schedule": "Mon/Wed 10:00–11:15 AM", "location": "Kessler Hall 214", "term": "Fall 2026", "status": "current", "progress": 62, "unread": 2,
     "description": "Design and defense of secure enterprise networks including firewalls, IDS/IPS, VPNs and zero-trust architectures.",
     "modules": [
        {"id": "m1", "title": "Week 1 — Threat Landscape", "released": True, "done": True, "items": ["Reading: NIST CSF Overview", "Lecture video", "Discussion 1"]},
        {"id": "m2", "title": "Week 2 — Perimeter Defense", "released": True, "done": True, "items": ["Reading Ch.3", "Lab: Firewall rules"]},
        {"id": "m3", "title": "Week 3 — Zero Trust", "released": True, "done": False, "items": ["Reading Ch.4", "Assignment 2"]},
        {"id": "m4", "title": "Week 4 — IDS/IPS", "released": True, "done": False, "items": ["Lecture video", "Quiz 1"]},
        {"id": "m5", "title": "Week 5 — VPN Architectures", "released": False, "done": False, "items": ["Locked until Oct 6"]},
        {"id": "m6", "title": "Week 6 — Capstone Lab", "released": False, "done": False, "items": ["Locked until Oct 13"]},
     ],
     "announcements": [{"title": "Lab 2 deadline extended", "date": "2026-09-20", "body": "Firewall lab is now due Friday 11:59 PM."}],
     "people": [{"name": "Dr. Marcus Feld", "role": "Instructor"}, {"name": "Sofia Nkemdirim", "role": "TA"}],
     "attendance": [{"date": "2026-09-02", "status": "present"}, {"date": "2026-09-07", "status": "present"}, {"date": "2026-09-09", "status": "late"}, {"date": "2026-09-14", "status": "present"}, {"date": "2026-09-16", "status": "absent"}],
     "grades": [{"item": "Lab 1: Threat Model", "cat": "Labs", "earned": 48, "max": 50}, {"item": "Discussion 1", "cat": "Participation", "earned": 10, "max": 10}, {"item": "Quiz 1", "cat": "Quizzes", "earned": 17, "max": 20}]},
    {"id": "c2", "code": "ITEC 6220", "title": "Cloud Infrastructure & DevOps", "credits": 3, "instructor": "Dr. Nadia Osei", "section": "02", "modality": "Hybrid", "schedule": "Tue/Thu 1:00–2:15 PM", "location": "Online + Kessler 118", "term": "Fall 2026", "status": "current", "progress": 45, "unread": 1,
     "description": "CI/CD pipelines, containerization, orchestration with Kubernetes, and infrastructure-as-code on major cloud platforms.",
     "modules": [
        {"id": "m1", "title": "Week 1 — Cloud Foundations", "released": True, "done": True, "items": ["Reading", "Lab: Provision VM"]},
        {"id": "m2", "title": "Week 2 — Containers", "released": True, "done": True, "items": ["Docker lab"]},
        {"id": "m3", "title": "Week 3 — CI/CD", "released": True, "done": False, "items": ["Assignment 1"]},
        {"id": "m4", "title": "Week 4 — Kubernetes", "released": True, "done": False, "items": ["Lab"]},
        {"id": "m5", "title": "Week 5 — IaC", "released": False, "done": False, "items": ["Locked"]},
        {"id": "m6", "title": "Week 6 — Monitoring", "released": False, "done": False, "items": ["Locked"]},
     ],
     "announcements": [{"title": "Welcome to DevOps", "date": "2026-08-25", "body": "Please install Docker Desktop before week 2."}],
     "people": [{"name": "Dr. Nadia Osei", "role": "Instructor"}],
     "attendance": [{"date": "2026-09-01", "status": "present"}, {"date": "2026-09-03", "status": "present"}, {"date": "2026-09-08", "status": "excused"}],
     "grades": [{"item": "Provision Lab", "cat": "Labs", "earned": 45, "max": 50}, {"item": "Docker Lab", "cat": "Labs", "earned": 50, "max": 50}]},
    {"id": "c3", "code": "ITEC 6350", "title": "Data Privacy & Compliance", "credits": 3, "instructor": "Dr. Elena Marsh", "section": "01", "modality": "In-Person", "schedule": "Fri 9:00–11:45 AM", "location": "Whitfield Hall 302", "term": "Fall 2026", "status": "current", "progress": 55, "unread": 0,
     "description": "Legal and technical frameworks for data privacy including GDPR, CCPA, HIPAA and organizational compliance programs.",
     "modules": [
        {"id": "m1", "title": "Week 1 — Privacy Principles", "released": True, "done": True, "items": ["Reading"]},
        {"id": "m2", "title": "Week 2 — GDPR", "released": True, "done": True, "items": ["Case study"]},
        {"id": "m3", "title": "Week 3 — U.S. Frameworks", "released": True, "done": True, "items": ["Discussion"]},
        {"id": "m4", "title": "Week 4 — Compliance Programs", "released": True, "done": False, "items": ["Assignment"]},
        {"id": "m5", "title": "Week 5 — Audits", "released": False, "done": False, "items": ["Locked"]},
        {"id": "m6", "title": "Week 6 — Capstone", "released": False, "done": False, "items": ["Locked"]},
     ],
     "announcements": [],
     "people": [{"name": "Dr. Elena Marsh", "role": "Instructor"}],
     "attendance": [{"date": "2026-09-04", "status": "present"}, {"date": "2026-09-11", "status": "present"}],
     "grades": [{"item": "GDPR Case Study", "cat": "Assignments", "earned": 92, "max": 100}]},
    {"id": "c4", "code": "ITEC 6010", "title": "Foundations of IT Management", "credits": 3, "instructor": "Dr. Paul Brenner", "section": "01", "modality": "In-Person", "schedule": "Completed", "location": "—", "term": "Spring 2026", "status": "completed", "progress": 100, "unread": 0, "final_grade": "A", "description": "Completed course.", "modules": [], "announcements": [], "people": [], "attendance": [], "grades": []},
    {"id": "c5", "code": "ITEC 6040", "title": "Database Systems", "credits": 3, "instructor": "Dr. Nadia Osei", "section": "01", "modality": "In-Person", "schedule": "Completed", "location": "—", "term": "Spring 2026", "status": "completed", "progress": 100, "unread": 0, "final_grade": "A-", "description": "Completed course.", "modules": [], "announcements": [], "people": [], "attendance": [], "grades": []},
    {"id": "c6", "code": "ITEC 6000", "title": "Programming for IT", "credits": 3, "instructor": "Dr. Marcus Feld", "section": "01", "modality": "Online", "schedule": "Completed", "location": "—", "term": "Fall 2025", "status": "completed", "progress": 100, "unread": 0, "final_grade": "A", "description": "Completed course.", "modules": [], "announcements": [], "people": [], "attendance": [], "grades": []},
]

ASSIGNMENTS = [
    {"id": "a1", "course_id": "c1", "course": "ITEC 6100", "title": "Assignment 2: Zero-Trust Design", "type": "File Upload", "points": 100, "due": "2026-10-02", "status": "not_submitted", "instructions": "Design a zero-trust reference architecture for a mid-size enterprise. Submit a PDF with diagrams and a 2-page rationale.", "allowed": ".pdf, .docx", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "Zero-Trust_Design_Guidelines.docx", "kind": "Guidance"}, {"name": "Assignment2_Rubric.pdf", "kind": "Rubric"}]},
    {"id": "a6", "course_id": "c1", "course": "ITEC 6100", "title": "Assignment 3: IDS/IPS Deployment Plan", "type": "File Upload", "points": 100, "due": "2026-10-16", "status": "not_submitted", "instructions": "Draft a deployment plan for a network IDS/IPS including sensor placement and tuning strategy.", "allowed": ".pdf, .docx", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "IDS-IPS_Deployment_Guide.docx", "kind": "Guidance"}]},
    {"id": "a7", "course_id": "c1", "course": "ITEC 6100", "title": "Final Project: SOC Design", "type": "Text + File", "points": 150, "due": "2026-12-05", "status": "not_submitted", "instructions": "Design a Security Operations Center including staffing, tooling, and incident response runbooks.", "allowed": ".pdf, .zip", "late_policy": "No late work", "attempts": 1, "files": [{"name": "SOC_Design_Project_Brief.docx", "kind": "Guidance"}, {"name": "SOC_Project_Rubric.pdf", "kind": "Rubric"}, {"name": "SOC_Report_Template.docx", "kind": "Template"}]},
    {"id": "a2", "course_id": "c1", "course": "ITEC 6100", "title": "Lab 1: Threat Model", "type": "File Upload", "points": 50, "due": "2026-09-12", "status": "graded", "grade": 48, "feedback": "Excellent coverage of attack surfaces. Add mitigations for insider threats next time.", "instructions": "Build a STRIDE threat model.", "allowed": ".pdf", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "STRIDE_Threat_Model_Template.docx", "kind": "Template"}]},
    {"id": "a3", "course_id": "c2", "course": "ITEC 6220", "title": "Assignment 1: CI/CD Pipeline", "type": "Text + File", "points": 100, "due": "2026-10-05", "status": "not_submitted", "instructions": "Implement a CI/CD pipeline and document each stage.", "allowed": ".pdf, .zip", "late_policy": "No late work", "attempts": 2, "files": [{"name": "CICD_Pipeline_Instructions.docx", "kind": "Guidance"}]},
    {"id": "a8", "course_id": "c2", "course": "ITEC 6220", "title": "Assignment 2: Kubernetes Deployment Lab", "type": "File Upload", "points": 100, "due": "2026-10-19", "status": "not_submitted", "instructions": "Deploy a multi-service app to Kubernetes and document the manifests and scaling behavior.", "allowed": ".pdf, .zip", "late_policy": "10% per day", "attempts": 2, "files": [{"name": "Kubernetes_Lab_Guide.docx", "kind": "Guidance"}]},
    {"id": "a9", "course_id": "c2", "course": "ITEC 6220", "title": "Infrastructure-as-Code Terraform Project", "type": "File Upload", "points": 120, "due": "2026-11-09", "status": "not_submitted", "instructions": "Provision a cloud environment with Terraform and document the module structure.", "allowed": ".pdf, .zip", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "Terraform_Project_Guidelines.docx", "kind": "Guidance"}, {"name": "IaC_Rubric.pdf", "kind": "Rubric"}]},
    {"id": "a4", "course_id": "c3", "course": "ITEC 6350", "title": "Compliance Program Memo", "type": "File Upload", "points": 100, "due": "2026-10-09", "status": "not_submitted", "instructions": "Draft a compliance program memo for a healthcare startup.", "allowed": ".pdf, .docx", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "Compliance_Memo_Guidelines.docx", "kind": "Guidance"}, {"name": "Memo_Template.docx", "kind": "Template"}]},
    {"id": "a10", "course_id": "c3", "course": "ITEC 6350", "title": "Data Privacy Audit Report", "type": "File Upload", "points": 100, "due": "2026-10-23", "status": "not_submitted", "instructions": "Conduct a privacy audit of a sample data-processing workflow and report gaps.", "allowed": ".pdf, .docx", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "Privacy_Audit_Guide.docx", "kind": "Guidance"}]},
    {"id": "a11", "course_id": "c3", "course": "ITEC 6350", "title": "Final Capstone Memo", "type": "Text + File", "points": 150, "due": "2026-12-01", "status": "not_submitted", "instructions": "Synthesize course frameworks into an organizational compliance roadmap.", "allowed": ".pdf", "late_policy": "No late work", "attempts": 1, "files": [{"name": "Capstone_Memo_Brief.docx", "kind": "Guidance"}, {"name": "Capstone_Rubric.pdf", "kind": "Rubric"}]},
    {"id": "a5", "course_id": "c3", "course": "ITEC 6350", "title": "GDPR Case Study", "type": "File Upload", "points": 100, "due": "2026-09-11", "status": "graded", "grade": 92, "feedback": "Strong analysis of lawful basis. Watch citation formatting.", "instructions": "Analyze a GDPR enforcement action.", "allowed": ".pdf", "late_policy": "10% per day", "attempts": 1, "files": [{"name": "GDPR_Case_Study_Guidelines.docx", "kind": "Guidance"}]},
]

QUIZZES = [
    {"id": "q1", "course_id": "c1", "course": "ITEC 6100", "title": "Quiz 2: Zero Trust Concepts", "points": 20, "due": "2026-10-01", "time_limit": 15, "status": "not_attempted",
     "questions": [
        {"id": "qq1", "text": "Zero-trust assumes which of the following?", "type": "mc", "options": ["Trust internal traffic by default", "Never trust, always verify", "Only encrypt external traffic", "Firewalls are sufficient"], "answer": 1},
        {"id": "qq2", "text": "Micro-segmentation reduces lateral movement.", "type": "tf", "options": ["True", "False"], "answer": 0},
        {"id": "qq3", "text": "Which factor is NOT part of MFA?", "type": "mc", "options": ["Something you know", "Something you have", "Something you are", "Something you want"], "answer": 3},
        {"id": "qq4", "text": "Least privilege means users get maximum access.", "type": "tf", "options": ["True", "False"], "answer": 1},
     ]},
    {"id": "q2", "course_id": "c1", "course": "ITEC 6100", "title": "Quiz 1: Threat Landscape", "points": 20, "due": "2026-09-10", "time_limit": 15, "status": "graded", "score": 17,
     "questions": []},
]

DISCUSSIONS = [
    {"id": "d1", "course_id": "c1", "course": "ITEC 6100", "title": "Should organizations adopt passwordless authentication?", "due": "2026-09-28", "unread": 3, "pinned": True,
     "posts": [
        {"author": "Dr. Marcus Feld", "role": "Instructor", "date": "2026-09-15", "body": "Consider the tradeoffs between security and usability. Cite a real deployment."},
        {"author": "Maria Gonzalez", "role": "Student", "date": "2026-09-17", "body": "Passkeys reduce phishing but hardware loss is a real recovery challenge."},
     ]},
    {"id": "d2", "course_id": "c2", "course": "ITEC 6220", "title": "Kubernetes vs. serverless for startups", "due": "2026-09-30", "unread": 0, "pinned": False, "posts": [{"author": "Dr. Nadia Osei", "role": "Instructor", "date": "2026-09-18", "body": "Where does the operational overhead break even?"}]},
]

CATALOG = [
    {"id": "s1", "code": "ITEC 6400", "title": "Machine Learning for Security", "credits": 3, "term": "Spring 2027", "instructor": "Dr. Nadia Osei", "modality": "In-Person", "days": "Mon/Wed", "time": "2:00–3:15 PM", "seats": 8, "cap": 30, "waitlist": 0, "prereq": "ITEC 6040", "level": "Graduate", "subject": "ITEC"},
    {"id": "s2", "code": "ITEC 6410", "title": "Digital Forensics", "credits": 3, "term": "Spring 2027", "instructor": "Dr. Marcus Feld", "modality": "In-Person", "days": "Tue/Thu", "time": "10:00–11:15 AM", "seats": 0, "cap": 25, "waitlist": 4, "prereq": "ITEC 6100", "level": "Graduate", "subject": "ITEC"},
    {"id": "s3", "code": "ITEC 6420", "title": "Secure Software Development", "credits": 3, "term": "Spring 2027", "instructor": "Dr. Paul Brenner", "modality": "Hybrid", "days": "Fri", "time": "9:00–11:45 AM", "seats": 12, "cap": 30, "waitlist": 0, "prereq": "ITEC 6000", "level": "Graduate", "subject": "ITEC"},
    {"id": "s4", "code": "ITEC 6430", "title": "Cloud Security Architecture", "credits": 3, "term": "Spring 2027", "instructor": "Dr. Nadia Osei", "modality": "In-Person", "days": "Mon/Wed", "time": "2:00–3:15 PM", "seats": 5, "cap": 28, "waitlist": 0, "prereq": "ITEC 6220", "level": "Graduate", "subject": "ITEC"},
    {"id": "s5", "code": "ITEC 6500", "title": "Capstone Project", "credits": 3, "term": "Spring 2027", "instructor": "Dr. Elena Marsh", "modality": "In-Person", "days": "Thu", "time": "4:00–6:45 PM", "seats": 15, "cap": 20, "waitlist": 0, "prereq": "18 credits completed", "level": "Graduate", "subject": "ITEC"},
    {"id": "s6", "code": "ITEC 6210", "title": "Enterprise Systems Analysis", "credits": 3, "term": "Spring 2027", "instructor": "Dr. Paul Brenner", "modality": "Online", "days": "Async", "time": "—", "seats": 20, "cap": 40, "waitlist": 0, "prereq": "None", "level": "Graduate", "subject": "ITEC"},
]
# s4 conflicts with s1 (same time). s2 is full -> waitlist. s5 requires 18 credits (met).

DEGREE = {
    "total_required": 36, "completed": 18, "in_progress": 9,
    "categories": [
        {"name": "Core Requirements", "required": 15, "done": 12, "courses": [
            {"code": "ITEC 6000", "title": "Programming for IT", "credits": 3, "status": "completed"},
            {"code": "ITEC 6010", "title": "Foundations of IT Management", "credits": 3, "status": "completed"},
            {"code": "ITEC 6040", "title": "Database Systems", "credits": 3, "status": "completed"},
            {"code": "ITEC 6220", "title": "Cloud Infrastructure & DevOps", "credits": 3, "status": "in_progress"},
            {"code": "ITEC 6210", "title": "Enterprise Systems Analysis", "credits": 3, "status": "not_started"},
        ]},
        {"name": "Cybersecurity Concentration", "required": 12, "done": 3, "courses": [
            {"code": "ITEC 6100", "title": "Advanced Network Security", "credits": 3, "status": "in_progress"},
            {"code": "ITEC 6350", "title": "Data Privacy & Compliance", "credits": 3, "status": "in_progress"},
            {"code": "ITEC 6410", "title": "Digital Forensics", "credits": 3, "status": "planned"},
            {"code": "ITEC 6430", "title": "Cloud Security Architecture", "credits": 3, "status": "planned"},
        ]},
        {"name": "Electives", "required": 6, "done": 3, "courses": [
            {"code": "ITEC 6xxx", "title": "Elective (choose one)", "credits": 3, "status": "completed"},
            {"code": "ITEC 6xxx", "title": "Elective (choose one)", "credits": 3, "status": "not_started"},
        ]},
        {"name": "Capstone", "required": 3, "done": 0, "courses": [
            {"code": "ITEC 6500", "title": "Capstone Project", "credits": 3, "status": "planned"},
        ]},
    ],
}

TERM_GRADES = [
    {"term": "Fall 2025", "gpa": 3.83, "courses": [
        {"code": "ITEC 6000", "title": "Programming for IT", "credits": 3, "grade": "A", "points": 4.0},
        {"code": "ITEC 6010", "title": "Foundations of IT Management", "credits": 3, "grade": "A", "points": 4.0},
        {"code": "ELEC 6100", "title": "Technical Communication", "credits": 3, "grade": "A-", "points": 3.7},
    ]},
    {"term": "Spring 2026", "gpa": 3.67, "courses": [
        {"code": "ITEC 6040", "title": "Database Systems", "credits": 3, "grade": "A-", "points": 3.7},
        {"code": "ITEC 6010", "title": "Foundations of IT Management", "credits": 3, "grade": "A", "points": 4.0},
        {"code": "ELEC 6200", "title": "Statistics for IT", "credits": 3, "grade": "B+", "points": 3.3},
    ]},
]

CALENDAR = [
    {"date": "2026-09-08", "title": "Add/Drop Deadline", "type": "registration"},
    {"date": "2026-10-01", "title": "Quiz 2 — ITEC 6100", "type": "academic"},
    {"date": "2026-10-02", "title": "Assignment 2 Due — ITEC 6100", "type": "academic"},
    {"date": "2026-10-15", "title": "Fall Break", "type": "holiday"},
    {"date": "2026-11-02", "title": "Spring 2027 Registration Opens", "type": "registration"},
    {"date": "2026-11-15", "title": "Tuition Payment Deadline", "type": "billing"},
    {"date": "2026-12-07", "title": "Final Exams Begin", "type": "exam"},
    {"date": "2026-12-18", "title": "Fall 2026 Term Ends", "type": "academic"},
]
