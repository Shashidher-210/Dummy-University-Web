"""Services seed data: mail, appointments, finance, support, directory, library, career, campus, forms, notifications."""

MAIL = [
    {"id": "ml1", "folder": "inbox", "from": "Dr. Marcus Feld", "email": "marcus.feld@aldenwood.edu", "subject": "Lab 2 deadline extended", "body": "Hi Aarav,\n\nI've extended the firewall lab deadline to Friday at 11:59 PM. Let me know if you have questions during office hours.\n\nBest,\nDr. Feld", "date": "2026-09-20T09:12:00", "read": False, "starred": True},
    {"id": "ml2", "folder": "inbox", "from": "Office of the Registrar", "email": "registrar@aldenwood.edu", "subject": "Spring 2027 registration window", "body": "Dear Student,\n\nYour registration window for Spring 2027 opens November 2, 2026. Please review your degree progress and consult your advisor.\n\nRegistrar's Office", "date": "2026-09-18T14:30:00", "read": False, "starred": False},
    {"id": "ml3", "folder": "inbox", "from": "International Student Services", "email": "iss@aldenwood.edu", "subject": "Travel signature reminder", "body": "Hello Aarav,\n\nYour current travel signature expires in February. If you plan to travel internationally, submit a travel signature request at least 10 business days in advance.\n\nISS Team", "date": "2026-09-15T11:00:00", "read": True, "starred": False},
    {"id": "ml4", "folder": "inbox", "from": "Student Financial Services", "email": "billing@aldenwood.edu", "subject": "Fall 2026 statement available", "body": "Your Fall 2026 billing statement is now available. Balance due: $4,820.00 by November 15, 2026.", "date": "2026-09-10T08:00:00", "read": True, "starred": False},
    {"id": "ml5", "folder": "inbox", "from": "Aldenwood Library", "email": "library@aldenwood.edu", "subject": "Item due soon", "body": "The book 'Applied Cryptography' is due September 30. Renew online if you need more time.", "date": "2026-09-09T16:45:00", "read": True, "starred": False},
    {"id": "ml6", "folder": "inbox", "from": "Career Services", "email": "career@aldenwood.edu", "subject": "New internships for IT graduate students", "body": "Several new cybersecurity internships were posted this week. Visit Career Services to view and apply.", "date": "2026-09-05T10:20:00", "read": True, "starred": False},
    {"id": "ml7", "folder": "sent", "from": "Aarav Reddy", "email": "aarav.reddy@aldenwood.edu", "to": "elena.marsh@aldenwood.edu", "subject": "Question about capstone timeline", "body": "Dear Dr. Marsh,\n\nCould we discuss the capstone timeline during your office hours next week?\n\nThank you,\nAarav", "date": "2026-09-19T13:00:00", "read": True, "starred": False},
    {"id": "ml8", "folder": "drafts", "from": "Aarav Reddy", "email": "aarav.reddy@aldenwood.edu", "to": "iss@aldenwood.edu", "subject": "CPT inquiry (draft)", "body": "I would like to learn about CPT eligibility for summer...", "date": "2026-09-21T18:00:00", "read": True, "starred": False},
]

APPOINTMENTS = [
    {"id": "ap1", "with": "Dr. Elena Marsh", "type": "Academic Advising", "date": "2026-10-03T14:00:00", "duration": 30, "format": "In-Person", "location": "Whitfield Hall 410", "status": "upcoming", "reason": "Capstone planning"},
    {"id": "ap2", "with": "Ms. Carolyn Vega", "type": "International Advisor", "date": "2026-10-07T10:30:00", "duration": 30, "format": "Video", "location": "Zoom link provided", "status": "upcoming", "reason": "Travel signature"},
    {"id": "ap3", "with": "Dr. Marcus Feld", "type": "Office Hours", "date": "2026-10-09T15:00:00", "duration": 20, "format": "In-Person", "location": "Kessler Hall 220", "status": "upcoming", "reason": "Assignment 2 review"},
    {"id": "ap4", "with": "James Whitaker", "type": "Career Advising", "date": "2026-08-28T11:00:00", "duration": 45, "format": "In-Person", "location": "Career Center", "status": "completed", "reason": "Resume review"},
    {"id": "ap5", "with": "Dr. Nadia Osei", "type": "Office Hours", "date": "2026-08-20T13:00:00", "duration": 20, "format": "Video", "location": "Zoom", "status": "completed", "reason": "Docker setup"},
    {"id": "ap6", "with": "Dr. Elena Marsh", "type": "Academic Advising", "date": "2026-08-15T09:00:00", "duration": 30, "format": "In-Person", "location": "Whitfield 410", "status": "cancelled", "reason": "Course selection"},
]

STAFF_FOR_BOOKING = ["Dr. Elena Marsh", "Dr. Marcus Feld", "Dr. Nadia Osei", "Dr. Paul Brenner", "Ms. Carolyn Vega", "James Whitaker", "Linda Park (Registrar)", "Robert Chen (Financial Services)", "Dr. Amina Yusuf (Wellness)", "IT Help Desk"]

FINANCE = {
    "balance": 4820.00, "amount_due": 4820.00, "due_date": "2026-11-15", "past_due": False,
    "ledger": [
        {"date": "2026-08-15", "desc": "Tuition — Fall 2026 (9 credits)", "type": "charge", "amount": 12150.00},
        {"date": "2026-08-15", "desc": "Technology Fee", "type": "charge", "amount": 320.00},
        {"date": "2026-08-15", "desc": "Student Services Fee", "type": "charge", "amount": 250.00},
        {"date": "2026-08-15", "desc": "International Student Fee", "type": "charge", "amount": 180.00},
        {"date": "2026-08-20", "desc": "Graduate Merit Scholarship", "type": "aid", "amount": -4000.00},
        {"date": "2026-08-25", "desc": "Payment — Bank Transfer", "type": "payment", "amount": -4080.00},
        {"date": "2026-09-01", "desc": "Health Insurance (Fall)", "type": "charge", "amount": 1200.00},
        {"date": "2026-09-05", "desc": "Payment Plan Installment 1", "type": "payment", "amount": -1200.00},
    ],
    "aid": [{"name": "Graduate Merit Scholarship", "awarded": 8000.00, "accepted": 8000.00, "disbursed": 4000.00, "status": "Active"}],
    "plan": {"name": "Fall 2026 Installment Plan", "total": 6020.00, "paid": 1200.00, "installments": [
        {"n": 1, "due": "2026-09-05", "amount": 1200.00, "status": "paid"},
        {"n": 2, "due": "2026-10-15", "amount": 1200.00, "status": "upcoming"},
        {"n": 3, "due": "2026-11-15", "amount": 1210.00, "status": "upcoming"},
        {"n": 4, "due": "2026-12-15", "amount": 1210.00, "status": "upcoming"},
        {"n": 5, "due": "2027-01-15", "amount": 1200.00, "status": "upcoming"},
    ]},
    "tax_documents": [{"year": "2025", "form": "1098-T (Sample)", "id": "tax-2025"}],
}

TICKETS = [
    {"id": "TCK-100482", "subject": "Cannot access LMS course shell", "category": "LMS", "status": "In Progress", "priority": "High", "group": "LMS Support", "assigned": "Derek Nolan", "created": "2026-09-19T09:00:00", "updated": "2026-09-20T10:00:00", "sla": "8 business hours", "description": "The ITEC 6100 course shell shows a 403 error when I open Modules.",
     "comments": [{"author": "Derek Nolan", "date": "2026-09-20T10:00:00", "body": "We're investigating an enrollment sync issue. Will update by EOD."}],
     "history": [{"date": "2026-09-19T09:00:00", "from": "—", "to": "Submitted"}, {"date": "2026-09-19T11:00:00", "from": "Submitted", "to": "Assigned"}, {"date": "2026-09-20T10:00:00", "from": "Assigned", "to": "In Progress"}]},
    {"id": "TCK-100455", "subject": "Wi-Fi drops in Kessler Hall", "category": "Wi-Fi", "status": "Waiting for Student", "priority": "Medium", "group": "Network Ops", "assigned": "Priya Anand", "created": "2026-09-14T13:00:00", "updated": "2026-09-16T09:00:00", "sla": "1 business day", "description": "Wi-Fi disconnects intermittently in room 214.", "comments": [{"author": "Priya Anand", "date": "2026-09-16T09:00:00", "body": "Can you confirm your device MAC address?"}], "history": [{"date": "2026-09-14T13:00:00", "from": "—", "to": "Submitted"}, {"date": "2026-09-15T09:00:00", "from": "Submitted", "to": "In Progress"}, {"date": "2026-09-16T09:00:00", "from": "In Progress", "to": "Waiting for Student"}]},
    {"id": "TCK-100390", "subject": "Email quota increase", "category": "University Email", "status": "Resolved", "priority": "Low", "group": "Email Team", "assigned": "Sam Ortiz", "created": "2026-08-30T10:00:00", "updated": "2026-09-01T14:00:00", "sla": "2 business days", "description": "Need more mailbox storage.", "comments": [{"author": "Sam Ortiz", "date": "2026-09-01T14:00:00", "body": "Quota increased to 50GB. Please confirm resolution."}], "history": [{"date": "2026-08-30T10:00:00", "from": "—", "to": "Submitted"}, {"date": "2026-09-01T14:00:00", "from": "In Progress", "to": "Resolved"}], "resolution": "Mailbox quota increased to 50GB."},
    {"id": "TCK-100201", "subject": "Software license for VMware", "category": "Software", "status": "Closed", "priority": "Low", "group": "Software Team", "assigned": "Sam Ortiz", "created": "2026-08-10T10:00:00", "updated": "2026-08-12T09:00:00", "sla": "3 business days", "description": "Request VMware Workstation license.", "comments": [], "history": [{"date": "2026-08-10T10:00:00", "from": "—", "to": "Submitted"}, {"date": "2026-08-12T09:00:00", "from": "Resolved", "to": "Closed"}], "resolution": "License key emailed."},
]

TICKET_CATEGORIES = ["Login & Access", "LMS", "University Email", "Wi-Fi", "Devices", "Software", "Classroom Technology", "Billing Question", "Registration Issue", "Housing", "Library", "International Services", "General Support"]

KNOWLEDGE = [
    {"id": "kb1", "title": "How to reset your Aldenwood password", "category": "Login & Access", "views": 2140, "body": "Visit account.aldenwood.edu, click 'Forgot Password', and follow the emailed link. Contact the Help Desk if you are locked out."},
    {"id": "kb2", "title": "Connecting to AldenwoodSecure Wi-Fi", "category": "Wi-Fi", "views": 1890, "body": "Select the AldenwoodSecure network and sign in with your university credentials. Accept the certificate when prompted."},
    {"id": "kb3", "title": "Accessing your LMS courses", "category": "LMS", "views": 1520, "body": "Log in to the portal, open LMS from the quick-launch row, and select your current course. Past courses appear in read-only mode."},
    {"id": "kb4", "title": "Setting up university email on mobile", "category": "University Email", "views": 980, "body": "Use the Outlook or Mail app with your @aldenwood.edu address and university password."},
]

DIRECTORY = [
    {"id": "st1", "name": "Dr. Elena Marsh", "title": "Associate Professor & Graduate Advisor", "dept": "College of Computing & Engineering", "expertise": "Data Privacy, Compliance", "education": "Ph.D. Information Systems, Carnegie Mellon", "office": "Whitfield Hall 410", "campus": "Riverton Main", "phone": "(555) 010-4410", "email": "elena.marsh@aldenwood.edu", "hours": "Tue/Thu 2–4 PM", "languages": "English, Spanish", "bio": "Dr. Marsh researches privacy-preserving systems and advises graduate IT students.", "book": True},
    {"id": "st2", "name": "Dr. Marcus Feld", "title": "Professor of Cybersecurity", "dept": "College of Computing & Engineering", "expertise": "Network Security, Forensics", "education": "Ph.D. Computer Science, Georgia Tech", "office": "Kessler Hall 220", "campus": "Riverton Main", "phone": "(555) 010-4220", "email": "marcus.feld@aldenwood.edu", "hours": "Mon/Wed 1–3 PM", "languages": "English", "bio": "Dr. Feld leads the network security lab and teaches advanced security courses.", "book": True},
    {"id": "st3", "name": "Dr. Nadia Osei", "title": "Assistant Professor", "dept": "College of Computing & Engineering", "expertise": "Cloud, DevOps, Databases", "education": "Ph.D. Computing, University of Toronto", "office": "Kessler Hall 118", "campus": "Riverton Main", "phone": "(555) 010-4118", "email": "nadia.osei@aldenwood.edu", "hours": "Tue/Thu 11–12 PM", "languages": "English, French", "bio": "Dr. Osei specializes in cloud-native systems and data engineering.", "book": True},
    {"id": "st4", "name": "Dr. Paul Brenner", "title": "Professor of IT Management", "dept": "College of Computing & Engineering", "expertise": "IT Governance, Systems Analysis", "education": "Ph.D. MIS, Indiana University", "office": "Whitfield Hall 305", "campus": "Riverton Main", "phone": "(555) 010-4305", "email": "paul.brenner@aldenwood.edu", "hours": "Fri 1–3 PM", "languages": "English", "bio": "Dr. Brenner teaches IT management and enterprise systems.", "book": True},
    {"id": "st5", "name": "Ms. Carolyn Vega", "title": "International Student Advisor (DSO)", "dept": "International Student Services", "expertise": "F-1/J-1 Advising, SEVIS", "education": "M.A. International Education, NYU", "office": "Halloran Center 120", "campus": "Riverton Main", "phone": "(555) 010-3120", "email": "carolyn.vega@aldenwood.edu", "hours": "Mon–Fri 9–4 PM", "languages": "English, Portuguese", "bio": "Carolyn advises international students on immigration and compliance matters.", "book": True},
    {"id": "st6", "name": "James Whitaker", "title": "Career Advisor", "dept": "Career Services", "expertise": "Tech Careers, Interviewing", "education": "M.Ed. Counseling, Ohio State", "office": "Career Center 210", "campus": "Riverton Main", "phone": "(555) 010-5210", "email": "james.whitaker@aldenwood.edu", "hours": "Mon–Wed 10–4 PM", "languages": "English", "bio": "James supports graduate students in tech job searches.", "book": True},
    {"id": "st7", "name": "Linda Park", "title": "Associate Registrar", "dept": "Office of the Registrar", "expertise": "Records, Enrollment", "education": "B.A. Administration", "office": "Admin Building 100", "campus": "Riverton Main", "phone": "(555) 010-2100", "email": "linda.park@aldenwood.edu", "hours": "Mon–Fri 8–5 PM", "languages": "English, Korean", "bio": "Linda oversees student records and enrollment verification.", "book": False},
    {"id": "st8", "name": "Robert Chen", "title": "Financial Services Counselor", "dept": "Student Financial Services", "expertise": "Billing, Payment Plans", "education": "MBA Finance", "office": "Admin Building 145", "campus": "Riverton Main", "phone": "(555) 010-2145", "email": "robert.chen@aldenwood.edu", "hours": "Mon–Fri 9–4 PM", "languages": "English, Mandarin", "bio": "Robert helps students with billing and payment plans.", "book": True},
    {"id": "st9", "name": "Dr. Amina Yusuf", "title": "Director of Student Wellness", "dept": "Health & Wellness Center", "expertise": "Counseling, Wellbeing", "education": "Psy.D. Clinical Psychology", "office": "Wellness Center", "campus": "Riverton Main", "phone": "(555) 010-6000", "email": "amina.yusuf@aldenwood.edu", "hours": "Mon–Fri 9–5 PM", "languages": "English, Arabic", "bio": "Dr. Yusuf leads counseling and wellness programs.", "book": True},
    {"id": "st10", "name": "Grace Holloway", "title": "Head Librarian", "dept": "Aldenwood Library", "expertise": "Research, Databases", "education": "M.L.I.S., Michigan", "office": "Library 300", "campus": "Riverton Main", "phone": "(555) 010-7300", "email": "grace.holloway@aldenwood.edu", "hours": "Mon–Fri 9–5 PM", "languages": "English", "bio": "Grace manages library services and research support.", "book": True},
    {"id": "st11", "name": "Dr. Helen Ashford", "title": "Dean, College of Computing & Engineering", "dept": "Academic Leadership", "expertise": "—", "education": "Ph.D. Computer Engineering", "office": "Kessler Hall 500", "campus": "Riverton Main", "phone": "(555) 010-4000", "email": "dean.cce@aldenwood.edu", "hours": "By appointment", "languages": "English", "bio": "Dean Ashford leads the college.", "book": False},
    {"id": "st12", "name": "Dr. Gregory Vale", "title": "University President", "dept": "Office of the President", "expertise": "—", "education": "Ph.D. Education Policy", "office": "Admin Building 500", "campus": "Riverton Main", "phone": "(555) 010-1000", "email": "president@aldenwood.edu", "hours": "—", "languages": "English", "bio": "Dr. Vale serves as the 14th president of Aldenwood University.", "book": False},
]

LIBRARY = {
    "items": [
        {"id": "lib1", "title": "Applied Cryptography", "author": "Bruce Schneier", "format": "Book", "call": "QA76.9.A25", "available": False, "location": "3rd Floor", "subject": "Security"},
        {"id": "lib2", "title": "The Phoenix Project", "author": "Gene Kim", "format": "Book", "call": "HD30.2", "available": True, "location": "2nd Floor", "subject": "DevOps"},
        {"id": "lib3", "title": "Database Internals", "author": "Alex Petrov", "format": "E-Book", "call": "—", "available": True, "location": "Online", "subject": "Databases"},
        {"id": "lib4", "title": "Zero Trust Networks", "author": "Evan Gilman", "format": "Book", "call": "TK5105.59", "available": True, "location": "3rd Floor", "subject": "Security"},
        {"id": "lib5", "title": "GDPR: A Practical Guide", "author": "Alan Calder", "format": "E-Book", "call": "—", "available": True, "location": "Online", "subject": "Compliance"},
        {"id": "lib6", "title": "Kubernetes in Action", "author": "Marko Lukša", "format": "Book", "call": "QA76.585", "available": True, "location": "2nd Floor", "subject": "Cloud"},
    ],
    "loans": [
        {"id": "loan1", "title": "Applied Cryptography", "due": "2026-09-30", "renewals": 1, "fine": 0.0},
        {"id": "loan2", "title": "Security Engineering", "due": "2026-10-12", "renewals": 0, "fine": 0.0},
        {"id": "loan3", "title": "Cloud Native Patterns", "due": "2026-10-20", "renewals": 0, "fine": 0.0},
    ],
    "databases": [{"name": "IEEE Xplore", "desc": "Engineering & CS journals"}, {"name": "ACM Digital Library", "desc": "Computing research"}, {"name": "JSTOR", "desc": "Academic archive"}],
    "reservations": [{"room": "Study Room 4B", "date": "2026-10-04T15:00:00", "duration": 120}],
}

CAREER = {
    "jobs": [
        {"id": "job1", "title": "Cybersecurity Intern", "employer": "Vertex Cloud Systems", "location": "Columbus, OH", "type": "Internship", "posted": "2026-09-18", "desc": "Assist the security team with vulnerability assessments and monitoring."},
        {"id": "job2", "title": "Cloud Engineer (New Grad)", "employer": "Northwind Analytics", "location": "Remote", "type": "Full-time", "posted": "2026-09-15", "desc": "Build and maintain cloud infrastructure and CI/CD pipelines."},
        {"id": "job3", "title": "IT Security Analyst", "employer": "Riverton Health Network", "location": "Riverton, OH", "type": "Full-time", "posted": "2026-09-12", "desc": "Monitor security events and support compliance audits."},
        {"id": "job4", "title": "DevOps Co-op", "employer": "BlueHarbor Fintech", "location": "Cincinnati, OH", "type": "Co-op", "posted": "2026-09-10", "desc": "Support container orchestration and deployment automation."},
        {"id": "job5", "title": "Data Privacy Associate", "employer": "Meridian Legal Tech", "location": "Remote", "type": "Full-time", "posted": "2026-09-08", "desc": "Assist with privacy program implementation and GDPR/CCPA compliance."},
    ],
    "applications": [
        {"job": "Cybersecurity Intern", "employer": "Vertex Cloud Systems", "status": "Under Review", "date": "2026-09-19"},
        {"job": "IT Security Analyst", "employer": "Riverton Health Network", "status": "Submitted", "date": "2026-09-13"},
    ],
    "events": [
        {"title": "Tech Career Fair", "date": "2026-10-10", "location": "Student Union Ballroom"},
        {"title": "Resume Workshop", "date": "2026-10-05", "location": "Career Center 210"},
        {"title": "Mock Interview Day", "date": "2026-10-18", "location": "Career Center"},
    ],
}

CAMPUS = {
    "housing": {"assignment": "Maple Ridge Graduate Apartments — Apt 6B", "roommate": "Single occupancy", "contract": "2025-08-10 to 2027-05-20", "move_in": "2025-08-10", "charges": "$4,200/semester"},
    "maintenance": [{"id": "mr1", "issue": "Kitchen faucet leak", "status": "Scheduled", "date": "2026-09-22"}],
    "dining": {"plan": "Graduate Flex 150", "balance": 412.50, "transactions": [{"date": "2026-09-20", "location": "Kessler Café", "amount": 8.75}, {"date": "2026-09-19", "location": "Main Dining Hall", "amount": 12.00}, {"date": "2026-09-18", "location": "Library Coffee Bar", "amount": 4.25}]},
    "events": [
        {"id": "ev1", "title": "International Student Coffee Hour", "date": "2026-09-26", "location": "Halloran Center", "category": "Social"},
        {"id": "ev2", "title": "Cybersecurity Guest Lecture", "date": "2026-10-01", "location": "Kessler Auditorium", "category": "Academic"},
        {"id": "ev3", "title": "Fall Homecoming", "date": "2026-10-17", "location": "Main Quad", "category": "Campus"},
        {"id": "ev4", "title": "Graduate Research Symposium", "date": "2026-11-05", "location": "Whitfield Hall", "category": "Academic"},
    ],
    "clubs": [
        {"name": "Cybersecurity Club", "members": 82, "desc": "Weekly CTF practice and speaker events."},
        {"name": "International Students Association", "members": 240, "desc": "Community and cultural programming."},
        {"name": "Graduate Computing Society", "members": 130, "desc": "Research and networking for grad students."},
    ],
    "news": [
        {"title": "Aldenwood opens new cybersecurity lab", "date": "2026-09-15", "summary": "The College of Computing unveils a state-of-the-art security operations lab."},
        {"title": "Graduate research funding expanded", "date": "2026-09-08", "summary": "New fellowships available for IT graduate students."},
        {"title": "Library extends 24-hour access", "date": "2026-09-01", "summary": "The main library now offers overnight study access during the term."},
    ],
}

FORMS = [
    {"id": "f1", "name": "Official Transcript Request", "category": "Registrar", "fee": "$10", "processing": "3–5 business days", "desc": "Request an official sealed transcript sent to a recipient of your choice."},
    {"id": "f2", "name": "Enrollment Verification", "category": "Registrar", "fee": "Free", "processing": "1–2 business days", "desc": "Official proof of your enrollment status."},
    {"id": "f3", "name": "Graduation Application", "category": "Academic", "fee": "$50", "processing": "Reviewed each term", "desc": "Apply to graduate and confirm degree eligibility."},
    {"id": "f4", "name": "Course Withdrawal", "category": "Academic", "fee": "Free", "processing": "2–3 business days", "desc": "Withdraw from a course within the policy window."},
    {"id": "f5", "name": "Leave of Absence", "category": "Academic", "fee": "Free", "processing": "5 business days", "desc": "Request an approved leave of absence."},
    {"id": "f6", "name": "Legal Name Change", "category": "Registrar", "fee": "Free", "processing": "5–7 business days", "desc": "Update your legal name with supporting documentation."},
    {"id": "f7", "name": "FERPA Release Authorization", "category": "General", "fee": "Free", "processing": "1 business day", "desc": "Authorize release of your education records."},
    {"id": "f8", "name": "Address Update Request", "category": "General", "fee": "Free", "processing": "1–2 business days", "desc": "Update your physical or mailing address."},
    {"id": "f9", "name": "Accommodation Request", "category": "Accessibility", "fee": "Free", "processing": "5 business days", "desc": "Request academic accommodations."},
    {"id": "f10", "name": "Tuition Appeal", "category": "Financial", "fee": "Free", "processing": "10 business days", "desc": "Appeal tuition charges for extenuating circumstances."},
    {"id": "f11", "name": "Refund Request", "category": "Financial", "fee": "Free", "processing": "7 business days", "desc": "Request a refund of overpayment."},
    {"id": "f12", "name": "Parking Permit Application", "category": "General", "fee": "$120", "processing": "Immediate", "desc": "Apply for a campus parking permit."},
    {"id": "f13", "name": "Immunization Record Submission", "category": "General", "fee": "Free", "processing": "3 business days", "desc": "Submit required immunization records."},
    {"id": "f14", "name": "Emergency Contact Update", "category": "General", "fee": "Free", "processing": "Immediate", "desc": "Update your emergency contact information."},
    {"id": "f15", "name": "Program Change Request", "category": "Academic", "fee": "Free", "processing": "5 business days", "desc": "Request a change of concentration or program."},
]

INTL_REQUESTS = [
    {"id": "ir1", "name": "Travel Signature Request", "desc": "Request an updated I-20 travel endorsement before international travel.", "eligibility": "Active F-1 status with valid I-20."},
    {"id": "ir2", "name": "CPT Authorization Request", "desc": "Curricular Practical Training for course-related employment.", "eligibility": "One academic year completed; job related to program."},
    {"id": "ir3", "name": "OPT Recommendation Request", "desc": "Optional Practical Training work authorization recommendation.", "eligibility": "Near program completion."},
    {"id": "ir4", "name": "Reduced Course Load Request", "desc": "Request authorization for fewer than full-time credits.", "eligibility": "Academic or medical qualifying reasons."},
    {"id": "ir5", "name": "Program Extension Request", "desc": "Extend your program end date on the I-20.", "eligibility": "Valid academic reason before I-20 expiry."},
    {"id": "ir6", "name": "Enrollment/Invitation Letter", "desc": "Request an official enrollment or invitation letter.", "eligibility": "Enrolled students."},
]

INTL_FAQS = [
    {"q": "How do I maintain my F-1 status?", "a": "Enroll full-time each term, keep your I-20 valid, report address changes within 10 days, and consult an advisor before any changes.", "cat": "Enrollment"},
    {"q": "When should I request a travel signature?", "a": "At least 10 business days before international travel. Signatures are valid for 12 months.", "cat": "Travel"},
    {"q": "Am I eligible for CPT?", "a": "Generally after completing one academic year, if the employment is integral to your program. Consult ISS for guidance.", "cat": "Employment"},
    {"q": "Do I need to file taxes?", "a": "International students generally have U.S. tax obligations. The university offers workshops and software; this is not legal advice.", "cat": "Taxes"},
]
