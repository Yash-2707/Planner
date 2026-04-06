import React, { useMemo } from 'react';
import { 
  Calendar, 
  LogOut, 
  Target, 
  CheckSquare, 
  BarChart2,
  ChevronRight,
  ChevronLeft,
  Flame,
  Inbox,
  Coffee,
  Menu,
  Zap
} from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/authStore';
import { useUIStore } from '@/store/uiStore';
import { useTimerStore } from '@/store/useTimerStore';
import FocusTimer from '../tasks/FocusTimer';

const NavItem = ({ 
  icon: Icon, 
  label, 
  active, 
  to,
  isCollapsed
}: { 
  icon: any, 
  label: string, 
  active: boolean, 
  to: string,
  isCollapsed: boolean
}) => (
  <Link
    to={to}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group ${
      active 
        ? 'bg-blue-600/90 text-white shadow-xl shadow-blue-900/20' 
        : 'text-slate-500 hover:bg-white/5 hover:text-slate-200'
    } ${isCollapsed ? 'justify-center px-0 w-12 h-12 mx-auto' : ''}`}
    title={isCollapsed ? label : ''}
  >
    <Icon className={`w-5 h-5 shrink-0 transition-colors ${active ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`} />
    {!isCollapsed && (
      <span className={`text-sm font-bold tracking-tight ${active ? 'text-white' : 'text-slate-500 group-hover:text-slate-300'}`}>{label}</span>
    )}
    {active && !isCollapsed && <ChevronRight className="w-4 h-4 ml-auto opacity-50" />}
  </Link>
);

const Sidebar = () => {
  const location = useLocation();
  const { user, logout } = useAuthStore();
  const { isSidebarCollapsed, toggleSidebar } = useUIStore();
  const { isActive: isTimerActive } = useTimerStore();

  const navItems = [
    { path: '/daily', label: 'Daily View', icon: Calendar },
    { path: '/weekly', label: 'Weekly View', icon: Zap },
    { path: '/monthly', label: 'Monthly Goals', icon: Target },
    { path: '/tasks', label: 'Task Board', icon: CheckSquare },
    { path: '/analytics', label: 'Analytics', icon: BarChart2 },
    { path: '/rituals', label: 'Daily Rituals', icon: Coffee },
    { path: '/inbox', label: 'Inbox', icon: Inbox },
  ];

  const profile = user?.profile;

  return (
    <aside className={`${isSidebarCollapsed ? 'w-20' : 'w-72'} h-screen glass-sidebar flex flex-col p-4 sticky top-0 shrink-0 transition-all duration-500 overflow-hidden`}>
      {/* Header */}
      <div className={`flex items-center gap-3 mb-10 ${isSidebarCollapsed ? 'justify-center' : 'px-2'}`}>
        <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-2xl shadow-blue-900/40 border border-blue-500/50 shrink-0">
          <Target className="text-white w-6 h-6" />
        </div>
        {!isSidebarCollapsed && (
          <div className="flex flex-col min-w-0">
             <h1 className="text-lg font-black text-white tracking-tight leading-none truncate">ProPlanner</h1>
             <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest mt-1">v2 Waterfall</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto pr-1 -mr-1 custom-scrollbar space-y-8">
        <nav className="space-y-1.5">
          {!isSidebarCollapsed && (
            <p className="text-[10px] font-black text-slate-700 uppercase tracking-[0.2em] mb-4 px-4">Menu</p>
          )}
          {navItems.map((item) => (
            <NavItem
              key={item.path}
              icon={item.icon}
              label={item.label}
              active={location.pathname === item.path}
              to={item.path}
              isCollapsed={isSidebarCollapsed}
            />
          ))}
        </nav>

        {!isSidebarCollapsed && (
          <div className="space-y-6 px-1">
             {/* Streak Widget */}
             {profile && (
                <div className="bg-gradient-to-br from-orange-500/10 to-amber-500/5 rounded-executive p-4 border border-orange-500/10 shadow-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-orange-500 flex items-center justify-center shadow-lg shadow-orange-900/20">
                      <Flame className="w-5 h-5 text-white fill-current" />
                    </div>
                    <div>
                      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Mastery Streak</p>
                      <p className="text-lg font-black text-white">{profile.current_streak} Days</p>
                    </div>
                  </div>
                </div>
             )}

             {/* Focus Widget Mini */}
             {isTimerActive && (
               <div className="bg-blue-600/10 rounded-executive p-4 border border-blue-500/10 animate-pulse">
                  <FocusTimer />
               </div>
             )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-white/10 mt-6 space-y-4">
        <button 
           onClick={toggleSidebar}
           className={`w-full flex items-center gap-3 p-3 rounded-xl text-slate-500 hover:text-slate-200 transition-all ${isSidebarCollapsed ? 'justify-center' : ''}`}
        >
          {isSidebarCollapsed ? <Menu className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          {!isSidebarCollapsed && <span className="text-xs font-bold uppercase tracking-widest">Collapse View</span>}
        </button>

        <div className={`flex flex-col gap-2 ${isSidebarCollapsed ? 'items-center' : 'px-2'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-slate-800 border border-white/10 shadow-lg flex items-center justify-center text-slate-400 font-black text-sm shrink-0`}>
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            {!isSidebarCollapsed && (
              <div className="flex-1 min-w-0">
                <p className="text-sm font-black text-white truncate leading-none">{user?.username || 'User'}</p>
                <p className="text-[10px] font-bold text-slate-600 truncate mt-1">{user?.email}</p>
              </div>
            )}
          </div>
          
          <button 
            onClick={logout}
            className={`flex items-center justify-center gap-3 p-3 rounded-xl bg-white/5 text-slate-500 hover:bg-rose-500 hover:text-white transition-all duration-300 font-bold text-xs ${isSidebarCollapsed ? 'w-10 h-10' : 'w-full mt-2'}`}
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
            {!isSidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
