import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { GraduationCap, Users, ShieldCheck, BookOpen, Lock, User, X } from 'lucide-react';

export default function Login() {
  const { setCurrentUser } = useApp();

  const [selectedRole, setSelectedRole] = useState(null);
  const [userId, setUserId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const openLoginModal = (role) => {
    setSelectedRole(role);
    setUserId('');
    setPassword('');
    setError('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('https://student-analytics-dashboard-1-s178.onrender.com/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: selectedRole, user_id: userId, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.detail || 'Invalid ID or Password');
      } else {
        setCurrentUser(data);
        localStorage.setItem('eduTrackUser', JSON.stringify(data));
      }
    } catch (err) {
      setError('Server connection error. Make sure FastAPI backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0B1A] text-white font-sans relative overflow-hidden">
      {/* 1. Top Header Banner */}
      <header className="bg-[#111126] border-b border-[#2B2B54] shadow-lg relative z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-[#FF4D7D] to-[#7B61FF] p-2 rounded-full text-white shadow-[0_0_15px_rgba(255,77,125,0.4)]">
              <GraduationCap className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-wide text-white">
                EDUTRACK EDUCATION PORTAL
              </h1>
              <p className="text-xs text-[#8E8EAC] tracking-wider uppercase">
                Cloud-Based Student Performance Analytics System
              </p>
            </div>
          </div>
          <div className="hidden md:block text-right text-xs text-[#8E8EAC]">
            <p className="font-semibold text-[#00D4FF]">ACADEMIC MANAGEMENT</p>
            <p>Unified Analytics Platform</p>
          </div>
        </div>

        {/* Navigation Sub-bar */}
        <nav className="bg-[#15152C] border-t border-[#2B2B54]">
          <div className="max-w-7xl mx-auto px-6 py-2.5 flex flex-wrap gap-6 text-sm font-medium text-[#8E8EAC]">
            <a href="#home" className="hover:text-[#00D4FF] transition">Home</a>
            <a href="#stats" className="hover:text-[#00D4FF] transition">Statistics & Reports</a>
            <a href="#links" className="hover:text-[#00D4FF] transition">Quick Links</a>
            <a href="#downloads" className="hover:text-[#00D4FF] transition">Downloads</a>
            <a href="#help" className="hover:text-[#00D4FF] transition">Help</a>
            <a href="#contact" className="hover:text-[#00D4FF] transition">Contact Us</a>
          </div>
        </nav>
      </header>

      {/* 2. Hero Section */}
      <section className="relative bg-gradient-to-b from-[#15152C] to-[#0B0B1A] border-b border-[#2B2B54]/60 pb-28 pt-14 px-6 z-10">
        <div className="relative max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-block px-3 py-1 rounded-full bg-[#FF4D7D]/10 border border-[#FF4D7D]/30 text-[#FF4D7D] text-xs font-semibold tracking-widest uppercase">
            Performance Briefing Portal
          </div>
          <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-white">
            Student Performance Analytics Portal
          </h2>
          <p className="text-sm md:text-base text-[#8E8EAC] leading-relaxed max-w-2xl mx-auto">
            An integrated cloud platform enabling administrators, faculty, and students to access
            academic performance tracking, attendance records, department allocations, and real-time
            marklists at one common portal.
          </p>
        </div>
      </section>

      {/* 3. Main Area: Overlapping 3 Login Cards + VELS Text Watermark Background */}
      <div className="relative flex-grow flex flex-col justify-between pb-10">
        {/* Background Watermark Text Layer (VELS Banner Text) */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none opacity-55 px-4 pt-16 overflow-hidden">
          <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10 max-w-6xl w-full text-center">
            {/* NAAC A++ Badge */}
            <div className="hidden md:flex flex-col items-center justify-center w-24 h-24 rounded-full border-2 border-[#FFB300] text-[#FFB300] shrink-0">
              <span className="text-[9px] uppercase tracking-wider font-semibold">Accredited</span>
              <span className="text-2xl font-extrabold leading-none">A++</span>
              <span className="text-xs font-bold tracking-widest mt-0.5">NAAC</span>
            </div>

            {/* Center VELS Text */}
            <div className="space-y-1.5">
              <h2 className="text-6xl md:text-8xl font-serif font-extrabold tracking-[0.18em] text-white/90 leading-none">
                VELS
              </h2>
              <p className="text-xs md:text-sm lg:text-base font-bold tracking-[0.14em] text-[#00D4FF] uppercase">
                Institute of Science, Technology &amp; Advanced Studies (VISTAS)
              </p>
              <p className="text-[11px] md:text-xs font-medium text-[#8E8EAC]">
                (Deemed to be University Estd. u/s 3 of the UGC Act, 1956)
              </p>
              <p className="text-[10px] md:text-xs tracking-[0.15em] text-white/70 uppercase pt-1">
                Pallavaram, Thalambur, Periyapalayam, Thiruvanmiyur, Adyar - Chennai
              </p>
            </div>

            {/* Category 1 Badge */}
            <div className="hidden md:flex flex-col items-center justify-center w-24 h-24 rounded-xl border-2 border-[#FFB300] text-[#FFB300] shrink-0">
              <span className="text-[9px] uppercase tracking-wider font-bold">Category</span>
              <span className="text-3xl font-extrabold leading-none my-0.5">1</span>
              <span className="text-[8px] uppercase tracking-wider font-semibold">By UGC</span>
            </div>
          </div>
        </div>

        {/* 3 Login Cards */}
        <main className="max-w-5xl w-full mx-auto px-6 -mt-20 relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Teacher Login */}
            <button
              onClick={() => openLoginModal('teacher')}
              className="bg-[#15152C]/90 backdrop-blur-sm border border-[#2B2B54] rounded-xl shadow-lg hover:shadow-[0_0_25px_rgba(0,212,255,0.2)] hover:border-[#00D4FF] hover:-translate-y-1.5 transition-all duration-300 p-8 flex flex-col items-center text-center group cursor-pointer"
            >
              <h3 className="text-xl font-bold text-white group-hover:text-[#00D4FF] transition">
                Teachers Login
              </h3>
              <p className="text-xs italic text-[#8E8EAC] mt-2 mb-6">
                Faculty &amp; Department Staff
              </p>
              <div className="w-24 h-24 rounded-full bg-[#00D4FF]/10 border-2 border-[#00D4FF]/40 flex items-center justify-center text-[#00D4FF] group-hover:bg-[#00D4FF] group-hover:text-[#0B0B1A] transition-all duration-300 group-hover:scale-110">
                <Users className="w-11 h-11" />
              </div>
            </button>

            {/* Card 2: Student Login */}
            <button
              onClick={() => openLoginModal('student')}
              className="bg-[#15152C]/90 backdrop-blur-sm border border-[#2B2B54] rounded-xl shadow-lg hover:shadow-[0_0_25px_rgba(0,230,118,0.2)] hover:border-[#00E676] hover:-translate-y-1.5 transition-all duration-300 p-8 flex flex-col items-center text-center group cursor-pointer"
            >
              <h3 className="text-xl font-bold text-white group-hover:text-[#00E676] transition">
                Students Login
              </h3>
              <p className="text-xs italic text-[#8E8EAC] mt-2 mb-6">
                Marklists &amp; Attendance View
              </p>
              <div className="w-24 h-24 rounded-full bg-[#00E676]/10 border-2 border-[#00E676]/40 flex items-center justify-center text-[#00E676] group-hover:bg-[#00E676] group-hover:text-[#0B0B1A] transition-all duration-300 group-hover:scale-110">
                <BookOpen className="w-11 h-11" />
              </div>
            </button>

            {/* Card 3: Admin Login */}
            <button
              onClick={() => openLoginModal('admin')}
              className="bg-[#15152C]/90 backdrop-blur-sm border border-[#2B2B54] rounded-xl shadow-lg hover:shadow-[0_0_25px_rgba(255,77,125,0.25)] hover:border-[#FF4D7D] hover:-translate-y-1.5 transition-all duration-300 p-8 flex flex-col items-center text-center group cursor-pointer"
            >
              <h3 className="text-xl font-bold text-white group-hover:text-[#FF4D7D] transition">
                Admin Login
              </h3>
              <p className="text-xs italic text-[#8E8EAC] mt-2 mb-6">
                HOD &amp; System Management
              </p>
              <div className="w-24 h-24 rounded-full bg-[#FF4D7D]/10 border-2 border-[#FF4D7D]/40 flex items-center justify-center text-[#FF4D7D] group-hover:bg-[#FF4D7D] group-hover:text-white transition-all duration-300 group-hover:scale-110">
                <ShieldCheck className="w-11 h-11" />
              </div>
            </button>
          </div>
        </main>
      </div>

      {/* 4. Footer */}
      <footer className="bg-[#111126] border-t border-[#2B2B54] text-[#8E8EAC] text-center py-4 text-xs mt-auto tracking-wide relative z-20">
        © {new Date().getFullYear()} VELS Institute of Science, Technology &amp; Advanced Studies (VISTAS) • EduTrack Portal.
      </footer>

      {/* 5. Login Modal */}
      {selectedRole && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-[#15152C] rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-[#2B2B54]">
            <div className="bg-[#111126] border-b border-[#2B2B54] text-white px-6 py-4 flex justify-between items-center">
              <h3 className="text-lg font-bold capitalize text-[#00D4FF]">
                {selectedRole} Portal Login
              </h3>
              <button
                onClick={() => setSelectedRole(null)}
                className="text-[#8E8EAC] hover:text-white transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleLogin} className="p-6 space-y-4">
              {selectedRole === 'admin' && (
                <p className="text-xs bg-[#FF4D7D]/10 text-[#FF4D7D] p-2.5 rounded border border-[#FF4D7D]/30">
                  Demo Admin: <strong>ADMIN01</strong> / <strong>admin123</strong>
                </p>
              )}

              {error && (
                <div className="bg-rose-500/10 text-rose-400 text-sm p-3 rounded-lg border border-rose-500/30">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-[#8E8EAC] mb-1">
                  {selectedRole === 'admin' ? 'Admin ID' : selectedRole === 'teacher' ? 'Teacher ID' : 'Student Roll ID'}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8E8EAC] absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder={
                      selectedRole === 'admin' ? 'ADMIN01' : selectedRole === 'teacher' ? 'e.g., T101' : 'e.g., S201'
                    }
                    value={userId}
                    onChange={(e) => setUserId(e.target.value)}
                    className="w-full bg-[#0B0B1A] border border-[#2B2B54] text-white rounded-lg pl-9 p-2.5 text-sm outline-none focus:border-[#00D4FF]"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#8E8EAC] mb-1">Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8E8EAC] absolute left-3 top-3" />
                  <input
                    type="password"
                    placeholder="Enter password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#0B0B1A] border border-[#2B2B54] text-white rounded-lg pl-9 p-2.5 text-sm outline-none focus:border-[#00D4FF]"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-[#FF4D7D] to-[#7B61FF] hover:opacity-90 text-white font-semibold py-2.5 rounded-lg transition disabled:opacity-50"
              >
                {loading ? 'Verifying...' : 'Sign In'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}