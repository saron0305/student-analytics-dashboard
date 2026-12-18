import { useApp } from '../context/AppContext';
import { LogOut, GraduationCap } from 'lucide-react';

export default function Navbar() {
  const { currentUser, setCurrentUser } = useApp();

  const handleLogout = () => {
    localStorage.removeItem('eduTrackUser');
    setCurrentUser(null);
  };

  return (
    <nav className="bg-[#111126] border-b border-[#2B2B54] px-6 py-4 flex justify-between items-center shadow-lg">
      <div className="flex items-center gap-2 text-white font-bold text-xl">
        <GraduationCap className="w-7 h-7 text-[#FF4D7D]" />
        <span>EduTrack Cloud</span>
      </div>

      {currentUser && (
        <div className="flex items-center gap-4">
          <span className="px-3 py-1 bg-[#7B61FF]/20 border border-[#7B61FF]/40 text-[#A793FF] rounded-full text-sm font-medium capitalize">
            {currentUser.role} Portal • {currentUser.data.name}
          </span>
          <button
            onClick={handleLogout}
            className="flex items-center gap-1 text-sm text-[#FF4D7D] hover:bg-[#FF4D7D]/10 px-3 py-1.5 rounded-lg transition"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </nav>
  );
}