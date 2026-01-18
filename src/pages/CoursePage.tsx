import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Course } from '../types';
import { Plus, Calendar, Loader2, Layers, Trash2, Settings, Users } from 'lucide-react';

// Extend the type locally to include the count return from Supabase
interface CourseWithStats extends Course {
  courseEnrollment: { count: number }[];
}

export const CoursesPage = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<CourseWithStats[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch Courses
  const fetchCourses = async () => {
    try {
      setLoading(true);
      // We explicitly ask for the count of courseEnrollment
      const { data, error } = await supabase
        .from('courses')
        .select('*, courseEnrollment(count)') 
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      
      // Supabase returns the relation as an array of objects, e.g., [{ count: 5 }]
      setCourses(data as any || []);
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
  }, []);

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure? This will delete all batches and enrollments linked to this course.')) return;
    
    const { error } = await supabase.from('courses').delete().eq('id', id);
    if (!error) fetchCourses(); // Refresh list
  };

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Course Management</h1>
          <p className="text-gray-500 text-sm">Create courses, set pricing, and schedule batches.</p>
        </div>
        <button 
          onClick={() => navigate('/courses/new')} 
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl font-medium shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2"
        >
          <Plus size={18} /> Add New Course
        </button>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="animate-spin text-indigo-600" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Empty State */}
          {courses.length === 0 && (
            <div className="col-span-full bg-white p-12 rounded-2xl border border-dashed border-gray-300 text-center">
              <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
                <Layers size={32} />
              </div>
              <h3 className="text-lg font-bold text-gray-900">No Courses Found</h3>
              <p className="text-gray-500 mb-6">Get started by creating your first course structure.</p>
              <button onClick={() => navigate('/courses/new')} className="text-indigo-600 font-semibold hover:underline">Create Course</button>
            </div>
          )}

          {/* Course Cards */}
          {courses.map((course) => {
            // Safe access to count
            const studentCount = course.courseEnrollment?.[0]?.count || 0;

            return (
              <div key={course.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full group">
                {/* Card Header */}
                <div className="h-32 bg-gray-900 p-6 relative flex flex-col justify-between">
                   <div className="absolute top-0 right-0 p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => handleDelete(course.id)}
                        className="p-2 bg-white/20 hover:bg-red-500 hover:text-white text-white rounded-lg backdrop-blur-sm transition-colors"
                        title="Delete Course"
                      >
                        <Trash2 size={16} />
                      </button>
                   </div>
                   <span className="self-start text-xs font-bold bg-indigo-500 px-2 py-0.5 rounded text-white uppercase tracking-wide">
                     {course.category}
                   </span>
                   <h3 className="text-white text-xl font-bold line-clamp-1">{course.name}</h3>
                </div>
                
                {/* Card Body */}
                <div className="p-6 flex-1 flex flex-col">
                  <p className="text-gray-500 text-sm mb-6 line-clamp-2 h-10">{course.description}</p>
                  
                  <div className="mt-auto space-y-3">
                     {/* --- ADDED: Student Count Badge --- */}
                     <div className="flex items-center gap-2 mb-2">
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 bg-gray-100 px-2.5 py-1 rounded-full border border-gray-200">
                           <Users size={12} />
                           <span>{studentCount} Students Enrolled</span>
                        </div>
                     </div>

                     {/* Pricing Info */}
                     <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Price</span>
                        <span className="font-bold text-gray-900">${course.oneTimePrice}</span>
                     </div>
                     <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">EMI Options</span>
                        <span className="font-medium text-gray-900">{course.emiOptions?.length || 0} Plans</span>
                     </div>
                  </div>
                </div>

                {/* Action Footer */}
                <div className="p-4 bg-gray-50 border-t border-gray-100 grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => navigate(`/courses/${course.id}`)} 
                    className="col-span-2 flex items-center justify-center gap-2 py-2.5 text-sm font-bold text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-100 hover:text-indigo-600 transition-colors shadow-sm"
                  >
                    <Settings size={16} /> Manage Course & Batches
                  </button>
                   <button 
                     onClick={() => navigate(`/batches/new?courseId=${course.id}`)}
                     className="col-span-2 md:col-span-2 flex items-center justify-center gap-2 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-lg hover:bg-indigo-100 transition-colors"
                   >
                     <Calendar size={16} /> + Batch
                   </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};