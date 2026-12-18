import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserPlus, Building2, Users } from 'lucide-react';

export default function AdminDashboard() {
  const { teachers, students, addTeacher, updateTeacherDept, addStudent } = useApp();

  // Teacher Form State
  const [tForm, setTForm] = useState({ id: '', name: '', email: '', department: 'CSE' });
  // Student Form State
  const [sForm, setSForm] = useState({ id: '', name: '', department: 'CSE' });

  const handleCreateTeacher = (e) => {
    e.preventDefault();
    if (!tForm.id || !tForm.name) return;
    addTeacher(tForm);
    setTForm({ id: '', name: '', email: '', department: 'CSE' });
  };

  const handleCreateStudent = (e) => {
    e.preventDefault();
    if (!sForm.id || !sForm.name) return;
    addStudent({
      ...sForm,
      attendancePercentage: 100,
      attendanceHistory: [],
      marks: { subject1: 0, subject2: 0, subject3: 0 },
    });
    setSForm({ id: '', name: '', department: 'CSE' });
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Total Teachers</p>
          <p className="text-2xl font-bold text-slate-800">{teachers.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Total Students</p>
          <p className="text-2xl font-bold text-slate-800">{students.length}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-sm text-slate-500">Active Departments</p>
          <p className="text-2xl font-bold text-indigo-600">CSE, ECE, IT, MECH</p>
        </div>
      </div>

      {/* Creation Forms */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Create Teacher */}
        <form onSubmit={handleCreateTeacher} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800">
            <UserPlus className="w-5 h-5 text-indigo-600" /> Create Teacher ID & Allocate Dept
          </h3>
          <input
            type="text"
            placeholder="Teacher ID (e.g., T103)"
            value={tForm.id}
            onChange={(e) => setTForm({ ...tForm, id: e.target.value })}
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Teacher Name"
            value={tForm.name}
            onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
            required
          />
          <select
            value={tForm.department}
            onChange={(e) => setTForm({ ...tForm, department: e.target.value })}
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
          >
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="IT">IT</option>
            <option value="MECH">MECH</option>
          </select>
          <button className="w-full bg-indigo-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-indigo-700">
            Create Teacher Account
          </button>
        </form>

        {/* Create Student */}
        <form onSubmit={handleCreateStudent} className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2 text-slate-800">
            <Users className="w-5 h-5 text-emerald-600" /> Create Student ID
          </h3>
          <input
            type="text"
            placeholder="Student Roll/ID (e.g., S204)"
            value={sForm.id}
            onChange={(e) => setSForm({ ...sForm, id: e.target.value })}
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
            required
          />
          <input
            type="text"
            placeholder="Student Full Name"
            value={sForm.name}
            onChange={(e) => setSForm({ ...sForm, name: e.target.value })}
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
            required
          />
          <select
            value={sForm.department}
            onChange={(e) => setSForm({ ...sForm, department: e.target.value })}
            className="w-full border border-slate-300 rounded-lg p-2.5 text-sm"
          >
            <option value="CSE">CSE</option>
            <option value="ECE">ECE</option>
            <option value="IT">IT</option>
            <option value="MECH">MECH</option>
          </select>
          <button className="w-full bg-emerald-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-emerald-700">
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
                <th className="p-3">Current Department</th>
                <th className="p-3">Change Department</th>
              </tr>
            </thead>
            <tbody>
              {teachers.map((t) => (
                <tr key={t.id} className="border-b hover:bg-slate-50">
                  <td className="p-3 font-medium">{t.id}</td>
                  <td className="p-3">{t.name}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-md font-medium">
                      {t.department}
                    </span>
                  </td>
                  <td className="p-3">
                    <select
                      value={t.department}
                      onChange={(e) => updateTeacherDept(t.id, e.target.value)}
                      className="border border-slate-300 rounded-md px-2 py-1 text-sm"
                    >
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="IT">IT</option>
                      <option value="MECH">MECH</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}