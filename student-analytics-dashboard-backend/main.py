from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from pydantic import BaseModel
from datetime import date, datetime
import time
import uuid

from firebase_config import db
from models import (
    LoginRequest,
    TeacherCreate,
    TeacherUpdate,
    DeptUpdate,
    StudentCreate,
    MarksUpdate,
    PasswordChange,
    AnnouncementCreate,
)

app = FastAPI(title="Cloud Student Performance Analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Password Hashing Setup
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


# ================= QR ATTENDANCE MODELS & HELPER =================

class CreateSessionRequest(BaseModel):
    department: str
    teacher_id: str
    subject: str
    starts_at: int
    expires_at: int
    network_ip: str = ""  # "AUTO" -> server detects, "" -> any network, or custom IP

class ScanAttendanceRequest(BaseModel):
    session_id: str
    student_id: str
    student_department: str

def get_client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else ""


# ================= AUTHENTICATION ROUTE =================

@app.post("/api/login")
def login_user(payload: LoginRequest):
    if payload.role == "admin":
        if payload.user_id == "ADMIN01" and payload.password == "admin123":
            return {
                "role": "admin",
                "data": {"id": "ADMIN01", "name": "Super Admin"},
            }
        raise HTTPException(status_code=401, detail="Invalid Admin ID or Password")

    elif payload.role == "teacher":
        doc = db.collection("teachers").document(payload.user_id).get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="Teacher ID not found")

        teacher_data = doc.to_dict()
        if not verify_password(payload.password, teacher_data.get("password", "")):
            raise HTTPException(status_code=401, detail="Incorrect Password")

        teacher_data.pop("password", None)
        return {"role": "teacher", "data": teacher_data}

    elif payload.role == "student":
        doc = db.collection("students").document(payload.user_id).get()
        if not doc.exists:
            raise HTTPException(status_code=404, detail="Student ID not found")

        student_data = doc.to_dict()
        if not verify_password(payload.password, student_data.get("password", "")):
            raise HTTPException(status_code=401, detail="Incorrect Password")

        student_data.pop("password", None)
        return {"role": "student", "data": student_data}

    raise HTTPException(status_code=400, detail="Invalid Role")


# ================= ADMIN: TEACHER ROUTES =================

@app.get("/api/teachers")
def get_teachers():
    docs = db.collection("teachers").stream()
    result = []
    for doc in docs:
        d = doc.to_dict()
        d.pop("password", None)
        result.append(d)
    return result

@app.post("/api/teachers")
def create_teacher(teacher: TeacherCreate):
    doc_ref = db.collection("teachers").document(teacher.id)
    if doc_ref.get().exists:
        raise HTTPException(status_code=400, detail="Teacher ID already exists")

    teacher_dict = teacher.dict()
    teacher_dict["password"] = hash_password(teacher.password)
    doc_ref.set(teacher_dict)
    return {"message": "Teacher created successfully"}

@app.put("/api/teachers/{teacher_id}")
def update_teacher_details(teacher_id: str, payload: TeacherUpdate):
    doc_ref = db.collection("teachers").document(teacher_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Teacher not found")

    update_data = {k: v for k, v in payload.dict().items() if v is not None}
    doc_ref.update(update_data)
    return {"message": "Teacher details updated successfully"}

@app.put("/api/teachers/{teacher_id}/department")
def update_teacher_department(teacher_id: str, payload: DeptUpdate):
    doc_ref = db.collection("teachers").document(teacher_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Teacher not found")
    doc_ref.update({"department": payload.department})
    return {"message": "Department updated"}

@app.delete("/api/teachers/{teacher_id}")
def delete_teacher(teacher_id: str):
    doc_ref = db.collection("teachers").document(teacher_id)
    if not doc_ref.get().exists:
        raise HTTPException(status_code=404, detail="Teacher not found")
    doc_ref.delete()
    return {"message": "Teacher deleted successfully"}


# ================= ADMIN, TEACHER & STUDENT ROUTES =================

@app.get("/api/students")
def get_all_students(department: str = None):
    students_ref = db.collection("students")
    if department:
        docs = students_ref.where("department", "==", department).stream()
    else:
        docs = students_ref.stream()

    result = []
    for doc in docs:
        d = doc.to_dict()
        d.pop("password", None)
        result.append(d)
    return result

@app.get("/api/students/{student_id}")
def get_single_student(student_id: str):
    doc = db.collection("students").document(student_id).get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Student not found")
    d = doc.to_dict()
    d.pop("password", None)
    return d

@app.post("/api/students")
def create_student(student: StudentCreate):
    doc_ref = db.collection("students").document(student.id)
    if doc_ref.get().exists:
        raise HTTPException(status_code=400, detail="Student ID already exists")

    new_student = {
        "id": student.id,
        "name": student.name,
        "department": student.department,
        "password": hash_password(student.password),
        "attendancePercentage": 100,
        "attendanceHistory": [],
        "marks": {"subject1": 0, "subject2": 0, "subject3": 0},
    }
    doc_ref.set(new_student)
    return {"message": "Student created successfully"}

@app.put("/api/students/{student_id}/performance")
def update_student_performance(student_id: str, payload: MarksUpdate):
    doc_ref = db.collection("students").document(student_id)
    doc = doc_ref.get()
    if not doc.exists:
        raise HTTPException(status_code=404, detail="Student not found")

    current_data = doc.to_dict()
    history = current_data.get("attendanceHistory", [])

    if payload.todayStatus:
        today_str = str(date.today())
        history.insert(0, {"date": today_str, "status": payload.todayStatus})

    doc_ref.update({
        "marks": payload.marks,
        "attendancePercentage": payload.attendancePercentage,
        "attendanceHistory": history,
    })
    return {"message": "Performance updated in cloud"}


# ================= QR ATTENDANCE VALIDATION ROUTES =================

@app.post("/api/attendance/session")
def create_attendance_session(data: CreateSessionRequest, request: Request):
    session_id = str(uuid.uuid4())[:8].upper()
    server_ip = get_client_ip(request)
    final_ip = server_ip if data.network_ip == "AUTO" else data.network_ip

    session_doc = {
        "session_id": session_id,
        "department": data.department,
        "teacher_id": data.teacher_id,
        "subject": data.subject,
        "starts_at": data.starts_at,
        "expires_at": data.expires_at,
        "network_ip": final_ip,
        "scanned_students": [],
        "created_at": int(time.time() * 1000),
    }
    db.collection("attendance_sessions").document(session_id).set(session_doc)
    return {"session_id": session_id, "network_ip": final_ip}


@app.post("/api/attendance/scan")
def scan_attendance(data: ScanAttendanceRequest, request: Request):
    session_ref = db.collection("attendance_sessions").document(data.session_id)
    session_doc = session_ref.get()

    if not session_doc.exists:
        raise HTTPException(status_code=404, detail="Invalid QR session.")

    session = session_doc.to_dict()
    now_ms = int(time.time() * 1000)

    # 1. Department check
    if session["department"] != data.student_department:
        raise HTTPException(
            status_code=403,
            detail=f"This QR is for {session['department']} department only.",
        )

    # 2. Time lock check
    if now_ms < session["starts_at"]:
        raise HTTPException(status_code=400, detail="Class has not started yet.")
    if now_ms > session["expires_at"]:
        raise HTTPException(status_code=400, detail="Class QR session has expired.")

    # 3. Duplicate scan check
    scanned = session.get("scanned_students", [])
    if data.student_id in scanned:
        raise HTTPException(
            status_code=409,
            detail="Attendance already marked for this class!",
        )

    # 4. Network IP lock check
    if session.get("network_ip"):
        student_ip = get_client_ip(request)
        if student_ip != session["network_ip"]:
            raise HTTPException(
                status_code=403,
                detail="Wrong network! Connect to the classroom Wi-Fi.",
            )

    # Mark student as scanned in session
    scanned.append(data.student_id)
    session_ref.update({"scanned_students": scanned})

    # Update student's attendance in Firestore
    student_ref = db.collection("students").document(data.student_id)
    student_doc = student_ref.get()
    if student_doc.exists:
        st_data = student_doc.to_dict()
        current_att = int(st_data.get("attendancePercentage", 0))
        new_att = min(100, current_att + 1)
        history = st_data.get("attendanceHistory", [])
        history.insert(0, {"date": str(date.today()), "status": "Present"})
        student_ref.update({
            "attendancePercentage": new_att,
            "attendanceHistory": history,
        })

    return {
        "status": "success",
        "message": f"Attendance marked as Present for {session['subject']}!",
    }


# ================= CHANGE PASSWORD =================

@app.put("/api/change-password")
def change_password(payload: PasswordChange):
    collection_name = "teachers" if payload.role == "teacher" else "students"
    doc_ref = db.collection(collection_name).document(payload.user_id)
    doc = doc_ref.get()

    if not doc.exists:
        raise HTTPException(status_code=404, detail="User not found")

    user_data = doc.to_dict()
    if not verify_password(payload.old_password, user_data.get("password", "")):
        raise HTTPException(status_code=401, detail="Current password is incorrect")

    doc_ref.update({"password": hash_password(payload.new_password)})
    return {"message": "Password changed successfully"}


# ================= LIVE ANNOUNCEMENTS =================

@app.get("/api/announcements")
def get_announcements():
    docs = (
        db.collection("announcements")
        .order_by("timestamp", direction="DESCENDING")
        .limit(10)
        .stream()
    )
    result = []
    for doc in docs:
        d = doc.to_dict()
        d["id"] = doc.id
        result.append(d)
    return result

@app.post("/api/announcements")
def create_announcement(payload: AnnouncementCreate):
    now = datetime.now()
    data = {
        "title": payload.title,
        "text": payload.text,
        "author": payload.author,
        "time": now.strftime("%d %b %Y, %I:%M %p"),
        "timestamp": now.timestamp(),
    }
    db.collection("announcements").add(data)
    return {"message": "Announcement posted successfully"}