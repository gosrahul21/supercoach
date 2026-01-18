import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { CheckCircle, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import MarkPaidModal from './MarkPaidModal';
import { Card } from '../../components/ui/Card';

export default function FeesPending() {
  const [students, setStudents] = useState<any>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStudent, setSelectedStudent] = useState<any>(null); // For Modal

  // Current Month Context
  const currentMonthStart = new Date();
  currentMonthStart.setDate(1); // 1st of this month
  const monthLabel = format(new Date(), 'MMMM yyyy');

  useEffect(() => {
    fetchPendingFees();
  }, []);

  const fetchPendingFees = async () => {
    setLoading(true);

    // 1. Get all active students
    const { data: allStudents } = await supabase
      .from('students')
      .select('*')
      .eq('is_active', true);

    // 2. Get payments for THIS month
    const startStr = currentMonthStart.toISOString().slice(0, 10); // YYYY-MM-DD
    
    const { data: payments } = await supabase
      .from('fees')
      .select('student_id')
      .eq('month_year', startStr);

    const paidStudentIds = new Set(payments?.map(p => p.student_id));

    // 3. Filter: Students who exist BUT are NOT in the paid list
    const pending = allStudents?.filter(s => !paidStudentIds.has(s.id));
    
    setStudents(pending);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="bg-surface p-4 border-b border-gray-100 mb-4">
        <h1 className="text-2xl font-bold text-slate-800">Fees: {monthLabel}</h1>
        <p className="text-slate-500 text-sm">
          {students.length} students pending collection
        </p>
      </div>

      {/* Responsive Grid List */}
      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <p className="text-center col-span-full text-slate-400">Checking records...</p>
        ) : students.length === 0 ? (
          <div className="col-span-full text-center py-10 bg-green-50 rounded-xl border border-green-100">
            <CheckCircle className="mx-auto text-green-500 mb-2" size={48} />
            <h3 className="text-lg font-bold text-green-800">All Clear!</h3>
            <p className="text-green-600">Everyone has paid for {monthLabel}.</p>
          </div>
        ) : (
          students.map((student: any) => (
            <FeeCard 
              key={student.id} 
              student={student} 
              onPay={() => setSelectedStudent(student)} 
            />
          ))
        )}
      </div>

      {/* Payment Modal */}
      {selectedStudent && (
        <MarkPaidModal 
          student={selectedStudent} 
          monthDate={currentMonthStart}
          onClose={() => setSelectedStudent(null)}
          onSuccess={() => {
            setSelectedStudent(null);
            fetchPendingFees(); // Refresh list
          }}
        />
      )}
    </div>
  );
}

const FeeCard = ({ student, onPay }: any) => (
  <Card onClick={()=>{}} className="flex flex-col justify-between border-l-4 border-l-orange-400">
    <div className="flex justify-between items-start mb-4">
      <div>
        <h3 className="font-bold text-lg text-slate-800">{student.name}</h3>
        <p className="text-slate-500 text-sm">{student.class_name || 'No Class'}</p>
      </div>
      <div className="bg-orange-100 text-orange-700 px-2 py-1 rounded text-xs font-bold uppercase flex items-center gap-1">
        <Clock size={12} /> Pending
      </div>
    </div>

    <div className="flex items-center justify-between mt-2">
      <span className="text-xl font-bold text-slate-900">₹{student.monthly_fee}</span>
      <button 
        onClick={onPay}
        className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors"
      >
        Collect Fee
      </button>
    </div>
  </Card>
);