import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Home, MessageCircle, FileText, LogOut,  } from 'lucide-react';

export const StudentLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const NavItem = ({ to, icon: Icon, label }: any) => {
    const isActive = location.pathname.includes(to);
    return (
      <button
        onClick={() => navigate(to)}
        className={`flex flex-col items-center gap-1 p-2 rounded-xl transition-all ${
          isActive ? 'text-indigo-600 bg-indigo-50' : 'text-gray-500 hover:text-gray-900'
        }`}
      >
        <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
        <span className="text-[10px] font-bold">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20 md:pb-0">
      {/* Desktop/Tablet Header */}
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center sticky top-0 z-30 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">S</div>
          <span className="font-bold text-gray-800 text-lg">Student Portal</span>
        </div>
        <div className="hidden md:flex items-center gap-6">
           <button onClick={() => navigate('/student/portal')} className="text-sm font-medium text-gray-600 hover:text-indigo-600">Home</button>
           <button onClick={() => navigate('/student/chat')} className="text-sm font-medium text-gray-600 hover:text-indigo-600">Chat</button>
           <button onClick={handleLogout} className="flex items-center gap-2 text-sm font-medium text-red-500 hover:text-red-700">
             <LogOut size={16} /> Logout
           </button>
        </div>
        {/* Mobile Logout Icon only */}
        <button onClick={handleLogout} className="md:hidden text-gray-500"><LogOut size={20}/></button>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto p-4 md:p-8">
         <Outlet />
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 px-6 py-2 flex justify-between md:hidden z-40 pb-safe shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
         <NavItem to="/student/portal" icon={Home} label="Home" />
         <NavItem to="/student/resources" icon={FileText} label="Notes" />
         <NavItem to="/student/chat" icon={MessageCircle} label="Chat" />
      </div>
    </div>
  );
};