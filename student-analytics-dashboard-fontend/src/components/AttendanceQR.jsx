import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, Clock, XCircle } from 'lucide-react';

export default function AttendanceQR({ department, teacherId }) {
  const [durationMins, setDurationMins] = useState(5);
  const [session, setSession] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);

  const generateSessionQR = () => {
    const expiresAt = Date.now() + durationMins * 60 * 1000;
    const token = `${department}-${teacherId}-${Date.now()}`;
    const payload = JSON.stringify({
      type: 'ATTENDANCE_QR',
      department,
      teacherId,
      token,
      expiresAt,
    });
    setSession({ payload, expiresAt, token });
    setTimeLeft(durationMins * 60);
  };

  useEffect(() => {
    if (!session) return;
    const timer = setInterval(() => {
      const remaining = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [session]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="bg-[#22242e]/90 border border-slate-700/60 rounded-2xl p-6 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-semibold text-base flex items-center gap-2">
          <QrCode className="w-5 h-5 text-indigo-400" /> QR Attendance Session ({department})
        </h3>
        <div className="flex items-center gap-2">
          <select
            value={durationMins}
            onChange={(e) => setDurationMins(Number(e.target.value))}
            className="bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white"
          >
            <option value={1}>1 Min</option>
            <option value={2}>2 Mins</option>
            <option value={5}>5 Mins</option>
            <option value={10}>10 Mins</option>
          </select>
          <button
            type="button"
            onClick={generateSessionQR}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition"
          >
            Generate QR
          </button>
        </div>
      </div>

      {session && (
        <div className="flex flex-col items-center justify-center p-5 bg-slate-900/70 rounded-xl border border-slate-700/50">
          {timeLeft > 0 ? (
            <>
              <div className="bg-white p-3 rounded-xl shadow-md">
                <QRCodeCanvas value={session.payload} size={200} />
              </div>
              <p className="mt-3 text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                <Clock className="w-4 h-4" /> Expires in: {formatTime(timeLeft)}
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                Students can scan this QR from their Student Portal
              </p>
            </>
          ) : (
            <div className="text-center py-6 space-y-2">
              <XCircle className="w-10 h-10 text-rose-400 mx-auto" />
              <p className="text-sm font-semibold text-rose-400">QR Session Expired</p>
              <p className="text-xs text-slate-400">Generate a new QR code for attendance.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}