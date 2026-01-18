import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus,  } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Card } from '../../components/ui/Card';

export default function StudentList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState<any>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    const { data, error } = await supabase
      .from('students')
      .select('*')
      .eq('is_active', true) // Only active students by default
      .order('name');
    
    if (error) console.error(error);
    else setStudents(data);
    setLoading(false);
  };

  const filteredStudents = students.filter((s: any) => 
    s.name.toLowerCase().includes(search.toLowerCase()) || 
    s.parent_phone?.includes(search)
  );

  return (
    <div className="flex flex-col h-full">
      {/* Header & Search */}
      <div className="bg-surface p-4 sticky top-0 z-10 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-2xl font-bold text-slate-800">Students</h1>
          <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
            {students.length} Active
          </span>
        </div>
        
        <div className="relative">
          <Search className="absolute left-3 top-3 text-slate-400" size={20} />
          <input 
            type="text"
            placeholder="Search name or phone..."
            className="w-full bg-slate-50 py-2.5 pl-10 pr-4 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* List */}
      <div className="p-4 space-y-3 pb-24">
        {loading ? (
          <p className="text-center text-slate-400 mt-10">Loading...</p>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center mt-10">
            <p className="text-slate-400 mb-2">No students found.</p>
            <p className="text-xs text-slate-300">Tap + to add one.</p>
          </div>
        ) : (
          filteredStudents.map((student: { id: any; }) => (
            <StudentCard key={student.id} student={student} />
          ))
        )}
      </div>

      {/* FAB (Floating Action Button) */}
      <button 
        onClick={() => navigate('/students/add')}
        className="fixed bottom-20 right-4 md:right-[calc(50%-210px)] w-14 h-14 bg-primary text-white rounded-full shadow-xl flex items-center justify-center hover:bg-blue-600 active:scale-90 transition-all z-50"
      >
        <Plus size={28} />
      </button>
    </div>
  );
}

const StudentCard = ({ student }: any) => {
  // Placeholder status logic - we will connect this to real fees later
  const status = 'paid'; // 'paid' | 'pending' 
  
  return (
    <Card onClick={()=>{}} className="flex justify-between items-center">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-primary font-bold">
          {student.name.charAt(0)}
        </div>
        <div>
          <h3 className="font-bold text-slate-800">{student.name}</h3>
          <p className="text-xs text-slate-500">
            {student.class_name ? `Class ${student.class_name}` : 'No Class'} • ₹{student.monthly_fee}
          </p>
        </div>
      </div>
      
      {/* Status Badge */}
      <div className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${
        status === 'paid' 
          ? 'bg-green-100 text-green-700' 
          : 'bg-red-100 text-red-700'
      }`}>
        {status}
      </div>
    </Card>
  );
};