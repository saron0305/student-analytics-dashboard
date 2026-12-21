import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, Clock, XCircle, CalendarClock } from 'lucide-react';

export default function AttendanceQR({ department, teacherId }) {
  const storageKey = `activeQR_${department}_${teacherId}`;

  const [subject, setSubject] = useState(`${department} Core Lecture`);
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('10:30');

  const [session, setSession] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      if (parsed && parsed.expiresAt > Date.now()) {
        return parsed;
      }
      localStorage.removeItem(storageKey);
      return null;
    } catch {
      return null;
    }
  });

  const [statusMsg, setStatusMsg] = useState('');
  const [timeLeft, setTimeLeft] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (!saved) return 0;
      const parsed = JSON.parse(saved);
      return parsed ? Math.max(0, Math.floor((parsed.expiresAt - Date.now()) / 1000)) : 0;
    } catch {
      return 0;
    }
  });

  // Convert HH:MM to today's timestamp
  const getTodayTimestamp = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    return d.getTime();
  };

  const generateClassQR = () => {
    const startsAt = getTodayTimestamp(startTime);
    const expiresAt = getTodayTimestamp(endTime);

    if (expiresAt <= startsAt) {
      setStatusMsg('End time must be after Start time.');
      return;
    }

    setStatusMsg('');
    const token = `${department}-${teacherId}-${subject.replace(/\s+/g, '')}-${Date.now()}`;
    const payload = JSON.stringify({
      type: 'ATTENDANCE_QR',
      department,
      teacherId,
      subject,
      startTime,
      endTime,
      startsAt,
      expiresAt,
      token,
    });

    const newSession = { payload, startsAt, expiresAt, subject, startTime, endTime };
    setSession(newSession);
    localStorage.setItem(storageKey, JSON.stringify(newSession));
    setTimeLeft(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
  };

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        clearInterval(timer);
        localStorage.removeItem(storageKey);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [session, storageKey]);

  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${m}m ${s < 10 ? '0' : ''}${s}s`;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const now = Date.now();
  const isBeforeStart = session && now < session.startsAt;
  const isExpired = session && now > session.expiresAt;

  return (
    <div className="bg-[#22242e]/90 border border-slate-700/60 rounded-2xl p-6 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-base flex items-center gap-2">
          <QrCode className="w-5 h-5 text-indigo-400" /> Class Schedule QR Generator ({department})
        </h3>
      </div>

      {/* Class Time Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
        <div className="sm:col-span-1">
          <label className="block text-[11px] text-slate-400 mb-1">Subject / Class</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Start Time</label>
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
          />
        </div>
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">End Time</label>
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="button"
          onClick={generateClassQR}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition w-full"
        >
          Generate Class QR
        </button>
      </div>

      {statusMsg && <p className="text-xs text-rose-400 font-medium">{statusMsg}</p>}

      {session && (
        <div className="flex flex-col items-center justify-center p-5 bg-slate-900/70 rounded-xl border border-slate-700/50">
          {!isExpired ? (
            <>
              <div className="bg-white p-3 rounded-xl shadow-md">
                <QRCodeCanvas value={session.payload} size={200} />
              </div>
              <p className="mt-3 text-sm font-semibold text-white">
                {session.subject} ({session.startTime} – {session.endTime})
              </p>
              {isBeforeStart ? (
                <p className="mt-1 text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4" /> Scheduled — Scans valid from {session.startTime}
                </p>
              ) : (
                <p className="mt-1 text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" /> Live Now • Closes in: {formatTime(timeLeft)}
                </p>
              )}
              <p className="text-[11px] text-slate-400 mt-1">
                Students can scan this QR from their Student Portal during class hours
              </p>
            </>
          ) : (
            <div className="text-center py-6 space-y-2">
              <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
              <p className="text-sm font-semibold text-rose-400">
                Class Session Ended ({session.startTime} – {session.endTime})
              </p>
              <p className="text-xs text-slate-400">Generate a new QR for the next class period.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}