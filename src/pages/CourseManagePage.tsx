import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Course, Batch } from '../types';
import { 
  Save, 
  ArrowLeft, 
  Layers, 
  Calendar, 
  Plus, 
  Trash2, 
  Loader2,
  CheckCircle,
  UserPlus,
  Users,
  Search,
  Filter,
  CalendarCheck, // Icon for Attendance
  Settings,      // Icon for Settings tab
} from 'lucide-react';
import Avatar from '../components/ui/Avatar';

export const CourseManagePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // CHANGED: Default tab is now 'batches' for better workflow
  const [activeTab, setActiveTab] = useState<'batches' | 'students' | 'settings'>('batches');
  const [loading, setLoading] = useState(true);
  
  // Data State
  const [course, setCourse] = useState<Course | null>(null);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);

  // Filters
  const [studentSearch, setStudentSearch] = useState('');
  const [selectedBatchFilter, setSelectedBatchFilter] = useState('All');

  // Edit Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    oneTimePrice: '',
    emiOptions: [] as any[]
  });

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      
      // 1. Fetch Course
      const { data: courseData, error: courseError } = await supabase
        .from('courses')
        .select('*')
        .eq('id', id)
        .single();
      if (courseError) throw courseError;

      // 2. Fetch Batches
      const { data: batchData, error: batchError } = await supabase
        .from('batch')
        .select('*')
        .eq('courseId', id)
        .order('startDate', { ascending: true });
      if (batchError) throw batchError;

      // 3. Fetch Enrollments
      const { data: enrollmentData, error: enrollError } = await supabase
        .from('courseEnrollment')
        .select(`
          id, status, paymentType, created_at,
          batch:batchId (id, batchId),
          student:userId (id, name, email, phone_no, avatar_url, status)
        `)
        .eq('courseId', id);

      if (enrollError) throw enrollError;

      setCourse(courseData);
      setBatches(batchData || []);
      setEnrollments(enrollmentData || []);
      
      // Pre-fill form
      setFormData({
        name: courseData.name,
        description: courseData.description,
        category: courseData.category,
        oneTimePrice: courseData.oneTimePrice,
        emiOptions: courseData.emiOptions || []
      });

    } catch (error) {
      console.error(error);
      navigate('/courses');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) fetchCourseDetails();
  }, [id]);

  // --- Handlers (Update Course) ---
  const handleUpdateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!course) return;
    try {
      const { error } = await supabase
        .from('courses')
        .update({
          name: formData.name,
          description: formData.description,
          category: formData.category,
          oneTimePrice: parseFloat(formData.oneTimePrice as string),
          emiOptions: formData.emiOptions
        })
        .eq('id', course.id);

      if (error) throw error;
      alert("Course settings updated!");
      fetchCourseDetails();
    } catch (err: any) {
      alert("Error: " + err.message);
    }
  };

  // --- Handlers (EMI Form) ---
  const handleAddEmi = () => {
    setFormData({
      ...formData,
      emiOptions: [...formData.emiOptions, { interval: '', price: '', intervalGap: '30' }]
    });
  };

  const handleEmiChange = (i: number, f: string, v: string) => {
    const updated = [...formData.emiOptions];
    updated[i] = { ...updated[i], [f]: v };
    setFormData({ ...formData, emiOptions: updated });
  };
  
  const handleRemoveEmi = (i: number) => {
      const updated = [...formData.emiOptions];
      updated.splice(i, 1);
      setFormData({ ...formData, emiOptions: updated });
  };

  // Filter Logic
  const filteredEnrollments = enrollments.filter(e => {
    const matchesSearch = e.student?.name.toLowerCase().includes(studentSearch.toLowerCase()) || 
                          e.student?.email.toLowerCase().includes(studentSearch.toLowerCase());
    const matchesBatch = selectedBatchFilter === 'All' ? true : e.batch?.id === selectedBatchFilter;
    return matchesSearch && matchesBatch;
  });

  if (loading) return <div className="flex h-screen items-center justify-center"><Loader2 className="animate-spin text-indigo-600"/></div>;
  if (!course) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-6xl mx-auto">
        
        {/* --- HEADER: High Level Info & Actions --- */}
        <div className="mb-8">
          <button onClick={() => navigate('/courses')} className="flex items-center text-gray-500 hover:text-gray-800 mb-4 transition-colors">
            <ArrowLeft size={18} className="mr-1" /> Back to Courses
          </button>
          
          <div className="flex flex-col md:flex-row md:justify-between md:items-start gap-6">
            <div>
               <div className="flex items-center gap-2 mb-2">
                 <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded uppercase tracking-wide">
                   {course.category}
                 </span>
                 <span className={`text-xs px-2 py-1 rounded border ${batches.length > 0 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-100 text-gray-500'}`}>
                    {batches.length > 0 ? 'Active' : 'Draft'}
                 </span>
               </div>
               <h1 className="text-3xl font-bold text-gray-900">{course.name}</h1>
               
               {/* Quick Stats Row */}
               <div className="flex items-center gap-6 mt-4">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Users size={18} className="text-indigo-500" />
                    <span className="font-bold text-gray-900">{enrollments.length}</span> <span className="text-sm">Students</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Layers size={18} className="text-blue-500" />
                    <span className="font-bold text-gray-900">{batches.length}</span> <span className="text-sm">Batches</span>
                  </div>
               </div>
            </div>

            {/* Primary Actions */}
            <div className="flex gap-3">
                <button 
                   onClick={() => navigate(`/enrollment?courseId=${id}`)}
                   className="bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 px-4 py-2.5 rounded-xl font-bold shadow-sm flex items-center gap-2 transition-all"
                >
                   <UserPlus size={18} /> Enroll Student
                </button>
                <button 
                   onClick={() => navigate(`/batches/new?courseId=${id}`)}
                   className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-200 flex items-center gap-2 transition-all"
                >
                   <Plus size={18} /> Add Batch
                </button>
            </div>
          </div>
        </div>

        {/* --- TABS --- */}
        <div className="flex border-b border-gray-200 mb-8 overflow-x-auto">
          <button 
            onClick={() => setActiveTab('batches')}
            className={`pb-4 px-6 font-medium text-sm transition-colors relative flex items-center gap-2 ${activeTab === 'batches' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Layers size={16} /> Batches
            {activeTab === 'batches' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />}
          </button>

          <button 
            onClick={() => setActiveTab('students')}
            className={`pb-4 px-6 font-medium text-sm transition-colors relative flex items-center gap-2 ${activeTab === 'students' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Users size={16} /> Students
            {activeTab === 'students' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />}
          </button>

          <button 
            onClick={() => setActiveTab('settings')}
            className={`pb-4 px-6 font-medium text-sm transition-colors relative flex items-center gap-2 ${activeTab === 'settings' ? 'text-indigo-600' : 'text-gray-500 hover:text-gray-700'}`}
          >
            <Settings size={16} /> Settings
            {activeTab === 'settings' && <div className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-t-full" />}
          </button>
        </div>

        {/* --- TAB CONTENT: BATCHES (Default) --- */}
        {activeTab === 'batches' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {batches.length === 0 ? (
               <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                  <div className="mx-auto w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-3">
                    <Layers className="text-gray-400" />
                  </div>
                  <h3 className="text-gray-900 font-medium">No Batches Yet</h3>
                  <p className="text-gray-500 text-sm mb-4">Create a batch to start scheduling classes.</p>
                  <button 
                    onClick={() => navigate(`/batches/new?courseId=${id}`)}
                    className="text-indigo-600 font-bold text-sm hover:underline"
                  >
                    + Create First Batch
                  </button>
               </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {batches.map(batch => (
                    <div key={batch.id} className="bg-white rounded-xl shadow-sm border border-gray-100 flex flex-col hover:border-indigo-300 transition-all group">
                        {/* Batch Header */}
                        <div className="p-5 border-b border-gray-50">
                          <div className="flex justify-between items-start mb-2">
                              <div>
                                <h4 className="font-bold text-gray-900 text-lg">{batch.batchId}</h4>
                                <div className="flex items-center gap-1.5 text-xs text-gray-500 mt-1">
                                    <Calendar size={12} /> Starts: {new Date(batch.startDate).toLocaleDateString()}
                                </div>
                              </div>
                              <div className="bg-green-100 text-green-700 p-1.5 rounded-full"><CheckCircle size={16} /></div>
                          </div>
                        </div>

                        {/* Timing Body */}
                        <div className="p-5 flex-1">
                          <p className="text-xs font-bold text-gray-400 uppercase mb-3">Weekly Schedule</p>
                          <div className="space-y-2">
                              {Object.entries(batch.timing).map(([day, time]: any) => (
                                <div key={day} className="flex justify-between text-xs text-gray-600">
                                    <span>{day}</span>
                                    <span className="font-mono font-medium text-indigo-600">{time.startTime} - {time.endTime}</span>
                                </div>
                              ))}
                          </div>
                        </div>

                        {/* Action Footer */}
                        <div className="p-3 bg-gray-50 rounded-b-xl grid grid-cols-1">
                          <button 
                            onClick={() => navigate(`/attendance?courseId=${id}&batchId=${batch.id}`)}
                            className="flex items-center justify-center gap-2 w-full py-2 bg-white border border-gray-200 text-indigo-700 rounded-lg text-sm font-bold hover:bg-indigo-50 transition-colors shadow-sm"
                          >
                            <CalendarCheck size={16} /> Mark Attendance
                          </button>
                        </div>
                    </div>
                  ))}
                  
                  {/* Add New Batch Card */}
                  <button 
                    onClick={() => navigate(`/batches/new?courseId=${id}`)}
                    className="border-2 border-dashed border-gray-200 rounded-xl flex flex-col items-center justify-center text-gray-400 hover:border-indigo-400 hover:text-indigo-600 hover:bg-indigo-50/50 transition-all min-h-[200px]"
                  >
                     <Plus size={32} />
                     <span className="font-bold mt-2">Add New Batch</span>
                  </button>
              </div>
            )}
          </div>
        )}

        {/* --- TAB CONTENT: STUDENTS --- */}
        {activeTab === 'students' && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Filters Header */}
            <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex flex-col sm:flex-row gap-4 justify-between items-center">
               <div className="relative flex-1 max-w-md w-full">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                 <input 
                    className="w-full pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="Search student..."
                    value={studentSearch}
                    onChange={e => setStudentSearch(e.target.value)}
                 />
               </div>
               
               <div className="flex items-center gap-2 w-full sm:w-auto">
                 <Filter size={16} className="text-gray-400" />
                 <select 
                   className="bg-white border border-gray-200 text-gray-700 text-sm rounded-lg p-2 outline-none focus:border-indigo-500 w-full sm:w-auto"
                   value={selectedBatchFilter}
                   onChange={e => setSelectedBatchFilter(e.target.value)}
                 >
                   <option value="All">All Batches</option>
                   {batches.map(b => (
                     <option key={b.id} value={b.id}>{b.batchId}</option>
                   ))}
                 </select>
               </div>
            </div>

            {/* Students Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-gray-500 font-semibold text-xs uppercase border-b border-gray-100">
                  <tr>
                    <th className="p-4">Student</th>
                    <th className="p-4">Batch</th>
                    <th className="p-4">Fee Plan</th>
                    <th className="p-4">Joined</th>
                    <th className="p-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 text-sm">
                  {filteredEnrollments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-12 text-center text-gray-400">
                        <Users size={32} className="mx-auto mb-2 opacity-20" />
                        No students found matching filters.
                      </td>
                    </tr>
                  ) : (
                    filteredEnrollments.map((enrollment) => (
                      <tr key={enrollment.id} className="hover:bg-gray-50 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <Avatar url={enrollment.student?.avatar_url} name={enrollment.student?.name || '?'} />
                            <div>
                               <div className="font-bold text-gray-900">{enrollment.student?.name}</div>
                               <div className="text-xs text-gray-500">{enrollment.student?.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                           <span className="inline-block px-2 py-0.5 rounded text-xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                             {enrollment.batch?.batchId}
                           </span>
                        </td>
                        <td className="p-4 text-gray-600">
                          {enrollment.paymentType === 'OneTime' ? 'One-Time' : 'Installments'}
                        </td>
                        <td className="p-4 text-gray-500">
                          {new Date(enrollment.created_at).toLocaleDateString()}
                        </td>
                        <td className="p-4">
                           <span className={`px-2 py-1 rounded-full text-xs font-bold border ${
                             enrollment.status === 'Active' ? 'bg-green-100 text-green-700 border-green-200' :
                             'bg-gray-100 text-gray-600 border-gray-200'
                           }`}>
                             {enrollment.status}
                           </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* --- TAB CONTENT: SETTINGS (Edit Form) --- */}
        {activeTab === 'settings' && (
           <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-in fade-in slide-in-from-bottom-2 duration-300">
              <div className="mb-6 pb-6 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">Course Configuration</h3>
                <p className="text-gray-500 text-sm">Update basic details and pricing structures.</p>
              </div>

              <form onSubmit={handleUpdateCourse} className="space-y-6 max-w-3xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="md:col-span-2">
                     <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                     <input required className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                   </div>
                   <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                      <select className="w-full p-3 border rounded-lg bg-white" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                        <option value="Science">Science</option>
                        <option value="Commerce">Commerce</option>
                        <option value="Competitive">Competitive</option>
                      </select>
                   </div>
                   <div>
                     <label className="block text-sm font-medium text-gray-700 mb-1">One Time Price ($)</label>
                     <input type="number" required className="w-full p-3 border rounded-lg" value={formData.oneTimePrice} onChange={e => setFormData({...formData, oneTimePrice: e.target.value})} />
                   </div>
                   <div className="md:col-span-2">
                     <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                     <textarea className="w-full p-3 border rounded-lg h-24" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} />
                   </div>
                </div>
                
                {/* EMI Section */}
                <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
                   <div className="flex justify-between items-center mb-4">
                     <h3 className="font-semibold text-gray-800">EMI Plans</h3>
                     <button type="button" onClick={handleAddEmi} className="text-sm text-indigo-600 font-medium">+ Add Plan</button>
                   </div>
                   {formData.emiOptions.map((emi, i) => (
                      <div key={i} className="flex gap-4 items-end mb-3">
                         <input className="flex-1 p-2 border rounded text-sm" placeholder="Label" value={emi.interval} onChange={e => handleEmiChange(i, 'interval', e.target.value)} />
                         <input className="w-24 p-2 border rounded text-sm" placeholder="Price" type="number" value={emi.price} onChange={e => handleEmiChange(i, 'price', e.target.value)} />
                         <button type="button" onClick={() => handleRemoveEmi(i)} className="p-2 text-red-500 bg-white rounded border border-gray-200 hover:bg-red-50"><Trash2 size={16} /></button>
                      </div>
                   ))}
                </div>

                <div className="pt-4 flex justify-end">
                   <button type="submit" className="bg-gray-900 text-white px-8 py-3 rounded-xl font-medium flex items-center gap-2 hover:bg-black transition-colors shadow-lg">
                     <Save size={18} /> Update Configuration
                   </button>
                </div>
              </form>
           </div>
        )}

      </div>
    </div>
  );
};