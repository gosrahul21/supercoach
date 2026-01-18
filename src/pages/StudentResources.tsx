import { useEffect, useState } from 'react';

import { 
  FileText, Video, Download, ChevronRight, 
  BookOpen, ArrowLeft, ExternalLink, Folder 
} from 'lucide-react';
import { supabase } from '../lib/supabase';

export const StudentResources = () => {
  const [loading, setLoading] = useState(true);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [resources, setResources] = useState<any[]>([]);

  // 1. Fetch Student's Enrolled Courses
  useEffect(() => {
    const fetchCourses = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      
      const { data } = await supabase
        .from('courseEnrollment')
        .select('course:courseId(id, name, category, description)')
        .eq('userId', user.id)
        .eq('status', 'Active');

      setEnrollments(data || []);
      setLoading(false);
    };
    fetchCourses();
  }, []);

  // 2. Fetch Resources when a Course is selected
  useEffect(() => {
    if (!selectedCourseId) return;

    const fetchResources = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('resources')
        .select('*')
        .eq('courseId', selectedCourseId)
        .order('created_at', { ascending: false });

      setResources(data || []);
      setLoading(false);
    };
    fetchResources();
  }, [selectedCourseId]);

  // --- Render Helper: Resource Icon ---
  const getIcon = (type: string) => {
    if (type === 'Video') return <Video className="text-red-500" size={24} />;
    if (type === 'Link') return <ExternalLink className="text-blue-500" size={24} />;
    return <FileText className="text-orange-500" size={24} />;
  };

  if (loading && !selectedCourseId && enrollments.length === 0) {
    return <div className="p-10 text-center text-gray-500">Loading your library...</div>;
  }

  // VIEW 1: RESOURCE LIST (Inside a specific course)
  if (selectedCourseId) {
    const activeCourse = enrollments.find(e => e.course.id === selectedCourseId)?.course;

    return (
      <div className="space-y-6 animate-in slide-in-from-right-4 duration-300">
        <button 
          onClick={() => setSelectedCourseId(null)}
          className="flex items-center text-gray-500 hover:text-indigo-600 transition-colors font-medium text-sm"
        >
          <ArrowLeft size={16} className="mr-1" /> Back to My Courses
        </button>

        <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-lg shadow-indigo-200">
          <h1 className="text-2xl font-bold">{activeCourse?.name}</h1>
          <p className="text-indigo-100 opacity-90">{activeCourse?.category} • Study Materials</p>
        </div>

        {resources.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-gray-200 text-gray-400">
            <Folder size={48} className="mx-auto mb-3 opacity-20" />
            <p>No resources uploaded for this course yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {resources.map((resource) => (
              <div key={resource.id} className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm flex items-center justify-between hover:border-indigo-200 transition-all group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                    {getIcon(resource.file_type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{resource.title}</h3>
                    <p className="text-xs text-gray-500 line-clamp-1">{resource.description || 'No description'}</p>
                  </div>
                </div>
                
                <a 
                  href={resource.file_url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-indigo-600 hover:text-white transition-colors"
                >
                  {resource.file_type === 'Link' ? 'Open' : 'Download'} 
                  {resource.file_type !== 'Link' && <Download size={16} />}
                </a>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // VIEW 2: COURSE GRID (Selection Screen)
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">My Library</h1>
        <p className="text-gray-500">Select a course to view study materials.</p>
      </div>

      {enrollments.length === 0 ? (
        <div className="p-10 bg-gray-50 rounded-xl text-center text-gray-400">
          You are not enrolled in any courses yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {enrollments.map((item) => (
            <div 
              key={item.course.id}
              onClick={() => setSelectedCourseId(item.course.id)}
              className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm cursor-pointer hover:shadow-md hover:border-indigo-200 transition-all group"
            >
              <div className="flex justify-between items-start mb-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <div className="bg-gray-100 p-1.5 rounded-full text-gray-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                  <ChevronRight size={16} />
                </div>
              </div>
              
              <h3 className="font-bold text-lg text-gray-900 mb-1 group-hover:text-indigo-700 transition-colors">
                {item.course.name}
              </h3>
              <p className="text-sm text-gray-500">{item.course.category}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};