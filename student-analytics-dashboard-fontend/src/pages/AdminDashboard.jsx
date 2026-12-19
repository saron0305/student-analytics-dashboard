import { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  UserPlus,
  Building2,
  Users,
  CheckCircle2,
  AlertCircle,
  Search,
  Download,
  Megaphone,
  Trash2,
  BarChart3,
  AlertTriangle,
} from 'lucide-react';

export default function AdminDashboard() {
  const { teachers = [], students = [], addTeacher, updateTeacherDept, addStudent } = useApp();

  // Reusable dark card style with hover lift effect
  const darkCard =
    'bg-[#22242e]/90 backdrop-blur-md rounded-2xl border border-slate-700/60 shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-2xl hover:border-indigo-500/50';

  // Teacher Form State (with extra profile fields)
  const [tForm, setTForm] = useState({
    id: '',
    name: '',
    email: '',
    phone: '',
    qualification: 'M.E.',
    designation: 'Assistant Professor',
    experience: '',
    department: 'CSE',
    password: '',
  });

  // Student Form State
  const [sForm, setSForm] = useState({
    id: '',
    name: '',
    department: 'CSE',
    password: '',
  });

  // Search & Filter States
  const [teacherSearch, setTeacherSearch] = useState('');
  const [studentSearch, setStudentSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('ALL');

  // Status Banner
  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  // Announcements State (Saved in localStorage)
  const [announcements, setAnnouncements] = useState(() => {
    try {
      const saved = localStorage.getItem('adminAnnouncements');
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 1,
              title: 'Internal Assessment 1 Schedule',
              text: 'All departments must finalize internal marks before Friday.',
              date: new Date().toLocaleDateString('en-IN'),
            },
          ];
    } catch {
      return [];
    }
  });
  const [newNotice, setNewNotice] = useState({ title: '', text: '' });

  useEffect(() => {
    localStorage.setItem('adminAnnouncements', JSON.stringify(announcements));
  }, [announcements]);

  const showMessage = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);
  };

  // Handlers
  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    if (!tForm.id || !tForm.name || !tForm.password) {
      showMessage('error', 'Please fill Teacher ID, Name, and Password.');
      return;
    }
    try {
      await addTeacher(tForm);
      setTForm({
        id: '',
        name: '',
        email: '',
        phone: '',
        qualification: 'M.E.',
        designation: 'Assistant Professor',
        experience: '',
        department: 'CSE',
        password: '',
      });
      showMessage('success', `Teacher ${tForm.id} created successfully!`);
    } catch {
      showMessage('error', 'Failed to create teacher. Check backend connection.');
    }
  };

  const handleCreateStudent = async (e) => {
    e.preventDefault();
    if (!sForm.id || !sForm.name || !sForm.password) {
      showMessage('error', 'Please fill Student ID, Name, and Password.');
      return;
    }
    try {
      await addStudent(sForm);
      setSForm({ id: '', name: '', department: 'CSE', password: '' });
      showMessage('success', `Student ${sForm.id} created successfully!`);
    } catch {
      showMessage('error', 'Failed to create student. Check backend connection.');
    }
  };

  const handleAddNotice = (e) => {
    e.preventDefault();
    if (!newNotice.title.trim() || !newNotice.text.trim()) return;
    setAnnouncements([
      {
        id: Date.now(),
        title: newNotice.title,
        text: newNotice.text,
        date: new Date().toLocaleDateString('en-IN'),
      },
      ...announcements,
    ]);
    setNewNotice({ title: '', text: '' });
    showMessage('success', 'Announcement posted!');
  };

  const handleDeleteNotice = (id) => {
    setAnnouncements(announcements.filter((a) => a.id !== id));
  };

  // Analytics Calculations
  const departments = ['CSE', 'ECE', 'IT', 'MECH'];
  const deptStats = departments.map((dept) => {
    const dStudents = students.filter((s) => s.department === dept);
    const dTeachers = teachers.filter((t) => t.department === dept);
    const avgAtt =
      dStudents.length > 0
        ? Math.round(
            dStudents.reduce((sum, s) => sum + Number(s.attendancePercentage ?? 0), 0) /
              dStudents.length
          )
        : 0;
    return { dept, students: dStudents.length, teachers: dTeachers.length, avgAtt };
  });

  const lowAttendanceStudents = students.filter(
    (s) => Number(s.attendancePercentage ?? 100) < 75
  );

  // Download Low Attendance CSV
  const downloadLowAttendanceCSV = () => {
    if (lowAttendanceStudents.length === 0) {
      showMessage('success', 'No students below 75% attendance.');
      return;
    }
    const headers = ['Student ID,Name,Department,Attendance %'];
    const rows = lowAttendanceStudents.map(
      (s) => `${s.id},"${s.name}",${s.department},${s.attendancePercentage ?? 0}`
    );
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers, ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'low_attendance_report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered Lists
  const filteredTeachers = teachers.filter((t) => {
    const matchText =
      (t.name || '').toLowerCase().includes(teacherSearch.toLowerCase()) ||
      (t.id || '').toLowerCase().includes(teacherSearch.toLowerCase());
    const matchDept = deptFilter === 'ALL' || t.department === deptFilter;
    return matchText && matchDept;
  });

  const filteredStudents = students.filter((s) => {
    const matchText =
      (s.name || '').toLowerCase().includes(studentSearch.toLowerCase()) ||
      (s.id || '').toLowerCase().includes(studentSearch.toLowerCase());
    const matchDept = deptFilter === 'ALL' || s.department === deptFilter;
    return matchText && matchDept;
  });

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6 text-slate-100">
      {/* Status Banner */}
      {statusMsg.text && (
        <div
          className={`flex items-center gap-2 p-4 rounded-xl text-sm font-medium border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Top Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-5 ${darkCard}`}>
          <p className="text-xs text-slate-400">Total Teachers</p>
          <p className="text-3xl font-bold text-white mt-1">{teachers.length}</p>
        </div>
        <div className={`p-5 ${darkCard}`}>
          <p className="text-xs text-slate-400">Total Students</p>
          <p className="text-3xl font-bold text-white mt-1">{students.length}</p>
        </div>
        <div className={`p-5 ${darkCard}`}>
          <p className="text-xs text-slate-400">Low Attendance (&lt;75%)</p>
          <p className="text-3xl font-bold text-rose-400 mt-1">{lowAttendanceStudents.length}</p>
        </div>
        <div className={`p-5 ${darkCard}`}>
          <p className="text-xs text-slate-400">Active Departments</p>
          <p className="text-xl font-bold text-indigo-400 mt-2">CSE, ECE, IT, MECH</p>
        </div>
      </div>

      {/* Department Analytics + Announcements */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Department Analytics Overview */}
        <div className={`lg:col-span-7 p-6 ${darkCard}`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-base flex items-center gap-2 text-white">
              <BarChart3 className="w-5 h-5 text-indigo-400" /> Department Analytics Overview
            </h3>
            <button
              type="button"
              onClick={downloadLowAttendanceCSV}
              className="inline-flex items-center gap-1.5 text-xs font-medium bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 px-3 py-1.5 rounded-lg transition"
            >
              <Download className="w-3.5 h-3.5" /> Export &lt;75% CSV
            </button>
          </div>

          <div className="space-y-4">
            {deptStats.map((d) => (
              <div key={d.dept} className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-white">
                    {d.dept}{' '}
                    <span className="text-slate-400 font-normal">
                      ({d.students} students • {d.teachers} teachers)
                    </span>
                  </span>
                  <span
                    className={`font-semibold ${
                      d.avgAtt >= 75 ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    Avg Att: {d.avgAtt}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full transition-all duration-500"
                    style={{ width: `${d.avgAtt}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Announcements / Notice Board */}
        <div className={`lg:col-span-5 p-6 ${darkCard} flex flex-col justify-between`}>
          <div>
            <h3 className="font-semibold text-base flex items-center gap-2 text-white mb-4">
              <Megaphone className="w-5 h-5 text-amber-400" /> Admin Notice Board
            </h3>

            <form onSubmit={handleAddNotice} className="space-y-2.5 mb-4">
              <input
                type="text"
                placeholder="Notice title (e.g., Holiday Notice)"
                value={newNotice.title}
                onChange={(e) => setNewNotice({ ...newNotice, title: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <textarea
                rows="2"
                placeholder="Write announcement details..."
                value={newNotice.text}
                onChange={(e) => setNewNotice({ ...newNotice, text: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
              />
              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold py-2 rounded-lg transition"
              >
                Post Announcement
              </button>
            </form>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {announcements.map((a) => (
                <div
                  key={a.id}
                  className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/60 flex justify-between items-start gap-2"
                >
                  <div>
                    <p className="text-xs font-semibold text-white">{a.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">{a.text}</p>
                    <p className="text-[10px] text-slate-500 mt-1">{a.date}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteNotice(a.id)}
                    className="text-slate-500 hover:text-rose-400 p-1"
                    title="Delete notice"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Creation Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Create Teacher (With Full Profile Details) */}
        <form onSubmit={handleCreateTeacher} className={`p-6 space-y-3.5 ${darkCard}`}>
          <h3 className="font-semibold text-lg flex items-center gap-2 text-white">
            <UserPlus className="w-5 h-5 text-indigo-400" /> Create Teacher ID & Full Profile
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Teacher ID *</label>
              <input
                type="text"
                placeholder="e.g., T101"
                value={tForm.id}
                onChange={(e) => setTForm({ ...tForm, id: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Dr. Karthik"
                value={tForm.name}
                onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Email</label>
              <input
                type="email"
                placeholder="karthik@college.edu"
                value={tForm.email}
                onChange={(e) => setTForm({ ...tForm, email: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Phone Number</label>
              <input
                type="text"
                placeholder="9876543210"
                value={tForm.phone}
                onChange={(e) => setTForm({ ...tForm, phone: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Qualification</label>
              <input
                type="text"
                placeholder="M.E., Ph.D."
                value={tForm.qualification}
                onChange={(e) => setTForm({ ...tForm, qualification: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Designation</label>
              <select
                value={tForm.designation}
                onChange={(e) => setTForm({ ...tForm, designation: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-indigo-500 outline-none"
              >
                <option value="Assistant Professor">Asst. Professor</option>
                <option value="Associate Professor">Assoc. Professor</option>
                <option value="Professor">Professor</option>
                <option value="HOD">HOD</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Experience (Yrs)</label>
              <input
                type="text"
                placeholder="e.g., 5 Years"
                value={tForm.experience}
                onChange={(e) => setTForm({ ...tForm, experience: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Allocated Dept</label>
              <select
                value={tForm.department}
                onChange={(e) => setTForm({ ...tForm, department: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-indigo-500 outline-none"
              >
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="IT">IT</option>
                <option value="MECH">MECH</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Initial Password *</label>
              <input
                type="password"
                placeholder="Enter password"
                value={tForm.password}
                onChange={(e) => setTForm({ ...tForm, password: e.target.value })}
                className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2.5 rounded-lg text-sm font-semibold transition"
          >
            Create Teacher Account
          </button>
        </form>

        {/* Create Student */}
        <form onSubmit={handleCreateStudent} className={`p-6 space-y-4 ${darkCard}`}>
          <h3 className="font-semibold text-lg flex items-center gap-2 text-white">
            <Users className="w-5 h-5 text-emerald-400" /> Create Student ID
          </h3>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Student Roll / ID *</label>
            <input
              type="text"
              placeholder="e.g., S201"
              value={sForm.id}
              onChange={(e) => setSForm({ ...sForm, id: e.target.value })}
              className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Student Full Name *</label>
            <input
              type="text"
              placeholder="e.g., Arun Kumar"
              value={sForm.name}
              onChange={(e) => setSForm({ ...sForm, name: e.target.value })}
              className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Department</label>
            <select
              value={sForm.department}
              onChange={(e) => setSForm({ ...sForm, department: e.target.value })}
              className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white focus:border-emerald-500 outline-none"
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="IT">IT</option>
              <option value="MECH">MECH</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Initial Password *</label>
            <input
              type="password"
              placeholder="Enter password"
              value={sForm.password}
              onChange={(e) => setSForm({ ...sForm, password: e.target.value })}
              className="w-full bg-slate-900/70 border border-slate-700 rounded-lg p-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg text-sm font-semibold transition"
          >
            Create Student Account
          </button>
        </form>
      </div>

      {/* Manage Teachers Table (Full Details + Search & Dept Filter) */}
      <div className={`p-6 ${darkCard}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-semibold text-lg flex items-center gap-2 text-white">
            <Building2 className="w-5 h-5 text-indigo-400" /> Manage Teachers & Department Allocation
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search teacher..."
                value={teacherSearch}
                onChange={(e) => setTeacherSearch(e.target.value)}
                className="bg-slate-900/70 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <select
              value={deptFilter}
              onChange={(e) => setDeptFilter(e.target.value)}
              className="bg-slate-900/70 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:border-indigo-500 outline-none"
            >
              <option value="ALL">All Depts</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="IT">IT</option>
              <option value="MECH">MECH</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/70 text-slate-400">
                <th className="p-3">ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Qualification</th>
                <th className="p-3">Designation</th>
                <th className="p-3">Contact</th>
                <th className="p-3">Dept</th>
                <th className="p-3">Change Dept</th>
              </tr>
            </thead>
            <tbody>
              {filteredTeachers.length === 0 ? (
                <tr>
                  <td colSpan="7" className="p-6 text-center text-slate-400">
                    No teachers found.
                  </td>
                </tr>
              ) : (
                filteredTeachers.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-slate-700/40 hover:bg-slate-800/60 transition"
                  >
                    <td className="p-3 font-medium text-white">{t.id}</td>
                    <td className="p-3 text-slate-200">{t.name}</td>
                    <td className="p-3 text-slate-400">{t.qualification || '-'}</td>
                    <td className="p-3 text-slate-400">{t.designation || '-'}</td>
                    <td className="p-3 text-slate-400">{t.phone || t.email || '-'}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-0.5 bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md text-xs font-medium">
                        {t.department}
                      </span>
                    </td>
                    <td className="p-3">
                      <select
                        value={t.department}
                        onChange={(e) => updateTeacherDept(t.id, e.target.value)}
                        className="bg-slate-900 border border-slate-700 rounded-md px-2 py-1 text-xs text-white"
                      >
                        <option value="CSE">CSE</option>
                        <option value="ECE">ECE</option>
                        <option value="IT">IT</option>
                        <option value="MECH">MECH</option>
                      </select>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Registered Students List */}
      <div className={`p-6 ${darkCard}`}>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="font-semibold text-lg flex items-center gap-2 text-white">
            <Users className="w-5 h-5 text-emerald-400" /> Registered Students
          </h3>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search student..."
              value={studentSearch}
              onChange={(e) => setStudentSearch(e.target.value)}
              className="bg-slate-900/70 border border-slate-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-emerald-500 outline-none"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-700/70 text-slate-400">
                <th className="p-3">Student ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Department</th>
                <th className="p-3">Attendance %</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-6 text-center text-slate-400">
                    No students found.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((s) => {
                  const att = Number(s.attendancePercentage ?? 100);
                  return (
                    <tr
                      key={s.id}
                      className="border-b border-slate-700/40 hover:bg-slate-800/60 transition"
                    >
                      <td className="p-3 font-medium text-white">{s.id}</td>
                      <td className="p-3 text-slate-200">{s.name}</td>
                      <td className="p-3">
                        <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-md text-xs font-medium">
                          {s.department}
                        </span>
                      </td>
                      <td className="p-3 font-semibold text-white">{att}%</td>
                      <td className="p-3">
                        {att < 75 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-rose-500/15 text-rose-400 border border-rose-500/30 rounded-md text-xs font-medium">
                            <AlertTriangle className="w-3 h-3" /> Low Att.
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-md text-xs font-medium">
                            Good
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}