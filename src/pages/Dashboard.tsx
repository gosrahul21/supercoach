import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { 
  TrendingUp, Users, AlertCircle, DollarSign, 
  UserPlus, BookOpen, Clock,
} from 'lucide-react';

// Reusable Stat Card
const StatCard = ({ title, value, trend, icon: Icon, color, onClick, subtext }: any) => (
  <div 
    onClick={onClick}
    className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all cursor-pointer group"
  >
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm text-gray-500 font-medium mb-1">{title}</p>
        <h3 className="text-2xl font-bold text-gray-800">{value}</h3>
      </div>
      <div className={`p-3 rounded-xl ${color} text-white group-hover:scale-110 transition-transform`}>
        <Icon size={22} />
      </div>
    </div>
    {/* Combined Trend + Subtext logic */}
    <div className="mt-4 flex items-center gap-2 text-sm">
        {trend ? (
            <span className="text-green-500 font-medium flex items-center gap-1">
            <TrendingUp size={14} /> {trend}
            </span>
        ) : (
            <span className="text-gray-400 font-medium">{subtext}</span>
        )}
    </div>
  </div>
);

export const DashboardHome = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  
  // Real Data State
  const [stats, setStats] = useState({
    totalRevenue: 0,
    activeStudents: 0,
    pendingFees: 0,
    activeBatches: 0
  });
  const [todaysBatches, setTodaysBatches] = useState<any[]>([]);
  const [recentEnrollments, setRecentEnrollments] = useState<any[]>([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });

        // 1. Parallel Data Fetching
        const [
          { count: studentCount },
          { count: batchCount },
          { data: payments }, 
          { data: pendingPayments }
        ] = await Promise.all([
          supabase.from('students').select('*', { count: 'exact', head: true }),
          supabase.from('batch').select('*', { count: 'exact', head: true }),
          supabase.from('Payment').select('amount').eq('status', 'Paid'),
          supabase.from('Payment').select('amount').neq('status', 'Paid')
        ]);

        const revenue = payments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;
        const pending = pendingPayments?.reduce((sum, p) => sum + Number(p.amount), 0) || 0;

        // 2. Fetch Today's Batches
        const { data: allBatches } = await supabase
          .from('batch')
          .select('id, batchId, timing, course:courseId(name)');
        
        const todayList = allBatches?.filter((b: any) => b.timing && b.timing[todayName]) || [];

        // 3. Fetch Recent Enrollments
        const { data: recent } = await supabase
          .from('courseEnrollment')
          .select('id, created_at, student:userId(name), course:courseId(name)')
          .order('created_at', { ascending: false })
          .limit(3);

        setStats({
          totalRevenue: revenue,
          activeStudents: studentCount || 0,
          pendingFees: pending,
          activeBatches: batchCount || 0
        });
        setTodaysBatches(todayList);
        setRecentEnrollments(recent || []);

      } catch (err) {
        console.error("Dashboard Load Error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  return (
    <div className="p-6 md:p-10 space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
          <p className="text-gray-500">Welcome back, Administrator.</p>
        </div>
        <div className="flex gap-3">
           <button 
             onClick={() => navigate('/courses')}
             className="px-4 py-2 bg-white text-gray-700 border border-gray-200 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
           >
             <BookOpen size={16} /> Manage Courses
           </button>
           <button 
             onClick={() => navigate('/enrollment')}
             className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200 flex items-center gap-2"
           >
             <UserPlus size={16} /> Enroll Student
           </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Revenue" 
          value={`$${stats.totalRevenue.toLocaleString()}`} 
          trend="+12%" 
          icon={DollarSign} 
          color="bg-green-500" 
          onClick={() => navigate('/payments')}
        />
        <StatCard 
          title="Active Students" 
          value={stats.activeStudents} 
          trend="+5%" 
          icon={Users} 
          color="bg-indigo-500" 
          onClick={() => navigate('/students')}
        />
        <StatCard 
          title="Pending Fees" 
          value={`$${stats.pendingFees.toLocaleString()}`} 
          subtext="Needs attention"
          icon={AlertCircle} 
          color="bg-orange-500" 
          onClick={() => navigate('/payments')}
        />
        <StatCard 
          title="Active Batches" 
          value={stats.activeBatches} 
          subtext="Current Session"
          icon={BookOpen} 
          color="bg-blue-500" 
          onClick={() => navigate('/courses')}
        />
      </div>

      {/* Main Content Grid */}
{ !loading &&      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Quick Actions (Restored Gradient Card) */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-700 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200 lg:col-span-1 h-fit">
          <h3 className="font-bold text-lg mb-2">Quick Actions</h3>
          <p className="text-indigo-100 text-sm mb-6">Manage your coaching centre efficiency.</p>
          
          <div className="space-y-3">
             <div onClick={() => navigate('/enrollment')} className="bg-white/10 hover:bg-white/20 p-3 rounded-lg cursor-pointer flex items-center gap-3 transition-colors">
                <div className="bg-white text-indigo-600 p-1.5 rounded"><UserPlus size={16} /></div>
                <span className="font-medium text-sm">New Admission</span>
             </div>
             <div onClick={() => navigate('/payments')} className="bg-white/10 hover:bg-white/20 p-3 rounded-lg cursor-pointer flex items-center gap-3 transition-colors">
                <div className="bg-white text-indigo-600 p-1.5 rounded"><DollarSign size={16} /></div>
                <span className="font-medium text-sm">Collect Fees</span>
             </div>
             <div onClick={() => navigate('/courses')} className="bg-white/10 hover:bg-white/20 p-3 rounded-lg cursor-pointer flex items-center gap-3 transition-colors">
                <div className="bg-white text-indigo-600 p-1.5 rounded"><BookOpen size={16} /></div>
                <span className="font-medium text-sm">Schedule Batch</span>
             </div>
             <div onClick={() => navigate('/attendance')} className="bg-white/10 hover:bg-white/20 p-3 rounded-lg cursor-pointer flex items-center gap-3 transition-colors">
                <div className="bg-white text-indigo-600 p-1.5 rounded"><Clock size={16} /></div>
                <span className="font-medium text-sm">Mark Attendance</span>
             </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Today's Schedule & Recent Activity (Replacing the placeholder) */}
        <div className="lg:col-span-2 space-y-6">
            
            {/* 1. Today's Schedule */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2">
                        <Clock className="text-indigo-600" size={20} /> Today's Classes
                    </h3>
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase">
                        {new Date().toLocaleDateString('en-US', { weekday: 'long' })}
                    </span>
                </div>

                {todaysBatches.length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-xl border border-dashed border-gray-200 text-gray-400 text-sm">
                    No classes scheduled for today.
                    </div>
                ) : (
                    <div className="space-y-3">
                    {todaysBatches.map((batch: any) => {
                        const todayName = new Date().toLocaleDateString('en-US', { weekday: 'long' });
                        const time = batch.timing[todayName];
                        return (
                        <div key={batch.id} onClick={() => navigate(`/attendance?courseId=${batch.courseId}&batchId=${batch.id}`)} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 hover:border-indigo-100 hover:bg-indigo-50/30 transition-all cursor-pointer group">
                            <div className="flex items-center gap-3">
                                <div className="bg-blue-100 text-blue-700 font-bold px-2 py-1 rounded text-xs">
                                    {batch.batchId}
                                </div>
                                <div className="font-semibold text-gray-800 text-sm">{batch.course?.name}</div>
                            </div>
                            <div className="text-right">
                                <div className="font-mono text-xs font-bold text-indigo-600">
                                    {time?.startTime} - {time?.endTime}
                                </div>
                            </div>
                        </div>
                        );
                    })}
                    </div>
                )}
            </div>

            {/* 2. Recent Activity */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <TrendingUp className="text-green-600" size={20} /> New Admissions
                </h3>
                
                <div className="space-y-4">
                    {recentEnrollments.length === 0 ? (
                        <p className="text-gray-400 text-sm text-center py-4">No recent activity.</p>
                    ) : (
                        recentEnrollments.map((item: any) => (
                        <div key={item.id} className="flex gap-3 items-center border-b border-gray-50 last:border-0 pb-3 last:pb-0">
                            <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center text-green-600 shrink-0">
                                <UserPlus size={14} />
                            </div>
                            <div>
                                <p className="text-sm text-gray-800">
                                    <span className="font-bold">{item.student?.name}</span> joined 
                                    <span className="font-medium text-indigo-600"> {item.course?.name}</span>
                                </p>
                                <p className="text-xs text-gray-400">
                                    {new Date(item.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                        ))
                    )}
                </div>
            </div>

        </div>
      </div>}
    </div>
  );
};