import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { 
  Menu, 
  Bell, 
  Search, 
  ChevronDown, 
  LogOut, 
  Settings, 
  User 
} from 'lucide-react';

export const TopNavbar = ({ onMenuClick }: { onMenuClick: () => void }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Helper to get title based on current path
  const getPageTitle = (pathname: string) => {
    if (pathname === '/') return 'Dashboard';
    if (pathname.startsWith('/courses')) return 'Courses & Batches';
    if (pathname.startsWith('/students')) return 'Students';
    if (pathname.startsWith('/enrollment')) return 'Enrollment';
    if (pathname.startsWith('/payments')) return 'Payments';
    if (pathname.startsWith('/settings')) return 'Settings';
    if (pathname.startsWith('/attendance')) return 'Attendance';
    return 'Overview';
  };

  const title = getPageTitle(location.pathname);

  // Logout Handler
  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      navigate('/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Close dropdown if clicked outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="bg-white border-b border-gray-100 h-16 px-6 flex items-center justify-between sticky top-0 z-30">
      {/* Left: Mobile Menu & Page Title */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onMenuClick} 
          className="p-2 -ml-2 text-gray-500 hover:bg-gray-50 rounded-lg md:hidden"
        >
          <Menu size={20} />
        </button>
        
        <h2 className="text-xl font-bold text-gray-800 hidden sm:block">
          {title}
        </h2>
      </div>

      {/* Center: Global Search (Optional) */}
      <div className="hidden md:flex items-center flex-1 max-w-md mx-8">
        <div className="relative w-full">
           <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
           <input 
             className="w-full pl-9 pr-4 py-2 bg-gray-50 border-none rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
             placeholder="Global search..."
           />
        </div>
      </div>

      {/* Right: Actions & Profile */}
      <div className="flex items-center gap-3 sm:gap-6">
        
        {/* Notification Bell */}
        <button className="relative p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors">
           <Bell size={20} />
           <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
        </button>

        {/* Separator */}
        <div className="h-6 w-px bg-gray-200"></div>

        {/* Profile Dropdown Container */}
        <div className="relative" ref={dropdownRef}>
           <button 
             onClick={() => setIsDropdownOpen(!isDropdownOpen)}
             className="flex items-center gap-3 cursor-pointer group focus:outline-none"
           >
             <div className="w-9 h-9 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold border-2 border-transparent group-hover:border-indigo-200 transition-all">
               A
             </div>
             <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-gray-700 group-hover:text-indigo-700 transition-colors">Admin User</p>
                <p className="text-xs text-gray-500">Administrator</p>
             </div>
             <ChevronDown size={16} className={`text-gray-400 group-hover:text-gray-600 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} />
           </button>

           {/* Dropdown Menu */}
           {isDropdownOpen && (
             <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 animate-in fade-in slide-in-from-top-2 z-50">
                <div className="px-4 py-3 border-b border-gray-50 mb-1">
                   <p className="text-sm font-bold text-gray-900">Admin Account</p>
                   <p className="text-xs text-gray-500 truncate">admin@coachsync.com</p>
                </div>
                
                <button 
                  onClick={() => { navigate('/settings'); setIsDropdownOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 flex items-center gap-2 transition-colors"
                >
                  <User size={16} /> My Profile
                </button>
                
                <button 
                  onClick={() => { navigate('/settings'); setIsDropdownOpen(false); }}
                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 hover:text-indigo-600 flex items-center gap-2 transition-colors"
                >
                  <Settings size={16} /> Settings
                </button>
                
                <div className="h-px bg-gray-100 my-1"></div>
                
                <button 
                  onClick={handleLogout}
                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                >
                  <LogOut size={16} /> Logout
                </button>
             </div>
           )}
        </div>

      </div>
    </header>
  );
};