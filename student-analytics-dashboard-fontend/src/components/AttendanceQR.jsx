import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, XCircle, Wifi, RefreshCw, CalendarClock } from 'lucide-react';

export default function AttendanceQR({ department, teacherId }) {
  const storageKey = `activeQR_${department}_${teacherId}`;

  const savedNetworks = [
    { label: 'Auto-Detect My Current Wi-Fi', value: 'AUTO' },
    { label: 'Any Network (No IP Lock)', value: 'ANY' },
    { label: 'Custom IP Address', value: 'CUSTOM' },
    // Unga college router IP therinja inga add pannikalam:
    // { label: 'IT Block Wi-Fi', value: '103.xx.xx.xx' },
  ];

  const [subject, setSubject] = useState(`${department} Core Lecture`);
  const [startTime, setStartTime] = useState('09:30');
  const [endTime, setEndTime] = useState('10:30');
  const [selectedNetwork, setSelectedNetwork] = useState('AUTO');
  const [customIP, setCustomIP] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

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

  const [qrPayload, setQrPayload] = useState('');
  const [rotateTimer, setRotateTimer] = useState(15);

  const getTodayTimestamp = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const d = new Date();
    d.setHours(hours, minutes, 0, 0);
    return d.getTime();
  };

  const fetchPublicIP = async () => {
    try {
      const res = await fetch('https://api.ipify.org?format=json');
      const data = await res.json();
      return data.ip || '';
    } catch {
      return '';
    }
  };

  const generateClassQR = async () => {
    const startsAt = getTodayTimestamp(startTime);
    const expiresAt = getTodayTimestamp(endTime);

    if (expiresAt <= startsAt) {
      setStatusMsg('End time must be after Start time.');
      return;
    }

    let ip = '';
    if (selectedNetwork === 'ANY') {
      ip = '';
    } else if (selectedNetwork === 'AUTO') {
      setStatusMsg('Detecting classroom network IP...');
      ip = await fetchPublicIP();
      if (!ip) {
        setStatusMsg('Could not detect network IP. Check your internet connection.');
        return;
      }
    } else if (selectedNetwork === 'CUSTOM') {
      ip = customIP.trim();
      if (!ip) {
        setStatusMsg('Please enter the allowed Wi-Fi IP address.');
        return;
      }
    } else {
      ip = selectedNetwork;
    }

    setStatusMsg('');
    const newSession = {
      department,
      teacherId,
      subject,
      startTime,
      endTime,
      startsAt,
      expiresAt,
      networkIP: ip,
    };

    setSession(newSession);
    localStorage.setItem(storageKey, JSON.stringify(newSession));
    setRotateTimer(15);
  };

  useEffect(() => {
    if (!session) return;

    const buildPayload = () => {
      const qrExpiresAt = Date.now() + 18000; // 18-sec buffer for scanning
      const payload = JSON.stringify({
        type: 'ATTENDANCE_QR',
        department: session.department,
        teacherId: session.teacherId,
        subject: session.subject,
        startTime: session.startTime,
        endTime: session.endTime,
        startsAt: session.startsAt,
        expiresAt: session.expiresAt,
        networkIP: session.networkIP,
        qrExpiresAt,
        token: `${session.department}-${Date.now()}`,
      });
      setQrPayload(payload);
    };

    buildPayload();

    const interval = setInterval(() => {
      if (Date.now() > session.expiresAt) {
        localStorage.removeItem(storageKey);
        setSession(null);
        setQrPayload('');
        clearInterval(interval);
        return;
      }
      setRotateTimer((prev) => {
        if (prev <= 1) {
          buildPayload();
          return 15;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [session, storageKey]);

  const now = Date.now();
  const isBeforeStart = session && now < session.startsAt;
  const isExpired = session && now > session.expiresAt;

  return (
    <div className="bg-[#22242e]/90 border border-slate-700/60 rounded-2xl p-6 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-base flex items-center gap-2">
          <QrCode className="w-5 h-5 text-indigo-400" /> Network-Locked Rotating QR ({department})
        </h3>
        {session && (
          <span className="inline-flex items-center gap-1.5 text-[11px] bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-1 rounded-full">
            <Wifi className="w-3.5 h-3.5" />{' '}
            {session.networkIP ? `Locked IP: ${session.networkIP}` : 'Any Network'}
          </span>
        )}
      </div>

      {/* Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
        <div>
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
        <div>
          <label className="block text-[11px] text-slate-400 mb-1">Allowed Network</label>
          <select
            value={selectedNetwork}
            onChange={(e) => setSelectedNetwork(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
          >
            {savedNetworks.map((net) => (
              <option key={net.value} value={net.value}>
                {net.label}
              </option>
            ))}
          </select>
        </div>

        {selectedNetwork === 'CUSTOM' && (
          <div className="sm:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">Enter Router Public IP</label>
            <input
              type="text"
              placeholder="e.g., 103.21.124.10"
              value={customIP}
              onChange={(e) => setCustomIP(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-xs text-white outline-none focus:border-indigo-500"
            />
          </div>
        )}

        <div className={selectedNetwork === 'CUSTOM' ? 'sm:col-span-2' : 'sm:col-span-2 lg:col-span-4'}>
          <button
            type="button"
            onClick={generateClassQR}
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition w-full"
          >
            Generate Class QR
          </button>
        </div>
      </div>

      {statusMsg && <p className="text-xs text-amber-400 font-medium">{statusMsg}</p>}

      {session && qrPayload && (
        <div className="flex flex-col items-center justify-center p-5 bg-slate-900/70 rounded-xl border border-slate-700/50">
          {!isExpired ? (
            <>
              <div className="bg-white p-3 rounded-xl shadow-md">
                <QRCodeCanvas value={qrPayload} size={200} />
              </div>
              <p className="mt-3 text-sm font-semibold text-white">
                {session.subject} ({session.startTime} – {session.endTime})
              </p>

              {isBeforeStart ? (
                <p className="mt-1 text-xs font-semibold text-amber-400 flex items-center gap-1.5">
                  <CalendarClock className="w-4 h-4" /> Scheduled — Scans valid from {session.startTime}
                </p>
              ) : (
                <p className="mt-1 text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Auto-refreshing QR in {rotateTimer}s
                </p>
              )}

              <p className="text-[11px] text-slate-400 mt-1 text-center">
                {session.networkIP
                  ? `Valid only on Wi-Fi IP (${session.networkIP}) • Photo sharing blocked`
                  : 'Open on any network • Auto-refreshes every 15s to block photo sharing'}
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