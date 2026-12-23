import { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Home,
  Calendar,
  FileText,
  KeyRound,
  LogOut,
  BookOpen,
  Cpu,
  Database,
  Shield,
  Sigma,
  GraduationCap,
  Camera,
  X,
  Upload,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

function CircularProgress({ percentage, color = '#FF4D7D' }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-24 h-24 mx-auto my-3 transition-transform duration-300 group-hover:scale-105">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="transparent" stroke="#2B2B54" strokeWidth="8" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="transparent"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-sm font-bold text-white">{percentage}%</span>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const {
    currentUser,
    students,
    announcements,
    changePassword,
    setCurrentUser,
    updateStudentPerformance,
  } = useApp();
  const [activeTab, setActiveTab] = useState('home');

  // Change Password Modal State
  const [showPwdModal, setShowPwdModal] = useState(false);
  const [pwdForm, setPwdForm] = useState({ old_password: '', new_password: '' });
  const [pwdMsg, setPwdMsg] = useState({ text: '', isError: false });

  // Direct Camera + Upload QR Scanner State
  const [scanning, setScanning] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [qrMsg, setQrMsg] = useState({ type: '', text: '' });
  const scannerRef = useRef(null);

  const student = students.find((s) => s.id === currentUser.data.id) || currentUser.data;

  // Live Leave / OD Request State
  const [leaveForm, setLeaveForm] = useState({ type: 'Leave', date: '', reason: '' });
  const [myLeaves, setMyLeaves] = useState(() => {
    try {
      const all = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
      return all.filter((r) => r.studentId === student.id);
    } catch {
      return [];
    }
  });

  // Sync Leave status when localStorage updates (e.g. from Teacher tab)
  useEffect(() => {
    const syncLeaves = () => {
      try {
        const all = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
        setMyLeaves(all.filter((r) => r.studentId === student.id));
      } catch {
        setMyLeaves([]);
      }
    };
    window.addEventListener('storage', syncLeaves);
    return () => window.removeEventListener('storage', syncLeaves);
  }, [student.id]);

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    if (!leaveForm.date || !leaveForm.reason.trim()) return;

    const newReq = {
      id: Date.now(),
      studentId: student.id,
      studentName: student.name,
      department: student.department,
      type: leaveForm.type, // 'Leave' or 'OD'
      date: leaveForm.date,
      reason: leaveForm.reason.trim(),
      status: 'Pending',
    };

    const all = JSON.parse(localStorage.getItem('leaveRequests') || '[]');
    const updatedAll = [newReq, ...all];
    localStorage.setItem('leaveRequests', JSON.stringify(updatedAll));
    setMyLeaves(updatedAll.filter((r) => r.studentId === student.id));
    setLeaveForm({ type: 'Leave', date: '', reason: '' });
  };

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop().catch(() => {});
    }
    setScanning(false);
  };

  const handleZoomChange = async (val) => {
    setZoom(val);
    const videoEl = document.querySelector('#direct-qr-reader video');
    const track = videoEl?.srcObject?.getVideoTracks?.()[0];
    if (track && track.applyConstraints) {
      try {
        await track.applyConstraints({ advanced: [{ zoom: Number(val) }] });
      } catch {
        // Ignore if device camera does not support zoom constraints
      }
    }
  };

  const processQRData = async (decodedText) => {
    try {
      const data = JSON.parse(decodedText);

      if (data.type !== 'ATTENDANCE_QR') {
        setQrMsg({ type: 'error', text: 'Invalid QR code.' });
        return;
      }
      if (data.startsAt && Date.now() < data.startsAt) {
        setQrMsg({
          type: 'error',
          text: `Class starts at ${data.startTime}. Scan then!`,
        });
        return;
      }
      if (Date.now() > data.expiresAt) {
        setQrMsg({ type: 'error', text: 'Class QR session has expired!' });
        stopScanner();
        return;
      }
      if (data.department !== student.department) {
        setQrMsg({
          type: 'error',
          text: `This QR is for ${data.department} department only.`,
        });
        return;
      }
      if (data.networkIP) {
        try {
          const ipRes = await fetch('https://api.ipify.org?format=json');
          const ipData = await ipRes.json();
          if (ipData.ip !== data.networkIP) {
            setQrMsg({
              type: 'error',
              text: 'Wrong network! Connect to the classroom Wi-Fi to mark attendance.',
            });
            return;
          }
        } catch {
          setQrMsg({
            type: 'error',
            text: 'Could not verify your network. Try again.',
          });
          return;
        }
      }

      if (updateStudentPerformance && student) {
        const currentAtt = Number(student.attendancePercentage ?? 0);
        await updateStudentPerformance(
          student.id,
          student.marks || { subject1: 0, subject2: 0, subject3: 0 },
          Math.min(100, currentAtt + 1),
          'Present'
        );
      }
      setQrMsg({
        type: 'success',
        text: `Attendance marked as Present for ${data.subject || 'class'}!`,
      });
      stopScanner();
    } catch {
      setQrMsg({ type: 'error', text: 'Could not read attendance QR.' });
    }
  };

  const handleScanFromImage = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setQrMsg({ type: '', text: '' });

    try {
      const html5Qr = new Html5Qrcode('hidden-qr-file-reader');
      const decodedText = await html5Qr.scanFile(file, true);
      await processQRData(decodedText);
    } catch {
      setQrMsg({
        type: 'error',
        text: 'No valid QR code found in that image.',
      });
    }
    e.target.value = '';
  };

  useEffect(() => {
    if (!scanning) return;

    const html5QrCode = new Html5Qrcode('direct-qr-reader');
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        async (decodedText) => {
          await processQRData(decodedText);
        },
        () => {}
      )
      .catch(() => {
        setQrMsg({
          type: 'error',
          text: 'Camera access denied or unavailable. Browser permission allow pannunga.',
        });
        setScanning(false);
      });

    return () => {
      if (html5QrCode.isScanning) {
        html5QrCode.stop().catch(() => {});
      }
    };
  }, [scanning, student]);

  const handleLogout = () => {
    localStorage.removeItem('eduTrackUser');
    setCurrentUser(null);
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg({ text: '', isError: false });
    try {
      await changePassword({
        role: 'student',
        user_id: student.id,
        old_password: pwdForm.old_password,
        new_password: pwdForm.new_password,
      });
      setPwdMsg({ text: 'Password changed successfully!', isError: false });
      setPwdForm({ old_password: '', new_password: '' });
    } catch (err) {
      setPwdMsg({ text: err.message, isError: true });
    }
  };

  const attendanceCards = [
    { name: 'Engineering Graphics', ratio: '12/14', percent: student.attendancePercentage || 86, icon: BookOpen, color: 'bg-[#00D4FF]', ring: '#00D4FF' },
    { name: 'Mathematical Engineering', ratio: '27/29', percent: Math.min(100, (student.attendancePercentage || 86) + 5), icon: Sigma, color: 'bg-[#FF4D7D]', ring: '#FF4D7D' },
    { name: 'Computer Architecture', ratio: '27/30', percent: Math.max(50, (student.attendancePercentage || 86) - 5), icon: Cpu, color: 'bg-[#00E676]', ring: '#00E676' },
    { name: 'Database Management', ratio: '24/25', percent: Math.min(100, (student.attendancePercentage || 86) + 8), icon: Database, color: 'bg-[#FFB300]', ring: '#FFB300' },
    { name: 'Network Security', ratio: '25/27', percent: Math.min(100, (student.attendancePercentage || 86) + 4), icon: Shield, color: 'bg-[#7B61FF]', ring: '#7B61FF' },
  ];

  const timetable = [
    { time: '10–11 AM', room: '33-309', subject: 'DBMS130', type: 'Lecture' },
    { time: '11–12 AM', room: '38-719', subject: 'CS200', type: 'Lecture' },
    { time: '01–02 PM', room: '33-309', subject: 'MTH166', type: 'Lecture' },
  ];

  const teachersOnLeave = [
    { name: 'The Professor', status: 'Full Day' },
    { name: 'Lisa Manobal', status: 'Half Day' },
    { name: 'Himanshu Jindal', status: 'Full Day' },
  ];

  const cardClass =
    'bg-[#15152C] border border-[#2B2B54] rounded-2xl shadow-lg transition-all duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_0_20px_rgba(123,97,255,0.2)] hover:border-[#7B61FF] cursor-pointer';

  return (
    <div className="min-h-screen text-white">
      {/* Top Navbar */}
      <header className="bg-[#111126] border-b border-[#2B2B54] px-6 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 font-bold text-xl">
          <GraduationCap className="w-7 h-7 text-[#FF4D7D]" />
          <span>UMS</span>
        </div>

        <nav className="flex items-center gap-2 md:gap-6 text-sm font-medium">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5 ${
              activeTab === 'home' ? 'bg-[#7B61FF]/20 text-[#00D4FF]' : 'text-[#8E8EAC] hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" /> Home
          </button>
          <button
            onClick={() => setActiveTab('timetable')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5 ${
              activeTab === 'timetable' ? 'bg-[#7B61FF]/20 text-[#00D4FF]' : 'text-[#8E8EAC] hover:text-white'
            }`}
          >
            <Calendar className="w-4 h-4" /> Time Table
          </button>
          <button
            onClick={() => setActiveTab('examination')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-all duration-200 hover:-translate-y-0.5 ${
              activeTab === 'examination' ? 'bg-[#7B61FF]/20 text-[#00D4FF]' : 'text-[#8E8EAC] hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" /> Examination
          </button>
          <button
            onClick={() => {
              setPwdMsg({ text: '', isError: false });
              setShowPwdModal(true);
            }}
            className="hidden md:flex items-center gap-1.5 px-3 py-2 text-[#8E8EAC] hover:text-white transition-all duration-200 hover:-translate-y-0.5"
          >
            <KeyRound className="w-4 h-4" /> Change Password
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-2 text-[#FF4D7D] hover:bg-[#FF4D7D]/10 rounded-lg transition-all duration-200 hover:-translate-y-0.5"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </nav>
      </header>

      {/* Main 3-Column Grid */}
      <div className="max-w-[1400px] mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT SIDEBAR: Profile */}
        <aside className={`lg:col-span-2 p-5 space-y-5 ${cardClass}`}>
          <div className="flex flex-col items-center text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#FF4D7D] to-[#7B61FF] text-white flex items-center justify-center text-2xl font-bold mb-3 shadow-lg">
              {student.name?.charAt(0) || 'S'}
            </div>
            <h2 className="font-bold text-lg text-white">Hey, {student.name}</h2>
            <p className="text-xs text-[#00D4FF]">{student.id}</p>
          </div>

          <div className="space-y-3 text-xs pt-3 border-t border-[#2B2B54]">
            <div>
              <p className="font-semibold text-[#8E8EAC]">Course</p>
              <p className="text-white">BTech. {student.department}</p>
            </div>
            <div>
              <p className="font-semibold text-[#8E8EAC]">Overall Attendance</p>
              <p className={student.attendancePercentage < 75 ? 'text-[#FF4D7D] font-bold' : 'text-[#00E676] font-bold'}>
                {student.attendancePercentage}%
              </p>
            </div>
            <div>
              <p className="font-semibold text-[#8E8EAC]">Contact</p>
              <p className="text-white">1234567890</p>
            </div>
            <div>
              <p className="font-semibold text-[#8E8EAC]">Email</p>
              <p className="text-white">{student.id.toLowerCase()}@college.edu</p>
            </div>
            <div>
              <p className="font-semibold text-[#8E8EAC]">Address</p>
              <p className="text-white">Chennai, Tamil Nadu</p>
            </div>
          </div>
        </aside>

        {/* CENTER CONTENT */}
        <main className="lg:col-span-7 space-y-6">
          {activeTab === 'home' && (
            <>
              {/* Direct Camera + Upload QR Attendance Scanner */}
              <div className="bg-[#15152C] border border-[#2B2B54] rounded-2xl p-5 text-white space-y-4 shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-semibold text-base flex items-center gap-2">
                    <Camera className="w-5 h-5 text-[#00D4FF]" /> Scan Attendance QR
                  </h3>

                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-1.5 bg-[#2B2B54] hover:bg-[#3A3A6E] text-white text-xs font-semibold px-3 py-2 rounded-lg transition">
                      <Upload className="w-3.5 h-3.5" /> Upload QR
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleScanFromImage}
                        className="hidden"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setQrMsg({ type: '', text: '' });
                        if (scanning) {
                          stopScanner();
                        } else {
                          setScanning(true);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-lg transition ${
                        scanning
                          ? 'bg-[#FF4D7D] hover:bg-[#e63e6c] text-white'
                          : 'bg-gradient-to-r from-[#7B61FF] to-[#00D4FF] hover:opacity-90 text-white'
                      }`}
                    >
                      {scanning ? (
                        <>
                          <X className="w-3.5 h-3.5" /> Close Camera
                        </>
                      ) : (
                        'Open Camera'
                      )}
                    </button>
                  </div>
                </div>

                {/* Hidden container for image file scanning */}
                <div id="hidden-qr-file-reader" className="hidden" />

                {qrMsg.text && (
                  <div
                    className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium border ${
                      qrMsg.type === 'success'
                        ? 'bg-[#00E676]/15 text-[#00E676] border-[#00E676]/30'
                        : 'bg-[#FF4D7D]/15 text-[#FF4D7D] border-[#FF4D7D]/30'
                    }`}
                  >
                    {qrMsg.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 shrink-0" />
                    )}
                    <span>{qrMsg.text}</span>
                  </div>
                )}

                {scanning && (
                  <div className="space-y-3">
                    <div className="rounded-xl overflow-hidden bg-black border border-[#2B2B54]">
                      <div id="direct-qr-reader" className="w-full" />
                    </div>
                    <div className="px-2">
                      <label className="text-[11px] text-[#8E8EAC] flex justify-between mb-1">
                        <span>Camera Zoom</span>
                        <span>{zoom}x</span>
                      </label>
                      <input
                        type="range"
                        min="1"
                        max="5"
                        step="0.5"
                        value={zoom}
                        onChange={(e) => handleZoomChange(e.target.value)}
                        className="w-full accent-[#00D4FF]"
                      />
                    </div>
                  </div>
                )}
              </div>

              <section>
                <h2 className="text-xl font-bold mb-4 text-white">Attendance</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-4">
                  {attendanceCards.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div key={idx} className={`group p-4 flex flex-col justify-between ${cardClass}`}>
                        <div>
                          <div className={`w-9 h-9 rounded-full ${item.color} text-[#0B0B1A] flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <h3 className="font-semibold text-xs leading-snug min-h-[32px] text-white">
                            {item.name}
                          </h3>
                          <p className="text-lg font-bold mt-1 text-white">{item.ratio}</p>
                        </div>

                        <CircularProgress percentage={item.percent} color={item.ring} />

                        <p className="text-[11px] text-center text-[#8E8EAC]">Last 24 Hours</p>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section>
                <h2 className="text-xl font-bold mb-4 text-white">Today&apos;s Timetable</h2>
                <div className="bg-[#15152C] border border-[#2B2B54] rounded-2xl shadow-lg overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#111126] text-[#8E8EAC]">
                      <tr>
                        <th className="p-4">Time</th>
                        <th className="p-4">Room No.</th>
                        <th className="p-4">Subject</th>
                        <th className="p-4">Type</th>
                      </tr>
                    </thead>
                    <tbody>
                      {timetable.map((row, idx) => (
                        <tr key={idx} className="border-t border-[#2B2B54]/60 hover:bg-[#1E1E3F] transition">
                          <td className="p-4">{row.time}</td>
                          <td className="p-4 text-[#00D4FF]">{row.room}</td>
                          <td className="p-4 font-medium">{row.subject}</td>
                          <td className="p-4 text-[#8E8EAC]">{row.type}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* Apply Leave / On-Duty (OD) Workflow Card */}
              <section>
                <div className="bg-[#15152C] border border-[#2B2B54] rounded-2xl p-5 space-y-4 shadow-lg">
                  <h3 className="font-semibold text-base text-white">Apply Leave / On-Duty (OD)</h3>
                  <form onSubmit={handleLeaveSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <select
                      value={leaveForm.type}
                      onChange={(e) => setLeaveForm({ ...leaveForm, type: e.target.value })}
                      className="bg-[#0B0B1A] border border-[#2B2B54] rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#00D4FF]"
                    >
                      <option value="Leave">Leave</option>
                      <option value="OD">On-Duty (OD)</option>
                    </select>
                    <input
                      type="date"
                      value={leaveForm.date}
                      onChange={(e) => setLeaveForm({ ...leaveForm, date: e.target.value })}
                      className="bg-[#0B0B1A] border border-[#2B2B54] rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#00D4FF]"
                      required
                    />
                    <input
                      type="text"
                      placeholder="Reason (e.g. Fever, Hackathon)"
                      value={leaveForm.reason}
                      onChange={(e) => setLeaveForm({ ...leaveForm, reason: e.target.value })}
                      className="bg-[#0B0B1A] border border-[#2B2B54] rounded-lg px-3 py-2 text-xs text-white outline-none focus:border-[#00D4FF]"
                      required
                    />
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-[#7B61FF] to-[#00D4FF] text-white text-xs font-semibold rounded-lg py-2 hover:opacity-90 transition"
                    >
                      Submit Request
                    </button>
                  </form>

                  {/* Student Request History */}
                  <div className="space-y-2 pt-2">
                    {myLeaves.length === 0 ? (
                      <p className="text-xs text-[#8E8EAC]">No leave or OD requests submitted yet.</p>
                    ) : (
                      myLeaves.map((req) => (
                        <div
                          key={req.id}
                          className="flex items-center justify-between bg-[#111126] p-3 rounded-xl text-xs border border-[#2B2B54]/60"
                        >
                          <div>
                            <p className="font-semibold text-white">
                              {req.type} • {req.date}
                            </p>
                            <p className="text-[#8E8EAC]">{req.reason}</p>
                          </div>
                          <span
                            className={`px-2.5 py-1 rounded-full font-semibold ${
                              req.status === 'Approved'
                                ? 'bg-[#00E676]/20 text-[#00E676]'
                                : req.status === 'Rejected'
                                ? 'bg-[#FF4D7D]/20 text-[#FF4D7D]'
                                : 'bg-amber-500/20 text-amber-400'
                            }`}
                          >
                            {req.status}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'timetable' && (
            <section>
              <h2 className="text-xl font-bold mb-4 text-white">Weekly Timetable & Attendance Log</h2>
              <div className="bg-[#15152C] border border-[#2B2B54] p-6 rounded-2xl shadow-lg space-y-4">
                {student.attendanceHistory?.length > 0 ? (
                  student.attendanceHistory.map((log, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-3 rounded-lg bg-[#111126] hover:bg-[#1E1E3F] transition-all duration-200 hover:translate-x-1"
                    >
                      <span className="font-medium text-sm">{log.date}</span>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          log.status === 'Present'
                            ? 'bg-[#00E676]/20 text-[#00E676]'
                            : 'bg-[#FF4D7D]/20 text-[#FF4D7D]'
                        }`}
                      >
                        {log.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#8E8EAC]">No attendance logs recorded yet.</p>
                )}
              </div>
            </section>
          )}

          {activeTab === 'examination' && (
            <section>
              <h2 className="text-xl font-bold mb-4 text-white">Semester Marklist</h2>
              <div className="bg-[#15152C] border border-[#2B2B54] rounded-2xl shadow-lg overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-[#111126] text-[#8E8EAC]">
                    <tr>
                      <th className="p-4">Subject</th>
                      <th className="p-4">Marks</th>
                      <th className="p-4">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: 'Subject 1 (Core)', score: student.marks?.subject1 ?? 0 },
                      { name: 'Subject 2 (Systems)', score: student.marks?.subject2 ?? 0 },
                      { name: 'Subject 3 (Analytics)', score: student.marks?.subject3 ?? 0 },
                    ].map((sub, idx) => (
                      <tr key={idx} className="border-t border-[#2B2B54]/60 hover:bg-[#1E1E3F] transition">
                        <td className="p-4 font-medium">{sub.name}</td>
                        <td className="p-4 text-[#00D4FF]">{sub.score} / 100</td>
                        <td className="p-4">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                              sub.score >= 50
                                ? 'bg-[#00E676]/20 text-[#00E676]'
                                : 'bg-[#FF4D7D]/20 text-[#FF4D7D]'
                            }`}
                          >
                            {sub.score >= 50 ? 'Pass' : 'Fail'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>

        {/* RIGHT SIDEBAR: Live Announcements & Teachers on Leave */}
        <aside className="lg:col-span-3 space-y-6">
          <section>
            <h2 className="text-xl font-bold mb-4 text-white">Announcements</h2>
            <div className={`p-5 space-y-4 ${cardClass}`}>
              {announcements && announcements.length > 0 ? (
                announcements.map((item, idx) => (
                  <div key={item.id || idx} className="text-xs space-y-1 transition-transform duration-200 hover:translate-x-1">
                    <p className="text-[#8E8EAC]">
                      <span className="font-semibold text-[#00D4FF]">{item.title}</span> {item.text}
                    </p>
                    <p className="text-[11px] opacity-60">
                      {item.time} • {item.author}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-xs text-[#8E8EAC]">No announcements posted yet.</p>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-xl font-bold mb-4 text-white">Teachers on leave</h2>
            <div className="space-y-3">
              {teachersOnLeave.map((t, idx) => (
                <div key={idx} className={`p-4 flex items-center gap-3 ${cardClass}`}>
                  <div className="w-10 h-10 rounded-full bg-[#7B61FF]/20 text-[#A793FF] flex items-center justify-center font-bold text-sm">
                    {t.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-[#8E8EAC]">{t.status}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {/* Change Password Modal */}
      {showPwdModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#15152C] rounded-xl w-full max-w-md border border-[#2B2B54] overflow-hidden shadow-2xl">
            <div className="bg-[#111126] border-b border-[#2B2B54] px-6 py-4 flex justify-between items-center">
              <h3 className="font-bold text-[#00D4FF]">Change Password</h3>
              <button onClick={() => setShowPwdModal(false)} className="text-[#8E8EAC] hover:text-white">
                ✕
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              {pwdMsg.text && (
                <p
                  className={`text-xs p-2.5 rounded border ${
                    pwdMsg.isError
                      ? 'bg-[#FF4D7D]/10 text-[#FF4D7D] border-[#FF4D7D]/30'
                      : 'bg-[#00E676]/10 text-[#00E676] border-[#00E676]/30'
                  }`}
                >
                  {pwdMsg.text}
                </p>
              )}
              <input
                type="password"
                placeholder="Current Password"
                value={pwdForm.old_password}
                onChange={(e) => setPwdForm({ ...pwdForm, old_password: e.target.value })}
                className="w-full bg-[#0B0B1A] border border-[#2B2B54] text-white rounded-lg p-2.5 text-sm outline-none focus:border-[#00D4FF]"
                required
              />
              <input
                type="password"
                placeholder="New Password"
                value={pwdForm.new_password}
                onChange={(e) => setPwdForm({ ...pwdForm, new_password: e.target.value })}
                className="w-full bg-[#0B0B1A] border border-[#2B2B54] text-white rounded-lg p-2.5 text-sm outline-none focus:border-[#00D4FF]"
                required
              />
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-[#FF4D7D] to-[#7B61FF] text-white font-semibold py-2.5 rounded-lg text-sm hover:opacity-90 transition"
              >
                Update Password
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}