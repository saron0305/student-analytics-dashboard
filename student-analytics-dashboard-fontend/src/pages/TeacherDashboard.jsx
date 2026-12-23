import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import AttendanceQR from '../components/AttendanceQR';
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
  Search,
  Download,
  AlertTriangle,
  MessageSquare,
  Plus,
  Trash2,
  FileText,
  Clock,
  Award,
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
  const [activeTab, setActiveTab] = useState(() => {
  return localStorage.getItem('teacherActiveTab') || 'Home';
});
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    subject1: 0,
    subject2: 0,
    subject3: 0,
    attendancePercentage: 0,
    todayStatus: 'Present',
    remarks: '',
  });

  // Local remarks map
  const [remarksMap, setRemarksMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('studentRemarks') || '{}');
    } catch {
      return {};
    }
  });

  // Admin Announcements (shared via localStorage)
  const [adminNotices, setAdminNotices] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('adminAnnouncements') || '[]');
    } catch {
      return [];
    }
  });

  const [leaveRequests, setLeaveRequests] = useState(() => {
  try {
    const all = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
    return all.filter((r) => r.department === teacherInfo.department);
  } catch {
    return [];
  }
});

const handleLeaveAction = async (req, newStatus) => {
  const all = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
  const updatedAll = all.map((r) => (r.id === req.id ? { ...r, status: newStatus } : r));
  localStorage.setItem('leaveRequests', JSON.stringify(updatedAll));
  setLeaveRequests(updatedAll.filter((r) => r.department === teacherInfo.department));

  // OD approve aana student attendance-a automatic-ah Present nu mark panna:
  if (newStatus === 'Approved' && req.type === 'OD' && updateStudentPerformance) {
    const stu = students.find((s) => s.id === req.studentId);
    if (stu) {
      await updateStudentPerformance(
        stu.id,
        stu.marks || { subject1: 0, subject2: 0, subject3: 0 },
        Math.min(100, Number(stu.attendancePercentage || 0) + 1),
        'Present'
      );
    }
  }
};

  // Teacher Files / Materials state
  const [filesList, setFilesList] = useState(() => {
    try {
      const saved = localStorage.getItem(`teacherFiles_${teacherInfo.department}`);
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 1,
              title: `${teacherInfo.department} Syllabus 2026`,
              type: 'PDF',
              date: new Date().toLocaleDateString('en-IN'),
            },
            {
              id: 2,
              title: 'Unit 1 & 2 Lecture Notes',
              type: 'Notes',
              date: new Date().toLocaleDateString('en-IN'),
            },
          ];
    } catch {
      return [];
    }
  });
  const [newFileTitle, setNewFileTitle] = useState('');

 useEffect(() => {
  localStorage.setItem('teacherActiveTab', activeTab);
}, [activeTab]);

  useEffect(() => {
    try {
      setAdminNotices(JSON.parse(localStorage.getItem('adminAnnouncements') || '[]'));
    } catch {
      setAdminNotices([]);
    }
  }, [activeTab]);

  // Reusable dark card class with mouse hover lift effect
  const darkCard =
    'bg-[#22242e]/90 backdrop-blur-md rounded-2xl border border-slate-700/60 shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:border-indigo-500/50';

  // Filtered students for search
  const filteredStudents = deptStudents.filter(
    (s) =>
      (s.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (s.id || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Calculations
  const avgAttendance =
    deptStudents.length > 0
      ? Math.round(
          deptStudents.reduce((sum, s) => sum + Number(s.attendancePercentage || 0), 0) /
            deptStudents.length
        )
      : 0;

  const atRiskStudents = deptStudents.filter((s) => Number(s.attendancePercentage || 0) < 75);

  const avgClassMarks =
    deptStudents.length > 0
      ? Math.round(
          deptStudents.reduce(
            (sum, s) =>
              sum +
              (Number(s.marks?.subject1 || 0) +
                Number(s.marks?.subject2 || 0) +
                Number(s.marks?.subject3 || 0)) /
                3,
            0
          ) / deptStudents.length
        )
      : 0;

  const passCount = deptStudents.filter((s) => {
    const avg =
      (Number(s.marks?.subject1 || 0) +
        Number(s.marks?.subject2 || 0) +
        Number(s.marks?.subject3 || 0)) /
      3;
    return avg >= 40;
  }).length;

  const passPercentage =
    deptStudents.length > 0 ? Math.round((passCount / deptStudents.length) * 100) : 0;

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
      remarks: remarksMap[student.id] || '',
    });
  };

  const saveEdit = async (studentId) => {
    const updatedRemarks = { ...remarksMap, [studentId]: editForm.remarks };
    setRemarksMap(updatedRemarks);
    localStorage.setItem('studentRemarks', JSON.stringify(updatedRemarks));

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

  const quickToggleAttendance = async (student) => {
    const currentStatus = student.attendanceHistory?.[0]?.status || 'Present';
    const nextStatus = currentStatus === 'Present' ? 'Absent' : 'Present';
    const currentAtt = Number(student.attendancePercentage ?? 0);
    const nextAtt =
      nextStatus === 'Absent' ? Math.max(0, currentAtt - 1) : Math.min(100, currentAtt + 1);

    if (updateStudentPerformance) {
      await updateStudentPerformance(
        student.id,
        student.marks || { subject1: 0, subject2: 0, subject3: 0 },
        nextAtt,
        nextStatus
      );
    }
  };

  const exportMarklistCSV = () => {
    if (deptStudents.length === 0) return;
    const headers = ['Student ID,Name,Department,Sub 1,Sub 2,Sub 3,Attendance %,Today Status,Remarks'];
    const rows = deptStudents.map((s) => {
      const m1 = s.marks?.subject1 ?? 0;
      const m2 = s.marks?.subject2 ?? 0;
      const m3 = s.marks?.subject3 ?? 0;
      const att = s.attendancePercentage ?? 0;
      const st = s.attendanceHistory?.[0]?.status || 'N/A';
      const rem = (remarksMap[s.id] || '').replace(/,/g, ' ');
      return `${s.id},"${s.name}",${s.department},${m1},${m2},${m3},${att}%,${st},"${rem}"`;
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `${teacherInfo.department}_marklist.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAddFile = (e) => {
    e.preventDefault();
    if (!newFileTitle.trim()) return;
    setFilesList([
      {
        id: Date.now(),
        title: newFileTitle.trim(),
        type: 'Resource',
        date: new Date().toLocaleDateString('en-IN'),
      },
      ...filesList,
    ]);
    setNewFileTitle('');
  };

  const handleDeleteFile = (id) => {
    setFilesList(filesList.filter((f) => f.id !== id));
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

  // Reusable Students Table Component
  const renderStudentsTable = () => (
    <div id="teacher-students-table" className={`p-5 ${darkCard}`}>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h3 className="font-semibold text-base text-white">
          {teacherInfo.department} Students — Marks, Attendance & Remarks
        </h3>
        <button
          type="button"
          onClick={exportMarklistCSV}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 bg-indigo-500/15 border border-indigo-500/30 hover:bg-indigo-500/25 px-3 py-1 rounded-full transition"
        >
          <Download className="w-3.5 h-3.5" /> Export CSV
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-slate-700/70 text-slate-400 text-xs">
              <th className="py-2.5 px-2 font-medium">Name / ID</th>
              <th className="py-2.5 px-2 font-medium">Sub 1</th>
              <th className="py-2.5 px-2 font-medium">Sub 2</th>
              <th className="py-2.5 px-2 font-medium">Sub 3</th>
              <th className="py-2.5 px-2 font-medium">Att. %</th>
              <th className="py-2.5 px-2 font-medium">Today (Click)</th>
              <th className="py-2.5 px-2 font-medium">Remarks</th>
              <th className="py-2.5 px-2 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents.length === 0 ? (
              <tr>
                <td colSpan="8" className="py-8 text-center text-slate-400 text-sm">
                  No students found in {teacherInfo.department} department.
                </td>
              </tr>
            ) : (
              filteredStudents.map((s) => {
                const isEditing = editingId === s.id;
                const att = Number(s.attendancePercentage || 0);
                const statusToday = s.attendanceHistory?.[0]?.status || 'Present';
                return (
                  <tr
                    key={s.id}
                    className="border-b border-slate-700/40 hover:bg-slate-800/60 transition"
                  >
                    <td className="py-3 px-2">
                      <p className="font-medium text-slate-100">{s.name}</p>
                      <p className="text-[11px] text-slate-400">{s.id}</p>
                    </td>

                    {isEditing ? (
                      <>
                        <td className="py-2 px-1">
                          <input
                            type="number"
                            value={editForm.subject1}
                            onChange={(e) => setEditForm({ ...editForm, subject1: e.target.value })}
                            className="w-14 bg-slate-900 border border-indigo-500 rounded px-1.5 py-1 text-xs text-white outline-none"
                          />
                        </td>
                        <td className="py-2 px-1">
                          <input
                            type="number"
                            value={editForm.subject2}
                            onChange={(e) => setEditForm({ ...editForm, subject2: e.target.value })}
                            className="w-14 bg-slate-900 border border-indigo-500 rounded px-1.5 py-1 text-xs text-white outline-none"
                          />
                        </td>
                        <td className="py-2 px-1">
                          <input
                            type="number"
                            value={editForm.subject3}
                            onChange={(e) => setEditForm({ ...editForm, subject3: e.target.value })}
                            className="w-14 bg-slate-900 border border-indigo-500 rounded px-1.5 py-1 text-xs text-white outline-none"
                          />
                        </td>
                        <td className="py-2 px-1">
                          <input
                            type="number"
                            value={editForm.attendancePercentage}
                            onChange={(e) =>
                              setEditForm({ ...editForm, attendancePercentage: e.target.value })
                            }
                            className="w-14 bg-slate-900 border border-indigo-500 rounded px-1.5 py-1 text-xs text-white outline-none"
                          />
                        </td>
                        <td className="py-2 px-1">
                          <select
                            value={editForm.todayStatus}
                            onChange={(e) => setEditForm({ ...editForm, todayStatus: e.target.value })}
                            className="bg-slate-900 border border-indigo-500 rounded px-1.5 py-1 text-xs text-white outline-none"
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                        <td className="py-2 px-1">
                          <input
                            type="text"
                            placeholder="Add note..."
                            value={editForm.remarks}
                            onChange={(e) => setEditForm({ ...editForm, remarks: e.target.value })}
                            className="w-28 bg-slate-900 border border-indigo-500 rounded px-2 py-1 text-xs text-white outline-none"
                          />
                        </td>
                        <td className="py-2 px-2 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => saveEdit(s.id)}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-500"
                            >
                              <Check className="w-3.5 h-3.5" /> Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="p-1 bg-slate-700 text-slate-300 rounded hover:bg-slate-600"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3 px-2 text-slate-300">{s.marks?.subject1 ?? 0}</td>
                        <td className="py-3 px-2 text-slate-300">{s.marks?.subject2 ?? 0}</td>
                        <td className="py-3 px-2 text-slate-300">{s.marks?.subject3 ?? 0}</td>
                        <td className="py-3 px-2 font-semibold text-white">{att}%</td>
                        <td className="py-3 px-2">
                          <button
                            type="button"
                            onClick={() => quickToggleAttendance(s)}
                            title="Click to toggle Present/Absent"
                            className={`px-2.5 py-0.5 rounded-md text-[11px] font-semibold transition cursor-pointer ${
                              statusToday === 'Present'
                                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-rose-500/15 text-rose-400 border border-rose-500/30 hover:bg-rose-500/25'
                            }`}
                          >
                            {statusToday}
                          </button>
                        </td>
                        <td className="py-3 px-2 text-xs text-slate-400 max-w-[140px] truncate">
                          {remarksMap[s.id] ? (
                            <span className="inline-flex items-center gap-1 text-slate-300">
                              <MessageSquare className="w-3 h-3 text-indigo-400 shrink-0" />
                              {remarksMap[s.id]}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td className="py-3 px-2 text-right">
                          <button
                            type="button"
                            onClick={() => startEdit(s)}
                            className="inline-flex items-center gap-1 text-indigo-400 hover:bg-indigo-500/15 px-2.5 py-1 rounded-md text-xs font-medium transition"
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
  );

  return (
    <div className="max-w-[1400px] mx-auto p-4 sm:p-6 text-slate-100">
      <div className="flex flex-col lg:flex-row gap-5 items-start">
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className={`w-full lg:w-56 shrink-0 p-5 flex flex-col justify-between ${darkCard}`}>
          <div>
            <div className="flex items-center gap-2 mb-7 px-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white font-bold flex items-center justify-center text-sm shadow">
                E
              </div>
              <span className="font-bold text-white text-lg">EduCore</span>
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
                        ? 'bg-indigo-600/25 text-indigo-200 border border-indigo-500/40'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 space-y-3">
            <div className="bg-indigo-600/90 rounded-2xl p-4 text-center text-white shadow-md">
              <p className="text-xs font-medium leading-relaxed mb-3">
                Export {teacherInfo.department} marklist
              </p>
              <button
                type="button"
                onClick={exportMarklistCSV}
                className="w-full inline-flex items-center justify-center gap-1.5 bg-white text-indigo-700 text-xs font-semibold py-2 rounded-lg hover:bg-indigo-50 transition"
              >
                <Download className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 text-xs font-medium text-rose-400 hover:bg-rose-500/10 rounded-xl transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          </div>
        </aside>

        {/* ================= CENTER MAIN SECTION ================= */}
        <main className="flex-1 w-full space-y-5">
          {/* Greeting + Search Bar */}
          <div className={`flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 ${darkCard}`}>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-white">
                {activeTab === 'Home' ? `Good Morning, ${teacherInfo.name}` : activeTab}
              </h1>
              <p className="text-xs text-slate-400">
                {teacherInfo.department} Department • Teacher Portal
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-900/70 border border-slate-700 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('Inbox')}
                className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:bg-indigo-600 hover:text-white transition"
              >
                <Bell className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* ================= TAB 1: HOME ================= */}
          {activeTab === 'Home' && (
            <>
              <div className="bg-gradient-to-r from-[#312e81] via-[#4338ca] to-[#4f46e5] rounded-2xl p-6 text-white shadow-lg border border-indigo-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl">
                <div>
                  <p className="text-base sm:text-lg font-medium text-indigo-50">
                    <span className="font-bold text-white">{teacherInfo.department}</span> Department —{' '}
                    <span className="font-bold text-white">{avgAttendance}%</span> Avg Attendance
                  </p>
                  <p className="text-xs text-indigo-200 mt-1">
                    Class average score: <strong>{avgClassMarks}%</strong> • Pass rate:{' '}
                    <strong>{passPercentage}%</strong>
                  </p>
                </div>
                <div className="flex gap-3 shrink-0">
                  <div className="bg-white/10 backdrop-blur-sm border border-white/15 px-4 py-2 rounded-xl text-center">
                    <p className="text-xl font-bold">{deptStudents.length}</p>
                    <p className="text-[10px] text-indigo-100">Students</p>
                  </div>
                  <div className="bg-rose-500/25 border border-rose-300/30 px-4 py-2 rounded-xl text-center">
                    <p className="text-xl font-bold text-rose-100">{atRiskStudents.length}</p>
                    <p className="text-[10px] text-rose-100">At-Risk (&lt;75%)</p>
                  </div>
                </div>
              </div>

              {atRiskStudents.length > 0 && (
                <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-200 flex items-center gap-2.5 text-xs sm:text-sm">
                  <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
                  <span>
                    <strong>{atRiskStudents.length} student(s)</strong> below 75% attendance:{' '}
                    {atRiskStudents.map((s) => `${s.name} (${s.attendancePercentage}%)`).join(', ')}
                  </span>
                </div>
              )}

              {renderStudentsTable()}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className={`p-5 ${darkCard}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-sm text-white">Top Students</h3>
                    <span className="text-xs text-slate-400">{teacherInfo.department}</span>
                  </div>
                  <div className="space-y-3">
                    {topStudents.length === 0 ? (
                      <p className="text-xs text-slate-400">No student data available yet.</p>
                    ) : (
                      topStudents.map((s) => (
                        <div
                          key={s.id}
                          className="flex items-center gap-3 p-3 rounded-xl bg-slate-800/60 border border-slate-700/50 transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-500/40"
                        >
                          <div className="w-10 h-10 rounded-full bg-indigo-500/20 text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                            {(s.name || 'S').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-white">{s.name}</p>
                            <p className="text-xs text-amber-400 font-medium">
                              Overall score: {s.avgMarks}%
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className={`p-5 ${darkCard}`}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-sm text-white">Department Groups</h3>
                    <span className="text-xs text-indigo-400 font-medium">{teacherInfo.department}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                      <div>
                        <p className="text-sm font-semibold text-white">Faculty Group</p>
                        <p className="text-xs text-slate-400">
                          {teacherInfo.department} department updates
                        </p>
                      </div>
                      <span className="w-7 h-7 rounded-full bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
                        3+
                      </span>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {teacherInfo.department} Batch
                        </p>
                        <p className="text-xs text-slate-400">{deptStudents.length} active students</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ================= TAB 2: INBOX (ANNOUNCEMENTS) ================= */}
         {activeTab === 'Inbox' && (
  <div className="space-y-6">
    {/* 1. Existing Admin Announcements Card */}
    <div className={`p-6 space-y-4 ${darkCard}`}>
      <h3 className="font-semibold text-lg text-white flex items-center gap-2">
        <Inbox className="w-5 h-5 text-indigo-400" /> Admin Announcements & Messages
      </h3>
      {adminNotices.length === 0 ? (
        <p className="text-sm text-slate-400 py-6 text-center">
          No new announcements from Admin yet.
        </p>
      ) : (
        <div className="space-y-3">
          {adminNotices.map((n) => (
            <div
              key={n.id}
              className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/60"
            >
              <div className="flex justify-between items-center mb-1">
                <p className="font-semibold text-white text-sm">{n.title}</p>
                <span className="text-[11px] text-slate-400">{n.date}</span>
              </div>
              <p className="text-xs text-slate-300">{n.text}</p>
            </div>
          ))}
        </div>
      )}
    </div>

    {/* 2. New Leave & OD Requests Card */}
    <div className={`p-6 space-y-4 ${darkCard}`}>
      <h3 className="font-semibold text-lg text-white">
        {teacherInfo.department} Leave & OD Requests
      </h3>
      {leaveRequests.length === 0 ? (
        <p className="text-sm text-slate-400 py-4 text-center">
          No leave or OD requests yet.
        </p>
      ) : (
        <div className="space-y-3">
          {leaveRequests.map((req) => (
            <div
              key={req.id}
              className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/70 p-4 rounded-xl border border-slate-700/50 text-xs"
            >
              <div>
                <p className="font-semibold text-white text-sm">
                  {req.studentName} ({req.studentId}) —{' '}
                  <span className="text-indigo-400">{req.type}</span>
                </p>
                <p className="text-slate-400 mt-0.5">
                  {req.date} • {req.reason}
                </p>
              </div>

              {req.status === 'Pending' ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleLeaveAction(req, 'Approved')}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-medium transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => handleLeaveAction(req, 'Rejected')}
                    className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg font-medium transition"
                  >
                    Reject
                  </button>
                </div>
              ) : (
                <span
                  className={`px-3 py-1 rounded-full font-semibold ${
                    req.status === 'Approved'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  }`}
                >
                  {req.status}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)}

          {/* ================= TAB 3: CLASS ================= */}
          {activeTab === 'Class' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Assigned Department</p>
                  <p className="text-2xl font-bold text-indigo-400 mt-1">{teacherInfo.department}</p>
                </div>
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Total Students</p>
                  <p className="text-2xl font-bold text-white mt-1">{deptStudents.length}</p>
                </div>
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Average Attendance</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{avgAttendance}%</p>
                </div>
              </div>
                   <AttendanceQR department={teacherInfo.department} teacherId={teacherInfo.id} />
              <div className={`p-6 ${darkCard}`}>
                <h3 className="font-semibold text-base text-white flex items-center gap-2 mb-4">
                  <Clock className="w-5 h-5 text-indigo-400" /> Today's Class Schedule
                </h3>
                <div className="space-y-3">
                  {[
                    { time: '09:30 AM - 10:30 AM', subject: `${teacherInfo.department} Core Lecture`, room: 'Block A - 204' },
                    { time: '11:00 AM - 12:00 PM', subject: 'Practical / Lab Session', room: 'Lab 2' },
                    { time: '02:00 PM - 03:00 PM', subject: 'Student Mentoring & Attendance Review', room: 'Faculty Room' },
                  ].map((slot, idx) => (
                    <div
                      key={idx}
                      className="flex flex-wrap justify-between items-center p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/50"
                    >
                      <div>
                        <p className="text-sm font-semibold text-white">{slot.subject}</p>
                        <p className="text-xs text-slate-400">{slot.room}</p>
                      </div>
                      <span className="text-xs font-medium text-indigo-300 bg-indigo-500/15 px-3 py-1 rounded-full">
                        {slot.time}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {renderStudentsTable()}
            </div>
          )}

          {/* ================= TAB 4: STUDENTS ================= */}
          {activeTab === 'Students' && renderStudentsTable()}

          {/* ================= TAB 5: TESTS ================= */}
          {activeTab === 'Tests' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Class Average Score</p>
                  <p className="text-2xl font-bold text-indigo-400 mt-1">{avgClassMarks}%</p>
                </div>
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Pass Percentage (&gt;=40%)</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{passPercentage}%</p>
                </div>
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Top Performer</p>
                  <p className="text-lg font-bold text-amber-400 mt-1 flex items-center gap-1.5">
                    <Award className="w-5 h-5" />
                    {topStudents[0] ? topStudents[0].name : 'N/A'}
                  </p>
                </div>
              </div>

              {renderStudentsTable()}
            </div>
          )}

          {/* ================= TAB 6: FILES ================= */}
          {activeTab === 'Files' && (
            <div className={`p-6 space-y-5 ${darkCard}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-semibold text-lg text-white flex items-center gap-2">
                  <Folder className="w-5 h-5 text-indigo-400" /> {teacherInfo.department} Study Materials & Reports
                </h3>
                <button
                  type="button"
                  onClick={exportMarklistCSV}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  <Download className="w-3.5 h-3.5" /> Export Marklist CSV
                </button>
              </div>

              <form onSubmit={handleAddFile} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add material title (e.g., Unit 3 Question Bank)..."
                  value={newFileTitle}
                  onChange={(e) => setNewFileTitle(e.target.value)}
                  className="flex-1 bg-slate-900/70 border border-slate-700 rounded-xl px-4 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-xl transition"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </form>

              <div className="space-y-2.5">
                {filesList.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/50"
                  >
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-indigo-400" />
                      <div>
                        <p className="text-sm font-medium text-white">{f.title}</p>
                        <p className="text-[11px] text-slate-400">
                          {f.type} • Added {f.date}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(f.id)}
                      className="text-slate-500 hover:text-rose-400 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ================= TAB 7: SETTINGS ================= */}
          {activeTab === 'Settings' && (
            <div className={`p-6 space-y-5 ${darkCard}`}>
              <h3 className="font-semibold text-lg text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-indigo-400" /> Teacher Profile & Settings
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
                  <p className="text-xs text-slate-400">Full Name</p>
                  <p className="font-semibold text-white mt-1">{teacherInfo.name}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
                  <p className="text-xs text-slate-400">Teacher ID</p>
                  <p className="font-semibold text-white mt-1">{teacherInfo.id}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
                  <p className="text-xs text-slate-400">Department</p>
                  <p className="font-semibold text-indigo-400 mt-1">{teacherInfo.department}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-700/50">
                  <p className="text-xs text-slate-400">Email / Contact</p>
                  <p className="font-semibold text-white mt-1">
                    {teacherInfo.email || teacherInfo.phone || 'Not provided'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold px-5 py-2.5 rounded-xl transition"
              >
                <LogOut className="w-4 h-4" /> Logout from Portal
              </button>
            </div>
          )}
        </main>

        {/* ================= RIGHT PANEL: PROFILE + CALENDAR + TIMELINE ================= */}
        <aside className="w-full lg:w-72 shrink-0 space-y-5">
          <div className={`p-5 flex items-center justify-between ${darkCard}`}>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-indigo-500/20 border border-indigo-400/30 text-indigo-200 font-bold flex items-center justify-center text-sm shrink-0">
                {initials}
              </div>
              <div>
                <p className="font-bold text-sm text-white">{teacherInfo.name}</p>
                <p className="text-xs text-slate-400">{teacherInfo.department} Teacher</p>
              </div>
            </div>
            <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/15 border border-emerald-500/20 px-2 py-0.5 rounded-full">
              ● online
            </span>
          </div>

          <div className={`p-5 ${darkCard}`}>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-semibold text-sm text-white">{monthYear}</h4>
              <div className="flex gap-1 text-slate-400">
                <ChevronLeft className="w-4 h-4" />
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-slate-500 mb-2">
              {days.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs">
              {calendarDates.map((date) => (
                <span
                  key={date}
                  className={`py-1.5 rounded-lg font-medium transition ${
                    date === currentDay
                      ? 'bg-indigo-600 text-white font-bold shadow'
                      : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {date}
                </span>
              ))}
            </div>
          </div>

          <div className={`p-5 ${darkCard}`}>
            <h4 className="font-semibold text-sm text-white mb-3">Timeline</h4>
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <p className="text-xs font-semibold text-white">
                  {teacherInfo.department} Attendance Review
                </p>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-rose-400 font-medium">Dept: {teacherInfo.department}</span>
                  <span className="text-slate-400">10:00 AM</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <p className="text-xs font-semibold text-white">Internal Marks Verification</p>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-indigo-400 font-medium">{deptStudents.length} Students</span>
                  <span className="text-slate-400">11:30 AM</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/50">
                <p className="text-xs font-semibold text-white">Department Analytics Sync</p>
                <div className="flex justify-between text-[11px] mt-1">
                  <span className="text-emerald-400 font-medium">Cloud Ready</span>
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