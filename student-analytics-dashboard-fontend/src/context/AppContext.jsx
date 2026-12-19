import { createContext, useState, useContext, useEffect } from 'react';

const AppContext = createContext();
const API_URL = 'https://student-analytics-dashboard-1-s178.onrender.com/api';

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('eduTrackUser');
    return saved ? JSON.parse(saved) : null;
  });

  const [teachers, setTeachers] = useState([]);
  const [students, setStudents] = useState([]);
  const [announcements, setAnnouncements] = useState([]);

  // Fetch all data from FastAPI + Firebase
  const fetchAllData = async () => {
    try {
      const [tRes, sRes, aRes] = await Promise.all([
        fetch(`${API_URL}/teachers`),
        fetch(`${API_URL}/students`),
        fetch(`${API_URL}/announcements`),
      ]);
      if (tRes.ok) setTeachers(await tRes.json());
      if (sRes.ok) setStudents(await sRes.json());
      if (aRes.ok) setAnnouncements(await aRes.json());
    } catch (err) {
      console.error('Backend connection failed:', err);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Admin: Add Teacher
  const addTeacher = async (teacher) => {
    const res = await fetch(`${API_URL}/teachers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(teacher),
    });
    if (res.ok) fetchAllData();
  };

  // Admin: Update Full Teacher Details
  const updateTeacherDetails = async (id, updatedData) => {
    const res = await fetch(`${API_URL}/teachers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData),
    });
    if (res.ok) fetchAllData();
  };

  // Admin: Update Only Teacher Department
  const updateTeacherDept = async (id, newDept) => {
    const res = await fetch(`${API_URL}/teachers/${id}/department`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ department: newDept }),
    });
    if (res.ok) fetchAllData();
  };

  // Admin: Delete Teacher
  const deleteTeacher = async (id) => {
    const res = await fetch(`${API_URL}/teachers/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) fetchAllData();
  };

  // Admin: Add Student
  const addStudent = async (student) => {
    const res = await fetch(`${API_URL}/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(student),
    });
    if (res.ok) fetchAllData();
  };

  // Teacher: Update Student Marks & Attendance
  const updateStudentPerformance = async (
    studentId,
    updatedMarks,
    updatedAttendancePct,
    newDateStatus
  ) => {
    const res = await fetch(`${API_URL}/students/${studentId}/performance`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        marks: updatedMarks,
        attendancePercentage: updatedAttendancePct,
        todayStatus: newDateStatus,
      }),
    });
    if (res.ok) fetchAllData();
  };

  // Admin / Teacher: Post Live Announcement
  const postAnnouncement = async (announcement) => {
    const res = await fetch(`${API_URL}/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(announcement),
    });
    if (res.ok) fetchAllData();
  };

  // Teacher / Student: Change Password
  const changePassword = async (payload) => {
    const res = await fetch(`${API_URL}/change-password`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || 'Password update failed');
    return data;
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        teachers,
        students,
        announcements,
        addTeacher,
        updateTeacherDetails,
        updateTeacherDept,
        deleteTeacher,
        addStudent,
        updateStudentPerformance,
        postAnnouncement,
        changePassword,
        fetchAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => useContext(AppContext);