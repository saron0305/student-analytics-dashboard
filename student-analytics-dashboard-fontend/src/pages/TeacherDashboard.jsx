import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Edit3, Check } from 'lucide-react';

export default function TeacherDashboard() {
  const { currentUser, students, teachers, updateStudentPerformance } = useApp();

  const teacherInfo = teachers.find((t) => t.id === currentUser.data.id) || currentUser.data;
  const deptStudents = students.filter((s) => s.department === teacherInfo.department);

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const startEdit = (student) => {
    setEditingId(student.id);
    setEditForm({
      subject1: student.marks?.subject1 ?? 0,
      subject2: student.marks?.subject2 ?? 0,
      subject3: student.marks?.subject3 ?? 0,
      attendancePercentage: student.attendancePercentage ?? 100,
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
    <div className="min-h-screen bg-[#0B0B1A] text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="bg-gradient-to-r from-[#15152C] to-[#1E1E3F] border border-[#2B2B54] p-6 rounded-2xl shadow-lg flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-white">Welcome, {teacherInfo.name}</h2>
            <p className="text-[#8E8EAC] text-sm mt-1">
              Allocated Department:{' '}
              <span className="font-semibold text-[#00D4FF]">{teacherInfo.department}</span>
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-bold text-[#00E676]">{deptStudents.length}</p>
            <p className="text-xs text-[#8E8EAC] uppercase tracking-wider">Dept Students</p>
          </div>
        </div>

        {/* Students Table */}
        <div className="bg-[#15152C] p-6 rounded-xl border border-[#2B2B54] shadow-lg overflow-x-auto">
          <h3 className="font-semibold text-lg text-white mb-4">
            {teacherInfo.department} Students — Marks & Attendance Management
          </h3>

          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#2B2B54] bg-[#111126] text-[#8E8EAC]">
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
                  <tr
                    key={s.id}
                    className="border-b border-[#2B2B54]/60 hover:bg-[#1E1E3F] transition"
                  >
                    <td className="p-3 font-medium text-[#00D4FF]">{s.id}</td>
                    <td className="p-3 font-medium text-white">{s.name}</td>

                    {isEditing ? (
                      <>
                        <td className="p-3">
                          <input
                            type="number"
                            value={editForm.subject1}
                            onChange={(e) => setEditForm({ ...editForm, subject1: e.target.value })}
                            className="w-16 bg-[#0B0B1A] border border-[#2B2B54] text-white rounded p-1"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={editForm.subject2}
                            onChange={(e) => setEditForm({ ...editForm, subject2: e.target.value })}
                            className="w-16 bg-[#0B0B1A] border border-[#2B2B54] text-white rounded p-1"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={editForm.subject3}
                            onChange={(e) => setEditForm({ ...editForm, subject3: e.target.value })}
                            className="w-16 bg-[#0B0B1A] border border-[#2B2B54] text-white rounded p-1"
                          />
                        </td>
                        <td className="p-3">
                          <input
                            type="number"
                            value={editForm.attendancePercentage}
                            onChange={(e) => setEditForm({ ...editForm, attendancePercentage: e.target.value })}
                            className="w-16 bg-[#0B0B1A] border border-[#2B2B54] text-white rounded p-1"
                          />
                        </td>
                        <td className="p-3">
                          <select
                            value={editForm.todayStatus}
                            onChange={(e) => setEditForm({ ...editForm, todayStatus: e.target.value })}
                            className="bg-[#0B0B1A] border border-[#2B2B54] text-white rounded p-1"
                          >
                            <option value="Present">Present</option>
                            <option value="Absent">Absent</option>
                          </select>
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => saveEdit(s.id)}
                            className="flex items-center gap-1 bg-[#00E676] text-[#0B0B1A] font-semibold px-3 py-1 rounded-md text-xs hover:opacity-90"
                          >
                            <Check className="w-3.5 h-3.5" /> Save
                          </button>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="p-3">{s.marks?.subject1 ?? 0}</td>
                        <td className="p-3">{s.marks?.subject2 ?? 0}</td>
                        <td className="p-3">{s.marks?.subject3 ?? 0}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                              s.attendancePercentage < 75
                                ? 'bg-[#FF4D7D]/20 text-[#FF4D7D] border border-[#FF4D7D]/40'
                                : 'bg-[#00E676]/20 text-[#00E676] border border-[#00E676]/40'
                            }`}
                          >
                            {s.attendancePercentage}%
                          </span>
                        </td>
                        <td className="p-3 text-[#8E8EAC]">
                          {s.attendanceHistory?.[0]?.status || 'N/A'}
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => startEdit(s)}
                            className="flex items-center gap-1 text-[#00D4FF] hover:bg-[#00D4FF]/10 px-2.5 py-1 rounded-md text-xs font-medium transition"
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
    </div>
  );
}