import { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  Calendar,
  BookOpen,
  Users,
  ClipboardCheck,
  Bell,
  Settings,
  LogOut,
  Search,
  Edit3,
  Check,
  X,
  Target,
  BarChart3,
  Clock,
  MapPin,
  ChevronRight,
  ChevronLeft,
  Award,
  Heart,
} from 'lucide-react';

export default function TeacherDashboard() {
  const { currentUser, setCurrentUser, students, teachers, updateStudentPerformance } = useApp();

  // Get latest teacher info
  const teacherInfo = teachers.find((t) => t.id === currentUser.data.id) || currentUser.data;

  // Filter students belonging ONLY to this teacher's allocated department
  const deptStudents = students.filter((s) => s.department === teacherInfo.department);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');
  const filteredStudents = deptStudents.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.id.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Edit state
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [activeTab, setActiveTab] = useState('Dashboard');

  // Stats Calculations
  const avgAttendance =
    deptStudents.length > 0
      ? Math.round(deptStudents.reduce((sum, s) => sum + (s.attendancePercentage || 0), 0) / deptStudents.length)
      : 0;

  const atRiskCount = deptStudents.filter((s) => (s.attendancePercentage || 0) < 75).length;

  const topStudent =
    deptStudents.length > 0
      ? [...deptStudents].sort((a, b) => {
          const avgA = (a.marks.subject1 + a.marks.subject2 + a.marks.subject3) / 3;
          const avgB = (b.marks.subject1 + b.marks.subject2 + b.marks.subject3) / 3;
          return avgB - avgA;
        })[0]
      : null;

  const startEdit = (student) => {
    setEditingId(student.id);
    setEditForm({
      subject1: student.marks.subject1,
      subject2: student.marks.subject2,
      subject3: student.marks.subject3,
      attendancePercentage: student.attendancePercentage,
      todayStatus: 'Present',
    });
  };

  const saveEdit = async (studentId) => {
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
    setEditingId(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('eduTrackUser');
    setCurrentUser(null);
  };

  const initials = teacherInfo.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard },
    { name: 'Calendar', icon: Calendar },
    { name: 'Classroom', icon: BookOpen },
    { name: 'Students', icon: Users },
    { name: 'Assessment', icon: ClipboardCheck },
    { name: 'Notification', icon: Bell },
    { name: 'Settings', icon: Settings },
  ];

  const today = new Date();
  const formattedDate = today.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#2d3be6] via-[#4f46e5] to-[#7c3aed] p-2 sm:p-4 md:p-6">
      <div className="max-w-[1400px] mx-auto bg-[#f8f9fc] rounded-2xl shadow-2xl overflow-hidden flex min-h-[90vh]">
        {/* ================= LEFT SIDEBAR ================= */}
        <aside className="hidden md:flex flex-col justify-between w-56 bg-white border-r border-slate-100 p-5 shrink-0">
          <div>
            {/* Brand Box */}
            <div className="h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-8 px-3">
              <span className="font-bold text-purple-800 tracking-tight text-sm">
                EduTrack Portal
              </span>
            </div>

            {/* Menu Links */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setActiveTab(item.name)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-purple-50 text-purple-800'
                        : 'text-slate-400 hover:bg-slate-50 hover:text-slate-700'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${isActive ? 'text-purple-700' : 'text-slate-400'}`} />
                    {item.name}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Logout */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 text-sm font-medium text-[#e07a5f] hover:bg-rose-50 rounded-xl transition mt-8"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </aside>

        {/* ================= MAIN CONTENT AREA ================= */}
        <main className="flex-1 p-4 sm:p-6 space-y-5 overflow-x-hidden">
          {/* Top Search & Profile Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="relative w-full sm:w-80">
              <input
                type="text"
                placeholder="Search student by name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-4 pr-10 py-2.5 text-sm text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 shadow-sm"
              />
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
            </div>

            <div className="flex items-center gap-3 ml-auto">
              <button className="p-2 bg-white border border-slate-200 rounded-xl text-purple-800 hover:bg-purple-50 transition shadow-sm">
                <Bell className="w-4 h-4" />
              </button>
              <div className="w-9 h-9 rounded-full bg-purple-100 border-2 border-purple-700 flex items-center justify-center text-xs font-bold text-purple-900">
                {initials}
              </div>
              <button
                onClick={handleLogout}
                className="md:hidden text-xs text-rose-600 font-medium px-2 py-1 rounded bg-rose-50"
              >
                Logout
              </button>
            </div>
          </div>

          {/* Welcome Gradient Hero Banner */}
          <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#581c87] via-[#7e22ce] to-[#ec4899] text-white p-6 sm:p-7 shadow-md">
            {/* Decorative Wave Glow */}
            <div className="absolute right-0 top-0 bottom-0 w-1/2 opacity-30 bg-[radial-gradient(circle_at_70%_50%,_#f97316,_#ec4899_40%,_transparent_70%)] pointer-events-none" />

            <div className="relative z-10 max-w-xl">
              <h1 className="text-2xl sm:text-3xl font-bold">
                Hi {teacherInfo.name} !!
              </h1>
              <p className="text-purple-100 font-medium mt-1">Welcome</p>
              <p className="text-xs sm:text-sm text-purple-100/90 mt-1">
                Managing <span className="font-semibold underline">{teacherInfo.department}</span> department — track marks, update daily attendance, and monitor student progress.
              </p>

              <div className="flex flex-wrap gap-3 mt-5">
                <button
                  onClick={() => document.getElementById('students-table')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-[#f08a65] hover:bg-[#e7764d] text-white text-xs sm:text-sm font-semibold px-5 py-2 rounded-lg shadow transition"
                >
                  Manage Students
                </button>
                <button
                  onClick={() => setActiveTab('Assessment')}
                  className="border border-white/80 hover:bg-white/10 text-white text-xs sm:text-sm font-medium px-5 py-2 rounded-lg transition"
                >
                  {teacherInfo.department} Department
                </button>
              </div>
            </div>
          </div>

          {/* ================= MIDDLE 3-COLUMN GRID ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Column 1: Teacher Profile Card */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col justify-between">
              <div className="h-24 bg-gradient-to-r from-[#09090b] via-[#581c87] to-[#be185d]" />
              <div className="px-5 pb-5">
                <div className="flex items-end gap-3 -mt-8 mb-4">
                  <div className="w-16 h-16 rounded-xl bg-white p-1 shadow-md border border-slate-100 flex items-center justify-center">
                    <div className="w-full h-full rounded-lg bg-purple-100 flex items-center justify-center text-lg font-bold text-purple-800">
                      {initials}
                    </div>
                  </div>
                  <div className="pb-1">
                    <h3 className="font-bold text-slate-800 text-base leading-tight">
                      {teacherInfo.name}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3" /> {teacherInfo.department} Dept • ID: {teacherInfo.id}
                    </p>
                  </div>
                </div>

                {/* 3 Mini Stat Boxes */}
                <div className="grid grid-cols-3 gap-2.5">
                  <div className="bg-[#fdf2f8] p-3 rounded-xl">
                    <Users className="w-4 h-4 text-purple-700 mb-1" />
                    <p className="text-lg font-bold text-slate-800">{deptStudents.length}</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Students Assigned</p>
                  </div>
                  <div className="bg-[#f5f3ff] p-3 rounded-xl">
                    <ClipboardCheck className="w-4 h-4 text-purple-700 mb-1" />
                    <p className="text-lg font-bold text-slate-800">{avgAttendance}%</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Avg Attendance</p>
                  </div>
                  <div className="bg-[#fff1f2] p-3 rounded-xl">
                    <Award className="w-4 h-4 text-rose-600 mb-1" />
                    <p className="text-lg font-bold text-slate-800">{atRiskCount}</p>
                    <p className="text-[10px] text-slate-500 leading-tight">Below 75% Alert</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Column 2: Track Performance + Set To-Do */}
            <div className="lg:col-span-4 flex flex-col gap-4">
              {/* Track Student Performance */}
              <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <h4 className="font-semibold text-slate-800 text-sm">
                    Track Student Performance
                  </h4>
                  <div className="w-7 h-7 rounded-lg bg-purple-100 flex items-center justify-center text-purple-700">
                    <BarChart3 className="w-4 h-4" />
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="my-4">
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-[#581c87] to-[#ec4899] rounded-full transition-all"
                      style={{ width: `${avgAttendance || 0}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Department average attendance: <strong className="text-slate-600">{avgAttendance}%</strong>
                  </p>
                </div>

                <div>
                  <button
                    onClick={() => document.getElementById('students-table')?.scrollIntoView({ behavior: 'smooth' })}
                    className="bg-[#f08a65] hover:bg-[#e7764d] text-white text-xs font-semibold px-6 py-2 rounded-lg transition"
                  >
                    Track
                  </button>
                </div>
              </div>

              {/* Set To-Do / Target (Purple Card) */}
              <div className="bg-[#86198f] rounded-2xl shadow-sm p-5 text-white flex-1 flex flex-col justify-between">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold text-sm">Set To DO / Target</h4>
                    <p className="text-[11px] text-purple-200 mt-1">
                      Set target/reminder for {teacherInfo.department} assessments
                    </p>
                  </div>
                  <Target className="w-5 h-5 text-pink-300 shrink-0" />
                </div>

                <div className="mt-4">
                  <button className="bg-[#f08a65] hover:bg-[#e7764d] text-white text-xs font-semibold px-5 py-2 rounded-lg transition">
                    Set todo
                  </button>
                </div>
              </div>
            </div>

            {/* Column 3: Today's Course / Class Info */}
            <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-100 shadow-sm p-5 flex flex-col justify-between">
              <div>
                <h4 className="font-semibold text-slate-800 text-sm mb-4">
                  Today's Class / Overview
                </h4>

                <div className="flex gap-3">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6 text-purple-700" />
                  </div>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <p className="font-bold text-slate-800 text-sm">
                      {teacherInfo.department} Analytics Class
                    </p>
                    <p className="text-slate-400">Daily Attendance & Internal Marks</p>
                    <p className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-400" /> {deptStudents.length} Students
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" /> {formattedDate}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-slate-400" /> 1hr Session
                    </p>
                    <p className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" /> Campus / Cloud Portal
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-end mt-4">
                <button
                  onClick={() => document.getElementById('students-table')?.scrollIntoView({ behavior: 'smooth' })}
                  className="bg-[#f08a65] hover:bg-[#e7764d] text-white text-xs font-semibold px-6 py-2 rounded-lg transition"
                >
                  Continue
                </button>
              </div>
            </div>
          </div>

          {/* ================= BOTTOM SECTION ================= */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5" id="students-table">
            {/* Left: Department Students Marks & Attendance Table */}
            <div className="xl:col-span-8 bg-white rounded-2xl border border-slate-100 shadow-sm p-5">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-slate-800 text-sm sm:text-base">
                  {teacherInfo.department} Students — Marks & Attendance
                </h4>
                <span className="text-xs font-medium text-purple-700 underline">
                  {filteredStudents.length} Records
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs sm:text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 text-xs">
                      <th className="py-2.5 px-2 font-medium">ID</th>
                      <th className="py-2.5 px-2 font-medium">Name</th>
                      <th className="py-2.5 px-2 font-medium">Sub 1</th>
                      <th className="py-2.5 px-2 font-medium">Sub 2</th>
                      <th className="py-2.5 px-2 font-medium">Sub 3</th>
                      <th className="py-2.5 px-2 font-medium">Att. %</th>
                      <th className="py-2.5 px-2 font-medium">Today</th>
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
                        return (
                          <tr
                            key={s.id}
                            className="border-b border-slate-50 hover:bg-purple-50/30 transition"
                          >
                            <td className="py-3 px-2 font-medium text-slate-700">{s.id}</td>
                            <td className="py-3 px-2 font-medium text-slate-800">{s.name}</td>

                            {isEditing ? (
                              <>
                                <td className="py-2 px-1">
                                  <input
                                    type="number"
                                    value={editForm.subject1}
                                    onChange={(e) => setEditForm({ ...editForm, subject1: e.target.value })}
                                    className="w-14 border border-purple-300 rounded px-1.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                                  />
                                </td>
                                <td className="py-2 px-1">
                                  <input
                                    type="number"
                                    value={editForm.subject2}
                                    onChange={(e) => setEditForm({ ...editForm, subject2: e.target.value })}
                                    className="w-14 border border-purple-300 rounded px-1.5 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-purple-500"
                                  />
                                </td>
                                <td className="py-2 px-1">
                                  <input
                                    type="number"
                                    value={editFor