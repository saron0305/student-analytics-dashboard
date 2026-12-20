import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { CheckCircle2, AlertCircle, Camera, X } from 'lucide-react';

export default function StudentQRScanner({ student, onMarkPresent }) {
  const [scanning, setScanning] = useState(false);
  const [resultMsg, setResultMsg] = useState({ type: '', text: '' });
  const scannerRef = useRef(null);

  useEffect(() => {
    if (!scanning) return;

    const html5QrCode = new Html5Qrcode('direct-qr-reader');
    scannerRef.current = html5QrCode;

    html5QrCode
      .start(
        { facingMode: 'environment' }, // Mobile-la back camera direct-ah open aagum
        { fps: 10, qrbox: { width: 230, height: 230 } },
        async (decodedText) => {
          try {
            const data = JSON.parse(decodedText);

            if (data.type !== 'ATTENDANCE_QR') {
              setResultMsg({ type: 'error', text: 'Invalid QR code.' });
              return;
            }
            if (Date.now() > data.expiresAt) {
              setResultMsg({ type: 'error', text: 'QR session has expired!' });
              stopScanner();
              return;
            }
            if (data.department !== student.department) {
              setResultMsg({
                type: 'error',
                text: `This QR is for ${data.department} department only.`,
              });
              return;
            }

            await onMarkPresent(student);
            setResultMsg({ type: 'success', text: 'Attendance marked as Present!' });
            stopScanner();
          } catch {
            setResultMsg({ type: 'error', text: 'Could not read attendance QR.' });
          }
        },
        () => {}
      )
      .catch(() => {
        setResultMsg({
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
  }, [scanning]);

  const stopScanner = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop().catch(() => {});
    }
    setScanning(false);
  };

  return (
    <div className="bg-[#15152C] border border-[#2B2B54] rounded-2xl p-5 text-white space-y-4 shadow-lg">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-base flex items-center gap-2">
          <Camera className="w-5 h-5 text-[#00D4FF]" /> Scan Attendance QR
        </h3>
        <button
          type="button"
          onClick={() => {
            setResultMsg({ type: '', text: '' });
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

      {resultMsg.text && (
        <div
          className={`flex items-center gap-2 p-3 rounded-xl text-xs font-medium border ${
            resultMsg.type === 'success'
              ? 'bg-[#00E676]/15 text-[#00E676] border-[#00E676]/30'
              : 'bg-[#FF4D7D]/15 text-[#FF4D7D] border-[#FF4D7D]/30'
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

      {scanning && (
        <div className="rounded-xl overflow-hidden bg-black border border-[#2B2B54]">
          <div id="direct-qr-reader" className="w-full" />
        </div>
      )}
    </div>
  );
}