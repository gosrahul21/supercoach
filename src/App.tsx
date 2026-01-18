import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation, useNavigate, Outlet, Navigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  BookOpen, 
  Users, 
  CreditCard, 
  Settings, 
  LogOut,
  Plus,
  X
} from 'lucide-react';

// --- Import Pages ---
// Assuming you have saved previous code in these files
import { CourseCreator } from './components/CourseCreator'; // Or pages/CoursesPage
import { BatchCreator } from './components/BatchCreator';
import { StudentList } from './components/StudentList'; // Or pages/StudentsPage
import { EnrollmentPage } from './pages/EnrollmentPage';
import { PaymentPage } from './pages/PaymentPage';// Modal form
import { DashboardHome } from './pages/Dashboard';
import { AddStudentPage } from './pages/AddStudentPage';
import { CoursesPage } from './pages/CoursePage';
import { CourseManagePage } from './pages/CourseManagePage';
import { TopNavbar } from './components/layout/TopNavbar';
import { StudentDashboard } from './pages/StudentDashboard';
import { ProtectedRoute } from './components/ProtectedRoutes';
import { LoginPage } from './pages/LoginPage';
import { AttendancePage } from './pages/AttendancePage';
import { SettingsPage } from './pages/SettingsPage';
import { StudentChat } from './pages/StudentChat';
import { StudentLayout } from './pages/StudentLayout';
import { StudentResources } from './pages/StudentResources';

// --- Sidebar Component ---
const Sidebar = ({ mobileOpen, setMobileOpen }: any) => {
  const location = useLocation();
  const navigate = useNavigate();

  const NavItem = ({ to, icon: Icon, label }: any) => {
    const isActive = location.pathname === to;
    return (
      <Link
        to={to}
        onClick={() => setMobileOpen(false)}
        className={`flex items-center gap-3 px-4 py-3 transition-all rounded-xl group mb-1 ${
          isActive 
            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 font-medium' 
            : 'text-gray-500 hover:bg-indigo-50 hover:text-indigo-600'
        }`}
      >
        <Icon size={20} className={isActive ? 'text-white' : 'group-hover:text-indigo-600'} />
        <span>{label}</span>
      </Link>
    );
  };

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar Content */}
     { mobileOpen && <aside className={`fixed md:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 transform transition-transform duration-300 ease-in-out md:transform-none flex flex-col justify-between p-6 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div>
          {/* Logo */}
          <div className="flex items-center gap-2 mb-10 px-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              C
            </div>
            <h1 className="text-xl font-bold text-gray-800">Coach<span className="text-indigo-600">Sync</span></h1>
            <button className="md:hidden ml-auto text-gray-400" onClick={() => setMobileOpen(false)}>
              <X />
            </button>
          </div>

          {/* Navigation */}
          <nav>
            <NavItem to="/" icon={LayoutDashboard} label="Dashboard" />
            <NavItem to="/courses" icon={BookOpen} label="Courses & Batches" />
            <NavItem to="/students" icon={Users} label="Students" />
            <NavItem to="/enrollment" icon={Plus} label="Enroll Student" />
            <NavItem to="/payments" icon={CreditCard} label="Fee Payments" />
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="border-t pt-6 space-y-1">
            <button 
              onClick={() => { navigate('/settings'); setMobileOpen(false); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-50 rounded-xl transition-colors"
            >
              <Settings size={20} /> Settings
            </button>
            <button className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors">
               <LogOut size={20} /> Logout
            </button>
        </div>
      </aside>}
    </>
  );
};

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      {/* Sidebar (Pass mobile state) */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      
      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
        
        {/* NEW: Top Navigation Bar */}
        <TopNavbar onMenuClick={() => setMobileOpen(true)} />

        {/* Page Content (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-0">
          {children}
        </div>
      </main>
    </div>
  );
};
// --- Main App Component ---
// Imports ...

function App() {
  return (
    <Router>
      <Routes>
        {/* PUBLIC ROUTE */}
        <Route path="/login" element={<LoginPage />} />

        {/* PROTECTED ROUTES (Require Login) */}
        <Route element={<ProtectedRoute />}>
          
          {/* Admin Layout & Routes */}
          <Route element={<AppLayout><Outlet /></AppLayout>}> 
             <Route path="/" element={<DashboardHome />} />
             <Route path="/courses" element={<CoursesPage />} />
             <Route path="/courses/:id" element={<CourseManagePage />} />
             <Route path="/courses/new" element={<CourseCreator />} />
             <Route path="/batches/new" element={<BatchCreator />} />
             <Route path="/students" element={<StudentList />} />
             <Route path="/students/new" element={<AddStudentPage />} />
             <Route path="/enrollment" element={<EnrollmentPage />} />
             <Route path="/payments" element={<PaymentPage />} />
             <Route path="/attendance" element={<AttendancePage />} />
          </Route>


          <Route path="/settings" element={<SettingsPage />} />
        </Route>

        {/* NEW: Student Portal Routes (Wrapped in StudentLayout) */}
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<Navigate to="/student/portal" replace />} />
          <Route path="portal" element={<StudentDashboard />} />
          <Route path="resources" element={<StudentResources />} />
          <Route path="chat" element={<StudentChat />} />
          {/* You can add 'resources' route here later */}
        </Route>

        {/* Fallback */}
        {/* <Route path="*" element={<Navigate to="/login" />} /> */}
      </Routes>
    </Router>
  );
}
export default App;