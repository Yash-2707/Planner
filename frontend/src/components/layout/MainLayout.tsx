import { Outlet, Navigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useAuthStore } from '@/store/authStore';

const MainLayout = () => {
  const { accessToken } = useAuthStore();

  if (!accessToken) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900 overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-4 md:p-6 lg:p-8 w-full h-full overflow-y-auto custom-scrollbar">
        <div className="max-w-[1600px] mx-auto min-h-full">
          {/* Page Container with enhanced glassmorphism */}
          <div className="premium-blur rounded-executive-lg p-8 md:p-12 lg:p-14 min-h-full shadow-[0_20px_50px_rgba(31,38,135,0.05)] transition-all duration-500">
             <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
};

export default MainLayout;
