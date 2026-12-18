import { AppProvider, useApp } from './context/AppContext';
import Navbar from './components/Navbar';
import MouseGlow from './components/MouseGlow';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import StudentDashboard from './pages/StudentDashboard';

function MainContent() {
  const { currentUser } = useApp();

  return (
    <div className="relative min-h-screen bg-[#0B0B1A] text-white">
      {/* Global Multi-colour Mouse Follow Background */}
      <MouseGlow />

      {/* All Portals render above the glow */}
      <div className="relative z-10">
        {!currentUser && <Login />}

        {currentUser?.role === 'student' && <StudentDashboard />}

        {currentUser && currentUser.role !== 'student' && (
          <>
            <Navbar />
            {currentUser.role === 'admin' && <AdminDashboard />}
            {currentUser.role === 'teacher' && <TeacherDashboard />}
          </>
        )}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <MainContent />
    </AppProvider>
  );
}