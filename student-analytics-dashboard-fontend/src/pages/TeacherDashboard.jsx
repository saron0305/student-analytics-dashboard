import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Home,
  Inbox,
  BookOpen,
  Users,
  ClipboardList,
  Folder,
  Settings,
  Bell,
  Edit3,
  Check,
  X,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';

export default function TeacherDashboard() {
  const { currentUser, setCurrentUser, students, teachers, updateStudentPerformance } = useApp();

  // Safely get current teacher info
  const teacherId = currentUser?.data?.id || '';
  const teacherInfo = teachers?.find((t) => t.id === teacherId) || currentUser?.data || {
    id: 'T00',
    name: 'Teacher',
    department: 'CSE',
  };

  // Filter students belonging ONLY to this teacher's allocated department
  const deptStudents = (students || []).filter((s) => s.department === teacherInfo.department);

  // State
  const [activeTab, setActiveTab] = useState('Home');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    subject1: 0,
    subject2: 0,
    subject3: 0,
    attendancePercentage: 0,
    todayStatus: 'Present',
  });

  // Calculations
  const avgAttendance =
    deptStudents.length > 0
      ? Math.round(
          deptStudents.reduce((sum, s) => sum + Number(s.attendancePercentage || 0), 0) /
            deptStudents.length
        )
      : 0;

  // Top 3 students sorted by average marks
  const topStudents = [...deptStudents]
    .map((s) => {
      const avg = Math.round(
        (Number(s.marks?.subject1 || 0) +
          Number(s.marks?.subject2 || 0) +
          Number(s.marks?.subject3 || 0)) /
          3
      );
      return { ...s, avgMarks: avg };
    })
    .sort((a, b) => b.avgMarks - a.avgMarks)
    .slice(0, 3);

  const startEdit = (student) => {
    setEditingId(student.id);
    setEditForm({
      subject1: student.marks?.subject1 ?? 0,
      subject2: student.marks?.subject2 ?? 0,
      subject3: student.marks?.subject3 ?? 0,
      attendancePercentage: student.attendancePercentage ?? 0,
      todayStatus: student.attendanceHistory?.[0]?.status || 'Present',
    });
  };

  const saveEdit = async (studentId) => {
    if (updateStudentPerformance) {
      await updateStudentPerformance(
        studentId,
        {
          subject1: Number(editForm.subject1),
          subject2: Number(editForm.subject2),
          subject3: Number(editForm.subject3),
        },
        Number(editForm.attendancePercentage),
        editForm.todayStatus
      );
    }
    setEditingId(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('eduTrackUser');
    if (setCurrentUser) {
      setCurrentUser(null);
    }
  };

  const initials = (teacherInfo.name || 'T')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const today = new Date();
  const monthYear = today.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  const currentDay = today.getDate();

  const navItems = [
    { name: 'Home', icon: Home },
    { name: 'Inbox', icon: Inbox },
    { name: 'Class', icon: BookOpen },
    { name: 'Students', icon: Users },
    { name: 'Tests', icon: ClipboardList },
    { name: 'Files', icon: Folder },
    { name: 'Settings', icon: Settings },
  ];

  const days = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
  const calendarDates = Array.from({ length: 28 }, (_, i) => i + 1);

  return (
    <div className="max-w-[1400px] mx-auto p-4 sm:p-6">
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="w-full lg:w-56 shrink-0 bg-white/90 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex items-center gap-2 mb-7 px-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-sm">
                E
              </div>
              <span className="font-bold text-slate-800 text-lg">EduCore</span>
            </div>

            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setActiveTab(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-indigo-50 text-indigo-700'
                        : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600' : 'text-slate-400'}`} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 space-y-3">
            {/* Instant Class Card */}
            <div className="bg-indigo-600 rounded-2xl p-4 text-center text-white">
              <p className="text-xs font-medium leading-relaxed mb-3">
                Manage {teacherInfo.department} live records
              </p>
              <button
                type="button"
                onClick={() => {
                  const el = document.getElementById('teacher-students-table');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full bg-white text-indigo-700 text-xs font-semibold py-2 rounded-lg hover:bg-indigo-50 transition"
              >
                Update Marks
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </aside>

        {/* ================= CENTER MAIN SECTION ================= */}
        <main className="flex-1 w-full space-y-5">
          {/* Greeting Header */}
          <div className="flex items-center justify-between bg-white/85 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-slate-200/60 shadow-sm">
            <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
              Good Morning, {teacherInfo.name}
            </h1>
            <button
              type="button"
              className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>

          {/* Purple Hero Banner */}
          <div className="bg-gradient-to-r from-[#4f46e5] to-[#6366f1] rounded-2xl p-6 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-base sm:text-lg font-medium text-indigo-50">
                Your students are doing great!{' '}
                <span className="font-bold text-white">{avgAttendance}%</span> average attendance in{' '}
                <span className="font-bold text-white underline">{teacherInfo.department}</span>.
              </p>
              <p className="text-xs text-indigo-200 mt-1">
                Edit marks and daily attendance directly from the table below.
              </p>
            </div>
            <div className="bg-white/15 px-4 py-2.5 rounded-xl text-center shrink-0">
              <p className="text-2xl font-bold">{deptStudents.length}</p>
              <p className="text-[11px] text-indigo-100">Total Students</p>
            </div>
          </div>

          {/* Students Marks & Attendance Table (Submitted Tests Card Style) */}
          <div
            id="teacher-students-table"
            className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-base text-slate-800">
                {teacherInfo.department} Students — Marks & Attendance
              </h3>
              <span className="text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                {teacherInfo.department} Dept
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-xs">
                    <th className="py-2.5 px-2 font-medium">Name</th>
                    <th className="py-2.5 px-2 font-medium">ID</th>
                    <th className="py-2.5 px-2 font-medium">Sub 1</th>
                    <th className="py-2.5 px-2 font-medium">Sub 2</th>
                    <th className="py-2.5 px-2 font-medium">Sub 3</th>
                    <th className="py-2.5 px-2 font-medium">Att. %</th>
                    <th className="py-2.5 px-2 font-medium">Status</th>
                    <th className="py-2.5 px-2 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {deptStudents.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-8 text-center text-slate-400 text-sm">
                        No students found in {teacherInfo.department} department.
                      </td>
                    </tr>
                  ) : (
                    deptStudents.map((s) => {
                      const isEditing = editingId === s.id;
                      const att = Number(s.attendancePercentage || 0);
                      return (
                        <tr
                          key={s.id}
                          className="border-b border-slate-50 hover:bg-indigo-50/40 transition"
                        >
                          <td className="py-3 px-2 font-medium text-slate-800">{s.name}</td>
                          <td className="py-3 px-2 text-slate-500">{s.id}</td>

                          {isEditing ? (
                            <>
                              <td className="py-2 px-1">
                                <input
                                  type="number"
                                  value={editForm.subject1}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, subject1: e.target.value })
                                  }
                                  className="w-14 border border-indigo-300 rounded px-1.5 py-1 text-xs text-slate-800"
                                />
                              </td>
                              <td className="py-2 px-1">
                                <input
                                  type="number"
                                  value={editForm.subject2}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, subject2: e.target.value })
                                  }
                                  className="w-14 border border-indigo-300 rounded px-1.5 py-1 text-xs text-slate-800"
                                />
                              </td>
                              <td className="py-2 px-1">
                                <input
                                  type="number"
                                  value={editForm.subject3}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, subject3: e.target.value })
                                  }
                                  className="w-14 border border-indigo-300 rounded px-1.5 py-1 text-xs text-slate-800"
                                />
                              </td>
                              <td className="py-2 px-1">
                                <input
                                  type="number"
                                  value={editForm.attendancePercentage}
                                  onChange={(e) =>
                                    setEditForm({
                                      ...editForm,
                                      attendancePercentage: e.target.value,
                                    })
                                  }
                                  className="w-14 border border-indigo-300 rounded px-1.5 py-1 text-xs text-slate-800"
                                />
                              </td>
                              <td className="py-2 px-1">
                                <select
                                  value={editForm.todayStatus}
                                  onChange={(e) =>
                                    setEditForm({ ...editForm, todayStatus: e.target.value })
                                  }
                                  className="border border-indigo-300 rounded px-1.5 py-1 text-xs text-slate-800"
                                >
                                  <option value="Present">Present</option>
                                  <option value="Absent">Absent</option>
                                </select>
                              </td>
                              <td className="py-2 px-2 text-right">
                                <div className="flex items-center justify-end gap-1">
                                  <button
                                    type="button"
                                    onClick={() => saveEdit(s.id)}
                                    className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700"
                                  >
                                    <Check className="w-3.5 h-3.5" /> Save
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingId(null)}
                                    className="p-1 bg-slate-200 text-slate-600 rounded hover:bg-slate-300"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </>
                          ) : (
                            <>
                              <td className="py-3 px-2 text-slate-600">{s.marks?.subject1 ?? 0}</td>
                              <td className="py-3 px-2 text-slate-600">{s.marks?.subject2 ?? 0}</td>
                              <td className="py-3 px-2 text-slate-600">{s.marks?.subject3 ?? 0}</td>
                              <td className="py-3 px-2 font-semibold text-slate-700">{att}%</td>
                              <td className="py-3 px-2">
                                <span
                                  className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold ${
                                    att >= 75
                                      ? 'bg-indigo-50 text-indigo-600'
                                      : 'bg-amber-50 text-amber-600'
                                  }`}
                                >
                                  {s.attendanceHistory?.[0]?.status || (att >= 75 ? 'Active' : 'Alert')}
                                </span>
                              </td>
                              <td className="py-3 px-2 text-right">
                                <button
                                  type="button"
                                  onClick={() => startEdit(s)}
                                  className="inline-flex items-center gap-1 text-indigo-600 hover:bg-indigo-50 px-2.5 py-1 rounded-md text-xs font-medium transition"
                                >
                                  <Edit3 className="w-3.5 h-3.5" /> Edit
                                </button>
                              </td>
                            </>
                          )}
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Bottom 2-Column Grid: Top Students + Groups */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Top Students */}
            <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-slate-800">Top Students</h3>
                <span className="text-xs text-slate-400">{teacherInfo.department}</span>
              </div>

              <div className="space-y-3">
                {topStudents.length === 0 ? (
                  <p className="text-xs text-slate-400">No student data available yet.</p>
                ) : (
                  topStudents.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100"
                    >
                      <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold text-xs flex items-center justify-center shrink-0">
                        {(s.name || 'S').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-800">{s.name}</p>
                        <p className="text-xs text-amber-600 font-medium">
                          Overall score: {s.avgMarks}%
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Groups */}
            <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm text-slate-800">Groups</h3>
                <span className="text-xs text-indigo-600 font-medium">View All</span>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">Teacher's Group</p>
                    <p className="text-xs text-slate-400">{teacherInfo.department} faculty updates</p>
                  </div>
                  <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                    3+
                  </span>
                </div>

                <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      {teacherInfo.department} Batch
                    </p>
                    <p className="text-xs text-slate-400">{deptStudents.length} active students</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* ================= RIGHT PANEL: PROFILE + CALENDAR + TIMELINE ================= */}
        <aside className="w-full lg:w-72 shrink-0 space-y-5">
          {/* Teacher Profile Card */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 shadow-sm flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm shrink-0">
                {initials}
              </div>
              <div>
                <p className="font-bold text-sm text-slate-800">{teacherInfo.name}</p>
                <p className="text-xs text-slate-400">{teacherInfo.department} Teacher</p>
              </div>
            </div>
            <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              ● online
            </span>
          </div>

          {/* Calendar Card */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-sm text-slate-800">{monthYear}</h4>
              <div className="flex gap-1 text-slate-400">
                <ChevronLeft className="w-4 h-4" />
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-400 mb-2">
              {days.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {calendarDates.map((date) => (
                <span
                  key={date}
                  className={`py-1.5 rounded-lg font-medium ${
                    date === currentDay
                      ? 'bg-indigo-600 text-white font-bold shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {date}
                </span>
              ))}
            </div>
          </div>

          {/* Timeline Card */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200/60 p-5 shadow-sm">
            <h4 className="font-semibold text-sm text-slate-800 mb-3">Timeline</h4>

            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-800">
                  {teacherInfo.department} Attendance Review
                </p>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-rose-500 font-medium">Dept: {teacherInfo.department}</span>
                  <span className="text-slate-400">10:00 AM</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-800">Internal Marks Verification</p>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-indigo-500 font-medium">{deptStudents.length} Students</span>
                  <span className="text-slate-400">11:30 AM</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <p className="text-xs font-semibold text-slate-800">Department Analytics Sync</p>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-emerald-600 font-medium">Cloud Ready</span>
                  <span className="text-slate-400">3:00 PM</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}