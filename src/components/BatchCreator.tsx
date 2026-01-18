import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Course } from '../types';
import { Calendar, Clock, Save, BookOpen } from 'lucide-react';
import { useSearchParams, useNavigate } from 'react-router-dom';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const BatchCreator = () => {
  const navigate = useNavigate();
  
  // --- URL Param Logic ---
  const [searchParams] = useSearchParams();
  const preSelectedCourseId = searchParams.get('courseId'); // Get ID from URL if present

  // --- State ---
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [selectedCourseId, setSelectedCourseId] = useState(preSelectedCourseId || '');
  const [selectedCourseName, setSelectedCourseName] = useState(''); // To store name when fetching by ID
  const [batchCode, setBatchCode] = useState('');
  const [startDate, setStartDate] = useState('');
  
  // Schedule State
  const [schedule, setSchedule] = useState<Record<string, { active: boolean; start: string; end: string }>>(
    DAYS.reduce((acc, day) => ({ ...acc, [day]: { active: false, start: '10:00', end: '12:00' } }), {})
  );

  // --- Fetch Logic ---
  useEffect(() => {
    const initData = async () => {
      if (preSelectedCourseId) {
        // SCENARIO 1: Coming from Course Card -> Fetch SINGLE course details
        const { data, } = await supabase
          .from('courses')
          .select('name')
          .eq('id', preSelectedCourseId)
          .single();

        if (data) {
          setSelectedCourseName(data.name);
          setSelectedCourseId(preSelectedCourseId);
        }
      } else {
        // SCENARIO 2: Standalone Page -> Fetch ALL courses for dropdown
        const { data } = await supabase.from('courses').select('id, name');
        if (data) setCourses(data as Course[]);
      }
    };

    initData();
  }, [preSelectedCourseId]);

  const handleScheduleChange = (day: string, field: 'active' | 'start' | 'end', value: any) => {
    setSchedule(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourseId) {
      alert("Please select a course");
      return;
    }
    setLoading(true);

    // Prepare JSON
    const timingJSON: Record<string, any> = {};
    Object.entries(schedule).forEach(([day, config]) => {
      if (config.active) {
        timingJSON[day] = { startTime: config.start, endTime: config.end };
      }
    });

    try {
      const { error } = await supabase.from('batch').insert({
        courseId: selectedCourseId,
        batchId: batchCode,
        startDate: startDate,
        timing: timingJSON 
      });

      if (error) throw error;
      
      alert('Batch Created Successfully!');
      if (!preSelectedCourseId) {
        // Only reset course if using dropdown, keep it if using URL param
        setSelectedCourseId('');
      }
      setBatchCode('');
      setStartDate('');
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="bg-gray-900 p-6 text-white flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Calendar className="text-indigo-400" /> Create New Batch
          </h2>
          <p className="text-gray-400 text-sm">Define timing and associate with a course.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Col: Basic Info */}
        <div className="space-y-6">
          
          {/* DYNAMIC COURSE INPUT AREA */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
            
            {preSelectedCourseId ? (
              // Case 1: Pre-filled Read-Only Input
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <BookOpen className="text-gray-400" size={18} />
                </div>
                <input 
                  type="text" 
                  disabled
                  value={selectedCourseName || 'Loading Course...'}
                  className="w-full pl-10 p-3 bg-gray-100 border border-gray-200 rounded-lg text-gray-600 font-semibold cursor-not-allowed"
                />
                <input type="hidden" value={selectedCourseId} />
              </div>
            ) : (
              // Case 2: Select Dropdown
              <select 
                required
                className="w-full p-3 border border-gray-200 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                value={selectedCourseId}
                onChange={e => setSelectedCourseId(e.target.value)}
              >
                <option value="">-- Select Course --</option>
                {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Batch Code / Name</label>
            <input 
              required
              placeholder="e.g., JEE-2024-A"
              className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              value={batchCode}
              onChange={e => setBatchCode(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <input 
              required
              type="date"
              className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500"
              value={startDate}
              onChange={e => setStartDate(e.target.value)}
            />
          </div>

          <div className="pt-4 flex gap-3">
             <button 
               type="button"
               onClick={() => navigate(-1)}
               className="flex-1 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold rounded-xl transition-all"
             >
               Cancel
             </button>
             <button 
               type="submit" 
               disabled={loading}
               className="flex-[2] py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 transition-all flex justify-center items-center gap-2"
             >
               {loading ? 'Saving...' : <><Save size={18} /> Save Batch</>}
             </button>
          </div>
        </div>

        {/* Right Col: Weekly Scheduler (Unchanged) */}
        <div className="lg:col-span-2 bg-gray-50 rounded-xl border border-gray-200 p-6">
          <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
            <Clock size={18} /> Weekly Schedule
          </h3>
          
          <div className="space-y-3">
            {DAYS.map((day) => (
              <div 
                key={day} 
                className={`flex flex-col sm:flex-row items-center gap-4 p-3 rounded-lg border transition-all ${
                  schedule[day].active 
                    ? 'bg-white border-indigo-200 shadow-sm' 
                    : 'bg-transparent border-transparent opacity-60 hover:opacity-100'
                }`}
              >
                <label className="flex items-center gap-3 min-w-[140px] cursor-pointer">
                  <input 
                    type="checkbox" 
                    className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
                    checked={schedule[day].active}
                    onChange={(e) => handleScheduleChange(day, 'active', e.target.checked)}
                  />
                  <span className={`font-medium ${schedule[day].active ? 'text-indigo-700' : 'text-gray-500'}`}>
                    {day}
                  </span>
                </label>

                {schedule[day].active && (
                  <div className="flex items-center gap-2 animate-in fade-in slide-in-from-left-4 duration-300">
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded border border-gray-200">
                      <span className="text-xs text-gray-400 uppercase font-bold">Start</span>
                      <input 
                        type="time" 
                        className="bg-transparent text-sm font-semibold text-gray-800 outline-none"
                        value={schedule[day].start}
                        onChange={(e) => handleScheduleChange(day, 'start', e.target.value)}
                      />
                    </div>
                    <span className="text-gray-300">-</span>
                    <div className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded border border-gray-200">
                      <span className="text-xs text-gray-400 uppercase font-bold">End</span>
                      <input 
                        type="time" 
                        className="bg-transparent text-sm font-semibold text-gray-800 outline-none"
                        value={schedule[day].end}
                        onChange={(e) => handleScheduleChange(day, 'end', e.target.value)}
                      />
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </form>
    </div>
  );
};