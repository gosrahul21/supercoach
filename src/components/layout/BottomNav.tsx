import { NavLink } from 'react-router-dom';
import { Users, IndianRupee, CalendarCheck, LayoutDashboard } from 'lucide-react';

const NavItem = ({ to, icon: Icon, label }: any) => (
  <NavLink
    to={to}
    className={({ isActive }) =>
      `flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
        isActive ? 'text-primary' : 'text-gray-400 hover:text-slate-600'
      }`
    }
  >
    <Icon size={24} strokeWidth={2} />
    <span className="text-[10px] font-medium md:text-sm">{label}</span>
  </NavLink>
);

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-surface border-t border-gray-200 z-50">
      {/* On desktop (md), we center the nav items and limit width for better look */}
      <div className="max-w-5xl mx-auto h-16 md:h-20">
        <div className="flex justify-around items-center h-full px-2 md:px-8">
          <NavItem to="/students" icon={Users} label="Students" />
          <NavItem to="/fees" icon={IndianRupee} label="Fees" />
          <NavItem to="/attendance" icon={CalendarCheck} label="Attend" />
          <NavItem to="/" icon={LayoutDashboard} label="Summary" />
        </div>
      </div>
    </nav>
  );
}