import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { User, BookOpen, Clock, AlertCircle, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const StudentDashboard = () => {
  const navigate = useNavigate();
  const [student, setStudent] = useState<any>(null);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyData = async () => {
      try {
        // 1. Get Current Logged In User ID
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          navigate('/login'); // Redirect if not logged in
          return;
        }
        // get user details 
        // 2. Fetch Student Profile
        const { data: profile, error: profileError } = await supabase
          .from('users')
          .select('*')
          .eq('userId', user.id) // IMPORTANT: Fetch only my ID
          .single();

        // 2. Fetch Student Profile
        // const { data: profile, error: profileError } = await supabase
        //   .from('students')
        //   .select('*')
        //   .eq('id', user.id) // IMPORTANT: Fetch only my ID
        //   .single();

        if (profileError) throw profileError;

        // 3. Fetch My Enrollments & Payments
        const { data: myCourses, error: courseError } = await supabase
          .from('courseEnrollment')
          .select(`
            *,
            course:courseId(*),
            batch:batchId(*),
            Payment(*)
          `)
          .eq('userId', profile.id);

        if (courseError) throw courseError;

        setStudent(profile);
        setEnrollments(myCourses || []);

      } catch (error) {
        console.error("Error loading profile:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMyData();
  }, []);

  if (loading) return <div className="p-10 text-center">Loading your portal...</div>;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <header className="bg-indigo-700 text-white p-6 shadow-lg">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">Student Portal</h1>
          <button 
            onClick={() => supabase.auth.signOut().then(() => navigate('/login'))}
            className="flex items-center gap-2 text-indigo-100 hover:text-white"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </header>

      <div className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-8 -mt-8">
        
        {/* Left: Profile Card */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm p-6 text-center border border-gray-100">
            <div className="w-28 h-28 mx-auto bg-gray-200 rounded-full border-4 border-white shadow-lg -mt-16 overflow-hidden">
               {student?.avatar_url ? (
                 <img src={student.avatar_url} alt="Profile" className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-gray-400"><User size={40} /></div>
               )}
            </div>
            <h2 className="text-xl font-bold text-gray-900 mt-4">{student?.name}</h2>
            <p className="text-indigo-600 font-medium">{student?.email}</p>
            
            <div className="mt-6 text-left space-y-3 bg-gray-50 p-4 rounded-xl text-sm">
               <div className="flex justify-between">
                 <span className="text-gray-500">Student ID</span>
                 <span className="font-mono font-bold text-gray-700">{student?.id.slice(0, 8)}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">Phone</span>
                 <span className="font-medium text-gray-900">{student?.phone_no}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-gray-500">Status</span>
                 <span className="bg-green-100 text-green-700 px-2 rounded-full text-xs font-bold">Active</span>
               </div>
            </div>
          </div>
        </div>

        {/* Right: Courses & Progress */}
        <div className="md:col-span-2 space-y-6">
           <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
             <BookOpen size={20} className="text-indigo-600" /> My Enrollments
           </h3>

           {enrollments.map((enrollment) => {
             // Calculate Payment Status
             const totalDue = enrollment.Payment?.length || 0;
             const paidCount = enrollment.Payment?.filter((p: any) => p.status === 'Paid').length || 0;
             const progress = totalDue > 0 ? (paidCount / totalDue) * 100 : 0;

             return (
               <div key={enrollment.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-4">
                       <div>
                         <h4 className="text-xl font-bold text-gray-900">{enrollment.course.name}</h4>
                         <span className="text-sm text-gray-500">{enrollment.course.category}</span>
                       </div>
                       <span className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-sm font-bold">
                         Batch: {enrollment.batch.batchId}
                       </span>
                    </div>

                    {/* Fee Progress Bar */}
                    <div className="mb-2 flex justify-between text-xs font-semibold uppercase text-gray-500">
                       <span>Fee Status</span>
                       <span>{paidCount} / {totalDue} Installments Paid</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 mb-6">
                       <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
                    </div>

                    {/* Schedule / Payments */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                       <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3">
                          <div className="bg-white p-2 rounded text-indigo-600 shadow-sm"><Clock size={18}/></div>
                          <div>
                             <p className="text-xs text-gray-500 font-bold uppercase">Class Timing</p>
                             <p className="text-sm font-medium">Check Batch Schedule</p>
                          </div>
                       </div>
                       
                       <div className="bg-gray-50 p-3 rounded-lg flex items-center gap-3">
                          <div className="bg-white p-2 rounded text-orange-500 shadow-sm"><AlertCircle size={18}/></div>
                          <div>
                             <p className="text-xs text-gray-500 font-bold uppercase">Next Payment Due</p>
                             <p className="text-sm font-medium">
                               {enrollment.Payment?.find((p:any) => p.status === 'Pending')?.pendingDate || 'All Paid'}
                             </p>
                          </div>
                       </div>
                    </div>
                  </div>
               </div>
             );
           })}

           {enrollments.length === 0 && (
             <div className="text-center py-10 bg-white rounded-xl border-dashed border-2 border-gray-200 text-gray-400">
               You are not enrolled in any courses yet.
             </div>
           )}
        </div>
      </div>
    </div>
  );
};