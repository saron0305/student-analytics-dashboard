import { useState, useEffect } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { QrCode, XCircle, Wifi, Share2, CalendarClock, Clock } from 'lucide-react';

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
  const [shareMsg, setShareMsg] = useState('');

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
    setShareMsg('');

    const payload = JSON.stringify({
      type: 'ATTENDANCE_QR',
      department,
      teacherId,
      subject,
      startTime,
      endTime,
      startsAt,
      expiresAt,
      networkIP: ip,
      token: `${department}-${Date.now()}`,
    });

    const newSession = {
      department,
      teacherId,
      subject,
      startTime,
      endTime,
      startsAt,
      expiresAt,
      networkIP: ip,
      payload,
    };

    setSession(newSession);
    localStorage.setItem(storageKey, JSON.stringify(newSession));
    setTimeLeft(Math.max(0, Math.floor((expiresAt - Date.now()) / 1000)));
  };

  useEffect(() => {
    if (!session) return;

    const interval = setInterval(() => {
      const remaining = Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000));
      setTimeLeft(remaining);
      if (remaining === 0) {
        localStorage.removeItem(storageKey);
        setSession(null);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [session, storageKey]);

  const formatTime = (sec) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    if (h > 0) return `${h}h ${m}m ${s < 10 ? '0' : ''}${s}s`;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleShareQR = async () => {
    if (!session) return;
    const shareText = `Attendance Session: ${session.subject} (${session.startTime} - ${session.endTime})\n${
      session.networkIP
        ? `Valid only on classroom Wi-Fi network (${session.networkIP}).`
        : 'Open on any network during class hours.'
    }`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: `${session.subject} Attendance`,
          text: shareText,
          url: window.location.origin,
        });
      } catch {
        // User cancelled share
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareText);
        setShareMsg('Session details copied!');
        setTimeout(() => setShareMsg(''), 3000);
      } catch {
        setShareMsg('Could not copy automatically.');
      }
    }
  };

  const now = Date.now();
  const isBeforeStart = session && now < session.startsAt;
  const isExpired = session && now > session.expiresAt;

  return (
    <div className="bg-[#22242e]/90 border border-slate-700/60 rounded-2xl p-6 text-slate-100 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold text-base flex items-center gap-2">
          <QrCode className="w-5 h-5 text-indigo-400" /> Network-Locked Class QR ({department})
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

      {session && session.payload && (
        <div className="flex flex-col items-center justify-center p-5 bg-slate-900/70 rounded-xl border border-slate-700/50">
          {!isExpired ? (
            <>
              <div className="bg-white p-3 rounded-xl shadow-md">
                <QRCodeCanvas value={session.payload} size={240} level="L" />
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
                  <Clock className="w-4 h-4" /> Live Now • Closes in: {formatTime(timeLeft)}
                </p>
              )}

              <p className="text-[11px] text-slate-400 mt-1 text-center">
                {session.networkIP
                  ? `Shareable • Valid only on Wi-Fi IP (${session.networkIP})`
                  : 'Shareable • Open on any network during class hours'}
              </p>

              <button
                type="button"
                onClick={handleShareQR}
                className="mt-3 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold px-4 py-2 rounded-lg transition"
              >
                <Share2 className="w-3.5 h-3.5" /> Share QR Session
              </button>
              {shareMsg && <p className="mt-1.5 text-[11px] text-emerald-300">{shareMsg}</p>}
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