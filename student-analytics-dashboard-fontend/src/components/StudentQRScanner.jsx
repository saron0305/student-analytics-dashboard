import { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { CheckCircle2, AlertCircle, Camera } from 'lucide-react';

export default function StudentQRScanner({ student, onMarkPresent }) {
  const [scanning, setScanning] = useState(false);
  const [resultMsg, setResultMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    if (!scanning) return;

    const scanner = new Html5QrcodeScanner(
      'qr-reader',
      { fps: 10, qrbox: { width: 220, height: 220 } },
      false
    );

    scanner.render(
      async (decodedText) => {
        try {
          const data = JSON.parse(decodedText);

          if (data.type !== 'ATTENDANCE_QR') {
            setResultMsg({ type: 'error', text: 'Invalid QR code.' });
            return;
          }
          if (Date.now() > data.expiresAt) {
            setResultMsg({ type: 'error', text: 'QR session has expired!' });
            scanner.clear();
            setScanning(false);
            return;
          }
          if (data.department !== student.department) {
            setResultMsg({
              type: 'error',
              text: `This QR is for ${data.department} department only.`,
            });
            return;
          }

          // Mark Present via parent callback / backend API
          await onMarkPresent(student);
          setResultMsg({ type: 'success', text: 'Attendance marked as Present!' });
          scanner.clear();
          setScanning(false);
        } catch {
          setResultMsg({ type: 'error', text: 'Could not read attendance QR.' });
        }
      },
      () => {}
    );

    return () => {
      scanner.clear().catch(() => {});
    };
  }, [scanning, student, onMarkPresent]);

  return (
    <div className="bg-[#22242e]/90 border border-slate-700/60 rounded-2xl p-5 text-slate-100 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base flex items-center gap-2">
          <Camera className="w-5 h-5 text-indigo-400" /> Scan Attendance QR
        </h3>
        <button
          type="button"
          onClick={() => {
            setResultMsg({ type: '', text: '' });
            setScanning(!scanning);
          }}
          className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition"
        >
          {scanning ? 'Stop Camera' : 'Open Scanner'}
        </button>
      </div>

      {resultMsg.text && (
        <div
          className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium border ${
            resultMsg.type === 'success'
              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
              : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
          }`}
        >
          {resultMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{resultMsg.text}</span>
        </div>
      )}

      {scanning && <div id="qr-reader" className="rounded-xl overflow-hidden bg-slate-900 p-2" />}
    </div>
  );
}