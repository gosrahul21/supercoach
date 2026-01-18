import { useState, useEffect } from 'react';
import { format, addDays, subDays, isSameDay } from 'date-fns';
import { ChevronLeft, ChevronRight, Save, Check, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';

export default function AttendanceScreen() {
  const [date, setDate] = useState(new Date());
  const [students, setStudents] = useState<any>([]);
  const [attendance, setAttendance] = useState<any>({}); // { studentId: 'present' | 'absent' }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Load data whenever date changes
  useEffect(() => {
    fetchData();
  }, [date]);

  const fetchData = async () => {
    setLoading(true);
    const dateStr = date.toISOString().slice(0, 10);

    // 1. Get all active students
    const { data: studentData } = await supabase
      .from('students')
      .select('id, name, class_name')
      .eq('is_active', true)
      .order('name');

    // 2. Get existing attendance for this date
    const { data: attendanceData } = await supabase
      .from('attendance')
      .select('student_id, status')
      .eq('date', dateStr);

    // 3. Merge data
    const statusMap = {};
    // Default everyone to 'present' if no record exists yet, or load saved status
    (studentData ?? []).forEach((s: { id: string | number }) => {
      const record = (attendanceData ?? []).find((a: { student_id: string | number }) => a.student_id === s.id);
      (statusMap as Record<string | number, string>)[s.id] = record ? record.status : 'present'; 
    });

    setStudents(studentData ?? []);
    setAttendance(statusMap);
    setLoading(false);
  };

  const toggleStatus = (studentId: string | number) => {
    setAttendance((prev: { [x: string]: string; }) => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present'
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    const dateStr = date.toISOString().slice(0, 10);

    // Prepare upsert payload
    const updates = students.map((s: { id: string | number; }) => ({
      student_id: s.id,
      date: dateStr,
      status: attendance[s.id]
    }));

    // Upsert (Insert or Update if exists) - Requires unique constraint on (student_id, date) in DB
    // Since we didn't add that constraint in SQL yet, we delete for this day first then insert (Simpler for V1)
    
    // 1. Delete old records for this day
    await supabase.from('attendance').delete().eq('date', dateStr);
    
    // 2. Insert new
    const { error } = await supabase.from('attendance').insert(updates);

    setSaving(false);
    if (error) alert('Failed to save attendance');
    else alert('Attendance Saved!');
  };

  return (
    <div className="flex flex-col h-full relative">
      {/* Date Navigator */}
      <div className="bg-surface p-4 shadow-sm border-b border-gray-100 flex justify-between items-center sticky top-0 z-10">
        <button onClick={() => setDate(subDays(date, 1))} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
          <ChevronLeft size={20} />
        </button>
        
        <div className="text-center">
          <h2 className="font-bold text-lg text-slate-800">
            {isSameDay(date, new Date()) ? 'Today' : format(date, 'EEE, dd MMM')}
          </h2>
          <p className="text-xs text-slate-500">{format(date, 'yyyy')}</p>
        </div>

        <button onClick={() => setDate(addDays(date, 1))} className="p-2 bg-slate-100 rounded-full hover:bg-slate-200">
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Student List */}
      <div className="p-4 space-y-3 pb-24">
        {loading ? (
          <p className="text-center text-slate-400 mt-10">Loading...</p>
        ) : (
          students.map((student: any) => (
            <div 
              key={student.id} 
              onClick={() => toggleStatus(student.id)}
              className={`p-4 rounded-xl border flex justify-between items-center cursor-pointer transition-all ${
                attendance[student.id] === 'present' 
                  ? 'bg-white border-slate-200' 
                  : 'bg-red-50 border-red-200'
              }`}
            >
              <div>
                <h3 className={`font-bold ${attendance[student.id] === 'absent' ? 'text-red-700' : 'text-slate-800'}`}>
                  {student.name}
                </h3>
                <p className="text-xs text-slate-500">{student.class_name}</p>
              </div>

              {/* Toggle Switch UI */}
              <div className={`w-32 h-10 rounded-lg flex p-1 ${
                 attendance[student.id] === 'present' ? 'bg-slate-100' : 'bg-red-100'
              }`}>
                <div className={`flex-1 rounded flex items-center justify-center text-xs font-bold transition-all ${
                  attendance[student.id] === 'present' ? 'bg-green-500 text-white shadow-sm' : 'text-slate-400'
                }`}>
                  <Check size={14} className="mr-1" /> P
                </div>
                <div className={`flex-1 rounded flex items-center justify-center text-xs font-bold transition-all ${
                  attendance[student.id] === 'absent' ? 'bg-red-500 text-white shadow-sm' : 'text-slate-400'
                }`}>
                  <X size={14} className="mr-1" /> A
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Floating Save Button */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent pointer-events-none flex justify-center">
        <div className="pointer-events-auto w-full max-w-md">
           <Button onClick={handleSave} disabled={loading || saving} className="shadow-xl">
             <Save size={20} className="mr-2" />
             {saving ? 'Saving...' : 'Save Attendance'}
           </Button>
        </div>
      </div>
    </div>
  );
}