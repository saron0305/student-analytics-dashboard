import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserPlus, Building2, Users, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminDashboard() {
  const { teachers, students, addTeacher, updateTeacherDept, addStudent } = useApp();

  // Teacher Form State
  const [tForm, setTForm] = useState({
    id: '',
    name: '',
    email: '',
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

  const [statusMsg, setStatusMsg] = useState({ type: '', text: '' });

  const showMessage = (type, text) => {
    setStatusMsg({ type, text });
    setTimeout(() => setStatusMsg({ type: '', text: '' }), 4000);
  };

  const handleCreateTeacher = async (e) => {
    e.preventDefault();
    if (!tForm.id || !tForm.name || !tForm.password) {
      showMessage('error', 'Please fill Teacher ID, Name, and Password.');
      return;
    }
    try {
      await addTeacher(tForm);
      setTForm({ id: '', name: '', email: '', department: 'CSE', password: '' });
      showMessage('success', `Teacher ${tForm.id} created successfully!`);
    } catch (err) {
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
    } catch (err) {
      showMessage('error', 'Failed to create student. Check backend connection.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Status Banner */}
      {statusMsg.text && (
        <div
          className={`flex items-center gap-2 p-4 rounded-xl text-sm font-medium border ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-rose-50 text-rose-700 border-rose-200'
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

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Total Teachers</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{teachers.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Total Students</p>
          <p className="text-3xl font-bold text-slate-800 mt-1">{students.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Active Departments</p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">CSE, ECE, IT, MECH</p>
        </div>
      </div>

      {/* Creation Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Teacher */}
        <form
          onSubmit={handleCreateTeacher}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
        >
          <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800">
            <UserPlus className="w-5 h-5 text-indigo-600" /> Create Teacher ID & Allocate Dept
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Teacher ID</label>
            <input
              type="text"
              placeholder="e.g., T101"
              value={tForm.id}
              onChange={(e) => setTForm({ ...tForm, id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Teacher Name</label>
            <input
              type="text"
              placeholder="e.g., Dr. Karthik"
              value={tForm.name}
              onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Email (Optional)</label>
            <input
              type="email"
              placeholder="e.g., karthik@college.edu"
              value={tForm.email}
              onChange={(e) => setTForm({ ...tForm, email: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Allocated Department</label>
            <select
              value={tForm.department}
              onChange={(e) => setTForm({ ...tForm, department: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="IT">IT</option>
              <option value="MECH">MECH</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Initial Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={tForm.password}
              onChange={(e) => setTForm({ ...tForm, password: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
          >
            Create Teacher Account
          </button>
        </form>

        {/* Create Student */}
        <form
          onSubmit={handleCreateStudent}
          className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4"
        >
          <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800">
            <Users className="w-5 h-5 text-emerald-600" /> Create Student ID
          </h3>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Student Roll / ID</label>
            <input
              type="text"
              placeholder="e.g., S201"
              value={sForm.id}
              onChange={(e) => setSForm({ ...sForm, id: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Student Full Name</label>
            <input
              type="text"
              placeholder="e.g., Arun Kumar"
              value={sForm.name}
              onChange={(e) => setSForm({ ...sForm, name: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Department</label>
            <select
              value={sForm.department}
              onChange={(e) => setSForm({ ...sForm, department: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="IT">IT</option>
              <option value="MECH">MECH</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Initial Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={sForm.password}
              onChange={(e) => setSForm({ ...sForm, password: e.target.value })}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-sm text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-semibold hover:bg-emerald-700 transition"
          >
            Create Student Account
          </button>
        </form>
      </div>

      {/* Manage & Edit Teacher Department Allocation */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800 mb-4">
          <Building2 className="w-5 h-5 text-indigo-600" /> Manage Teacher Department Allocation
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                <th className="p-3">Teacher ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Current Department</th>
                <th className="p-3">Change Department</th>
              </tr>
            </thead>
            <tbody>
              {teachers.length === 0 ? (
                <tr>
                  <td colSpan="5" className="p-4 text-center text-slate-400">
                    No teachers found. Create a teacher above.
                  </td>
                </tr>
              ) : (
                teachers.map((t) => (
                  <tr key={t.id} className="border-b hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-800">{t.id}</td>
                    <td className="p-3 text-slate-700">{t.name}</td>
                    <td className="p-3 text-slate-500">{t.email || '-'}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md font-medium">
                        {t.department}
                      </span>
                    </td>
                    <td className="p-3">
                      <select
                        value={t.department}
                        onChange={(e) => updateTeacherDept(t.id, e.target.value)}
                        className="border border-slate-300 rounded-md px-2 py-1 text-sm text-slate-800 bg-white"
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

      {/* Students List */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800 mb-4">
          <Users className="w-5 h-5 text-emerald-600" /> Registered Students
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b bg-slate-50 text-slate-600">
                <th className="p-3">Student ID</th>
                <th className="p-3">Name</th>
                <th className="p-3">Department</th>
                <th className="p-3">Attendance %</th>
              </tr>
            </thead>
            <tbody>
              {students.length === 0 ? (
                <tr>
                  <td colSpan="4" className="p-4 text-center text-slate-400">
                    No students found. Create a student above.
                  </td>
                </tr>
              ) : (
                students.map((s) => (
                  <tr key={s.id} className="border-b hover:bg-slate-50">
                    <td className="p-3 font-medium text-slate-800">{s.id}</td>
                    <td className="p-3 text-slate-700">{s.name}</td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 rounded-md font-medium">
                        {s.department}
                      </span>
                    </td>
                    <td className="p-3 font-medium text-slate-700">
                      {s.attendancePercentage ?? 100}%
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}