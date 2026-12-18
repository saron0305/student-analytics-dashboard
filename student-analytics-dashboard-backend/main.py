from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from passlib.context import CryptContext
from datetime import date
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
    from datetime import datetime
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