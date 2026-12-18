from pydantic import BaseModel
from typing import Dict, Optional

class LoginRequest(BaseModel):
    role: str        # "admin", "teacher", "student"
    user_id: str     # e.g., "ADMIN01", "T101", "S201"
    password: str

class TeacherCreate(BaseModel):
    id: str
    name: str
    email: Optional[str] = ""
    phone: Optional[str] = ""
    department: str
    designation: Optional[str] = "Assistant Professor"
    qualification: Optional[str] = ""
    experience: Optional[int] = 0
    subjects: Optional[str] = ""
    status: Optional[str] = "Active"
    password: str

class TeacherUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    qualification: Optional[str] = None
    experience: Optional[int] = None
    subjects: Optional[str] = None
    status: Optional[str] = None

class DeptUpdate(BaseModel):
    department: str

class StudentCreate(BaseModel):
    id: str
    name: str
    department: str
    password: str

class MarksUpdate(BaseModel):
    marks: Dict[str, int]
    attendancePercentage: int
    todayStatus: Optional[str] = None

class PasswordChange(BaseModel):
    role: str        # "teacher" or "student"
    user_id: str
    old_password: str
    new_password: str

class AnnouncementCreate(BaseModel):
    title: str       # e.g., "Academic", "Examination", "Holiday"
    text: str
    author: str      # e.g., "Admin" or "Dr. Karthik"