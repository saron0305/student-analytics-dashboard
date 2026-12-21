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
  Edit3,
  Check,
  X,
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
  const [activeTab, setActiveTab] = useState('Home');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [editForm, setEditForm] = useState({
    subject1: 0,
    subject2: 0,
    subject3: 0,
    attendancePercentage: 0,
    todayStatus: 'Present',
    remarks: '',
  });

  // Update clock every 30 seconds for live class schedule status
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(interval);
  }, []);

  // Class Schedule Slots (24-hour format HH:MM — edit times as needed)
  const classSlots = [
    { id: 1, subject: `${teacherInfo.department} Core Lecture`, room: 'Block A - 204', start: '09:30', end: '10:30' },
    { id: 2, subject: 'Practical / Lab Session', room: 'Lab 2', start: '11:00', end: '12:00' },
    { id: 3, subject: 'Student Mentoring & Review', room: 'Faculty Room', start: '14:00', end: '15:00' },
  ];

  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
  const toMinutes = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };
  const isSlotActive = (slot) =>
    currentMinutes >= toMinutes(slot.start) && currentMinutes <= toMinutes(slot.end);

  const activeSlot = classSlots.find(isSlotActive);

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
    localStorage.setItem(`teacherFiles_${teacherInfo.department}`, JSON.stringify(filesList));
  }, [filesList, teacherInfo.department]);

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

  const navItems = [
    { name: 'Home', icon: Home },
    { name: 'Inbox', icon: Inbox },
    { name: 'Class', icon: BookOpen },
    { name: 'Students', icon: Users },
    { name: 'Tests', icon: ClipboardList },
    { name: 'Files', icon: Folder },
    { name: 'Settings', icon: Settings },
  ];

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
                className="w-full bg-white text-indigo-700 font-semibold text-xs py-2 rounded-lg hover:bg-slate-100 transition inline-flex items-center justify-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Download CSV
              </button>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/15 py-2.5 rounded-xl transition"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </aside>

        {/* ================= MAIN CONTENT ================= */}
        <main className="flex-1 w-full space-y-5">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">{activeTab}</h1>
              <p className="text-xs text-slate-400">
                {teacherInfo.department} Department • Teacher Portal
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search student..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-slate-800/80 border border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center gap-2 bg-slate-800/80 border border-slate-700 rounded-xl px-3 py-1.5">
                <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                  {initials}
                </div>
                <div className="hidden sm:block text-left">
                  <p className="text-xs font-semibold text-white leading-tight">{teacherInfo.name}</p>
                  <p className="text-[10px] text-slate-400">{teacherInfo.department} Teacher</p>
                </div>
              </div>
            </div>
          </div>

          {/* ================= TAB 1: HOME ================= */}
          {activeTab === 'Home' && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Total Students</p>
                  <p className="text-2xl font-bold text-white mt-1">{deptStudents.length}</p>
                </div>
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">Average Attendance</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{avgAttendance}%</p>
                </div>
                <div className={`p-5 ${darkCard}`}>
                  <p className="text-xs text-slate-400">At Risk (&lt;75%)</p>
                  <p className="text-2xl font-bold text-rose-400 mt-1 flex items-center gap-2">
                    {atRiskStudents.length}
                    {atRiskStudents.length > 0 && <AlertTriangle className="w-5 h-5" />}
                  </p>
                </div>
              </div>

              <div className={`p-5 ${darkCard}`}>
                <h3 className="font-semibold text-base text-white flex items-center gap-2 mb-3">
                  <Award className="w-5 h-5 text-amber-400" /> Top Performers
                </h3>
                {topStudents.length === 0 ? (
                  <p className="text-xs text-slate-400">No students available yet.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {topStudents.map((s, idx) => (
                      <div key={s.id} className="bg-slate-800/70 border border-slate-700/50 rounded-xl p-3">
                        <p className="text-xs text-indigo-400 font-semibold">#{idx + 1}</p>
                        <p className="font-semibold text-sm text-white">{s.name}</p>
                        <p className="text-xs text-slate-400">Avg Marks: {s.avgMarks}%</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {renderStudentsTable()}
            </div>
          )}

          {/* ================= TAB 2: INBOX ================= */}
          {activeTab === 'Inbox' && (
            <div className={`p-5 ${darkCard} space-y-3`}>
              <h3 className="font-semibold text-base text-white">Admin Announcements</h3>
              {adminNotices.length === 0 ? (
                <p className="text-xs text-slate-400">No announcements from Admin yet.</p>
              ) : (
                adminNotices.map((n, idx) => (
                  <div key={n.id || idx} className="p-3 bg-slate-800/70 border border-slate-700/50 rounded-xl">
                    <p className="text-sm font-semibold text-indigo-300">{n.title}</p>
                    <p className="text-xs text-slate-300 mt-1">{n.text}</p>
                  </div>
                ))
              )}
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

              {/* QR Attendance Session Generator */}
              <AttendanceQR department={teacherInfo.department} teacherId={teacherInfo.id} />

              {/* Schedule-Based Live Attendance Status */}
              <div className={`p-6 ${darkCard}`}>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h3 className="font-semibold text-base text-white flex items-center gap-2">
                    <Clock className="w-5 h-5 text-indigo-400" /> Today&apos;s Class Schedule
                  </h3>
                  <span
                    className={`text-[11px] font-semibold px-3 py-1 rounded-full ${
                      activeSlot
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-700/70 text-slate-300'
                    }`}
                  >
                    {activeSlot ? `Active: ${activeSlot.start} - ${activeSlot.end}` : 'Outside Class Hours'}
                  </span>
                </div>

                <div className="space-y-3">
                  {classSlots.map((slot) => {
                    const active = isSlotActive(slot);
                    return (
                      <div
                        key={slot.id}
                        className={`flex flex-wrap justify-between items-center p-4 rounded-xl border transition ${
                          active
                            ? 'bg-emerald-500/10 border-emerald-500/40'
                            : 'bg-slate-800/60 border-slate-700/50 opacity-75'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-semibold text-white">{slot.subject}</p>
                          <p className="text-xs text-slate-400">
                            {slot.room} • {slot.start} - {slot.end}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 mt-2 sm:mt-0">
                          <span
                            className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                              active
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-slate-700 text-slate-400'
                            }`}
                          >
                            {active ? '● Live Now' : 'Locked'}
                          </span>

                          {active && (
                            <button
                              type="button"
                              onClick={() =>
                                document
                                  .getElementById('teacher-students-table')
                                  ?.scrollIntoView({ behavior: 'smooth' })
                              }
                              className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition"
                            >
                              Take Attendance
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {renderStudentsTable()}
            </div>
          )}

          {/* ================= TAB 4: STUDENTS ================= */}
          {activeTab === 'Students' && renderStudentsTable()}

          {/* ================= TAB 5: TESTS ================= */}
          {activeTab === 'Tests' && (
            <div className={`p-5 ${darkCard}`}>
              <h3 className="font-semibold text-base text-white mb-4">Class Test Analytics</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-slate-800/70 p-4 rounded-xl border border-slate-700/50">
                  <p className="text-xs text-slate-400">Class Average Marks</p>
                  <p className="text-2xl font-bold text-indigo-400 mt-1">{avgClassMarks}%</p>
                </div>
                <div className="bg-slate-800/70 p-4 rounded-xl border border-slate-700/50">
                  <p className="text-xs text-slate-400">Pass Percentage (&ge;40%)</p>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{passPercentage}%</p>
                </div>
              </div>
            </div>
          )}

          {/* ================= TAB 6: FILES ================= */}
          {activeTab === 'Files' && (
            <div className={`p-5 ${darkCard} space-y-4`}>
              <h3 className="font-semibold text-base text-white">Study Materials & Notes</h3>
              <form onSubmit={handleAddFile} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter file / note title..."
                  value={newFileTitle}
                  onChange={(e) => setNewFileTitle(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg inline-flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </form>
              <div className="space-y-2">
                {filesList.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between p-3 bg-slate-800/60 border border-slate-700/50 rounded-xl"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-indigo-400" />
                      <div>
                        <p className="text-xs font-semibold text-white">{f.title}</p>
                        <p className="text-[10px] text-slate-400">
                          {f.type} • {f.date}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteFile(f.id)}
                      className="text-rose-400 hover:bg-rose-500/15 p-1.5 rounded-lg"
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
            <div className={`p-5 ${darkCard} space-y-2 text-sm`}>
              <h3 className="font-semibold text-base text-white mb-3">Teacher Profile</h3>
              <p>
                <span className="text-slate-400">Name:</span> {teacherInfo.name}
              </p>
              <p>
                <span className="text-slate-400">ID:</span> {teacherInfo.id}
              </p>
              <p>
                <span className="text-slate-400">Department:</span> {teacherInfo.department}
              </p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}