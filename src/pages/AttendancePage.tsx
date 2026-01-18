import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Calendar, CheckCircle, XCircle, Clock, Save, Loader2, ArrowLeft, Layers
} from 'lucide-react';

type AttendanceState = Record<string, 'Present' | 'Absent' | 'Late'>;

export const AttendancePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  // Get Context from URL
  // const urlCourseId = searchParams.get('courseId');
  const urlBatchId = searchParams.get('batchId');

  // --- Data State ---
  const [students, setStudents] = useState<any[]>([]);
  const [batchDetails, setBatchDetails] = useState<any>(null); // To show Batch Name in header
  
  // --- Selection State ---
  // If URL params exist, use them. Otherwise default to empty (though navigation flow now prevents empty)
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  
  // --- Logic State ---
  const [loading, setLoading] = useState(false);
  const [fetchingStudents, setFetchingStudents] = useState(false);
  const [attendance, setAttendance] = useState<AttendanceState>({});
  const [topic, setTopic] = useState('');
  const [existingSessionId, setExistingSessionId] = useState<string | null>(null);

  // 1. Initial Load: Fetch Batch Details & Students immediately
  useEffect(() => {
    if (!urlBatchId) {
      alert("No batch selected. Redirecting to courses...");
      navigate('/courses');
      return;
    }

    const initPage = async () => {
      setFetchingStudents(true);
      try {
        // A. Get Batch Name for Display
        const { data: batchData } = await supabase
          .from('batch')
          .select('batchId, course:courseId(name)')
          .eq('id', urlBatchId)
          .single();
        
        setBatchDetails(batchData);

        // B. Fetch Students enrolled in this batch
        const { data: enrollmentData } = await supabase
          .from('courseEnrollment')
          .select('student:userId(id, name, avatar_url)')
          .eq('batchId', urlBatchId)
          .eq('status', 'Active');

        const studentList = enrollmentData?.map((e: any) => e.student) || [];
        setStudents(studentList);
        
        // C. Initialize Default Attendance (Present)
        const defaultState: AttendanceState = {};
        studentList.forEach(s => defaultState[s.id] = 'Present');
        setAttendance(defaultState);

      } catch (err) {
        console.error(err);
      } finally {
        setFetchingStudents(false);
      }
    };

    initPage();
  }, [urlBatchId, navigate]);

  // 2. Watch Date Changes: Load Existing Attendance Session
  useEffect(() => {
    if (!urlBatchId || !selectedDate) return;

    const fetchSession = async () => {
      // Don't set loading true here to avoid UI flicker, just background fetch
      try {
        const { data: sessionData } = await supabase
          .from('attendance_sessions')
          .select('id, topic, attendance_records(studentId, status)')
          .eq('batchId', urlBatchId)
          .eq('date', selectedDate)
          .maybeSingle();

        if (sessionData) {
          // EXISTING: Populate
          setExistingSessionId(sessionData.id);
          setTopic(sessionData.topic || '');
          const recordMap: AttendanceState = {};
          sessionData.attendance_records.forEach((r: any) => {
            recordMap[r.studentId] = r.status;
          });
          // Merge with default "Present" for any new students not in record
          setAttendance(prev => ({ ...prev, ...recordMap }));
        } else {
          // NEW: Reset
          setExistingSessionId(null);
          setTopic('');
          // Reset to all present
          const resetState: AttendanceState = {};
          students.forEach(s => resetState[s.id] = 'Present');
          setAttendance(resetState);
        }
      } catch (err) {
        console.error(err);
      }
    };

    fetchSession();
  }, [selectedDate, urlBatchId, students]);

  // --- Handlers (Same as before) ---
  const toggleStatus = (studentId: string, status: 'Present' | 'Absent' | 'Late') => {
    setAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const markAll = (status: 'Present' | 'Absent') => {
    const newState: AttendanceState = {};
    students.forEach(s => newState[s.id] = status);
    setAttendance(newState);
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let sessionId = existingSessionId;

      if (sessionId) {
        await supabase.from('attendance_sessions').update({ topic }).eq('id', sessionId);
        await supabase.from('attendance_records').delete().eq('sessionId', sessionId);
      } else {
        const { data: newSession, error } = await supabase
          .from('attendance_sessions')
          .insert({ batchId: urlBatchId, date: selectedDate, topic })
          .select()
          .single();
        if (error) throw error;
        sessionId = newSession.id;
      }

      const recordsToInsert = students.map(s => ({
        sessionId,
        studentId: s.id,
        status: attendance[s.id] || 'Absent'
      }));

      const { error: insertError } = await supabase.from('attendance_records').insert(recordsToInsert);
      if (insertError) throw insertError;

      alert('Attendance Saved!');
      setExistingSessionId(sessionId);
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (fetchingStudents) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-600"/></div>;

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        
        {/* Header Navigation */}
        <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 hover:text-gray-800 mb-6 transition-colors">
            <ArrowLeft size={18} className="mr-1" /> Back to Batch
        </button>

        {/* Info Card (Replaces Dropdowns) */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center">
                 <Calendar size={24} />
              </div>
              <div>
                 <h1 className="text-xl font-bold text-gray-900">Attendance Sheet</h1>
                 <p className="text-gray-500 text-sm flex items-center gap-2">
                   <Layers size={14} /> {batchDetails?.course?.name} <span className="text-gray-300">|</span> 
                   <span className="font-semibold text-indigo-600">{batchDetails?.batchId}</span>
                 </p>
              </div>
           </div>

           <div className="w-full md:w-auto">
              <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Select Date</label>
              <input 
                type="date"
                className="w-full md:w-48 p-2.5 border rounded-lg bg-gray-50 font-medium text-gray-700 outline-none focus:ring-2 focus:ring-indigo-500"
                value={selectedDate}
                onChange={e => setSelectedDate(e.target.value)}
              />
           </div>
        </div>

        {/* List Area */}
        {students.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl text-gray-500 border border-dashed border-gray-200">
            No students found in this batch.
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Toolbar */}
            <div className="p-4 border-b border-gray-100 bg-gray-50 flex flex-col md:flex-row justify-between items-center gap-4">
               <div className="flex items-center gap-2">
                 <button onClick={() => markAll('Present')} className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg hover:bg-green-200 transition-colors font-bold">Mark All Present</button>
                 <button onClick={() => markAll('Absent')} className="text-xs bg-red-100 text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-200 transition-colors font-bold">Mark All Absent</button>
               </div>
               
               <div className="w-full md:w-auto flex items-center gap-2">
                 <span className="text-sm font-semibold text-gray-500">Topic:</span>
                 <input 
                   placeholder="e.g. Thermodynamics Intro"
                   className="flex-1 md:w-64 p-2 text-sm border border-gray-200 rounded-lg outline-none focus:border-indigo-500"
                   value={topic}
                   onChange={e => setTopic(e.target.value)}
                 />
               </div>
            </div>

            {/* Students Rows */}
            <div className="divide-y divide-gray-50">
              {students.map(student => (
                <div key={student.id} className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4 hover:bg-gray-50 transition-colors group">
                  
                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 font-bold text-sm overflow-hidden border border-gray-200">
                      {student.avatar_url ? <img src={student.avatar_url} className="w-full h-full object-cover"/> : student.name.charAt(0)}
                    </div>
                    <div className="font-medium text-gray-900">{student.name}</div>
                  </div>

                  {/* Toggle Pill */}
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button 
                      onClick={() => toggleStatus(student.id, 'Present')}
                      className={`flex items-center gap-1 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${
                        attendance[student.id] === 'Present' 
                          ? 'bg-white text-green-600 shadow-sm' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <CheckCircle size={14} /> Present
                    </button>
                    
                    <button 
                      onClick={() => toggleStatus(student.id, 'Absent')}
                      className={`flex items-center gap-1 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${
                        attendance[student.id] === 'Absent' 
                          ? 'bg-white text-red-600 shadow-sm' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <XCircle size={14} /> Absent
                    </button>

                    <button 
                      onClick={() => toggleStatus(student.id, 'Late')}
                      className={`flex items-center gap-1 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${
                        attendance[student.id] === 'Late' 
                          ? 'bg-white text-orange-500 shadow-sm' 
                          : 'text-gray-400 hover:text-gray-600'
                      }`}
                    >
                      <Clock size={14} /> Late
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Submit */}
            <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-end">
              <button 
                onClick={handleSubmit}
                disabled={loading}
                className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-lg shadow-indigo-200"
              >
                {loading ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Save Record</>}
              </button>
            </div>

          </div>
        )}
      </div>
    </div>
  );
};