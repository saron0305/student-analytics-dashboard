import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Edit3, Check } from 'lucide-react';

export default function TeacherDashboard() {
  const { currentUser, students, teachers, updateStudentPerformance } = useApp();

  // Get latest teacher info (in case Admin changed department)
  const teacherInfo = teachers.find((t) => t.id === currentUser.data.id) || currentUser.data;

  // Filter students belonging ONLY to this teacher's allocated department
  const deptStudents = students.filter((s) => s.department === teacherInfo.department);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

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

  const saveEdit = (studentId) => {
    updateStudentPerformance(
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

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="bg-indigo-600 text-white p-6 rounded-2xl shadow-sm flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {teacherInfo.name}</h2>
          <p className="text-indigo-100 text-sm mt-1">
            Allocated Department: <span className="font-semibold underline">{teacherInfo.department}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">{deptStudents.length}</p>
          <p className="text-xs text-indigo-100">Department Students</p>
        </div>
      </div>

      {/* Students Table */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
        <h3 className="font-semibold text-lg text-slate-800 mb-4">
          {teacherInfo.department} Students — Marks & Attendance Management
        </h3>

        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="border-b bg-slate-50 text-slate-600">
              <th className="p-3">ID</th>
              <th className="p-3">Student Name</th>
              <th className="p-3">Sub 1</th>
              <th className="p-3">Sub 2</th>
              <th className="p-3">Sub 3</th>
              <th className="p-3">Attendance %</th>
              <th className="p-3">Today's Status</th>
              <th className="p-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {deptStudents.map((s) => {
              const isEditing = editingId === s.id;
              return (
                <tr key={s.id} className="border-b hover:bg-slate-50">
                  <td className="p-3 font-medium">{s.id}</td>
                  <td className="p-3 font-medium text-slate-800">{s.name}</td>

                  {isEditing ? (
                    <>
                      <td className="p-3">
                        <input
                          type="number"
                          value={editForm.subject1}
                          onChange={(e) => setEditForm({ ...editForm, subject1: e.target.value })}
                          className="w-16 border rounded p-1"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          value={editForm.subject2}
                          onChange={(e) => setEditForm({ ...editForm, subject2: e.target.value })}
                          className="w-16 border rounded p-1"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          value={editForm.subject3}
                          onChange={(e) => setEditForm({ ...editForm, subject3: e.target.value })}
                          className="w-16 border rounded p-1"
                        />
                      </td>
                      <td className="p-3">
                        <input
                          type="number"
                          value={editForm.attendancePercentage}
                          onChange={(e) => setEditForm({ ...editForm, attendancePercentage: e.target.value })}
                          className="w-16 border rounded p-1"
                        />
                      </td>
                      <td className="p-3">
                        <select
                          value={editForm.todayStatus}
                          onChange={(e) => setEditForm({ ...editForm, todayStatus: e.target.value })}
                          className="border rounded p-1"
                        >
                          <option value="Present">Present</option>
                          <option value="Absent">Absent</option>
                        </select>
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => saveEdit(s.id)}
                          className="flex items-center gap-1 bg-emerald-600 text-white px-3 py-1 rounded-md text-xs hover:bg-emerald-700"
                        >
                          <Check className="w-3.5 h-3.5" /> Save
                        </button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="p-3">{s.marks.subject1}</td>
                      <td className="p-3">{s.marks.subject2}</td>
                      <td className="p-3">{s.marks.subject3}</td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                            s.attendancePercentage < 75
                              ? 'bg-rose-100 text-rose-700'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {s.attendancePercentage}%
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">
                        {s.attendanceHistory[0]?.status || 'N/A'}
                      </td>
                      <td className="p-3">
                        <button
                          onClick={() => startEdit(s)}
                          className="flex items-center gap-1 text-indigo-600 hover:bg-indigo-50 px-2.5 py-1 rounded-md text-xs font-medium"
                        >
                          <Edit3 className="w-3.5 h-3.5" /> Edit
                        </button>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}