import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase'; // Ensure this points to your supabase client config
import { EnrollmentForm } from '../components/EnrollmentForm';
import { enrollStudent } from '../services/enrollmentService';
import { User, Course, Batch } from '../types';
import { Loader2, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom'; // Assuming you are using react-router

export const EnrollmentPage = () => {
  const navigate = useNavigate();

  // --- State for Data ---
  const [users, setUsers] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [batches, setBatches] = useState<Batch[]>([]);
  
  // --- State for UI ---
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // --- 1. Fetch Initial Data (Users, Courses, Batches) ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        // Fetch Users (Students)
        const { data: userData, error: userError } = await supabase
          .from('users') // Make sure table name matches your Supabase (case sensitive?)
          .select('id, name, email, phone_no, dob, gender, address, avatar_url');
        
        if (userError) throw userError;

        // Fetch Courses
        const { data: courseData, error: courseError } = await supabase
          .from('courses')
          .select('*');

        if (courseError) throw courseError;

        // Fetch Batches
        const { data: batchData, error: batchError } = await supabase
          .from('batch')
          .select('*');

        if (batchError) throw batchError;

        // Update State
        setUsers(userData as unknown as User[]);
        setCourses(courseData as Course[]);
        setBatches(batchData as Batch[]);

      } catch (err: any) {
        console.error('Data Fetch Error:', err);
        setError(err.message || 'Failed to load enrollment data.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // --- 2. Handle Form Submission ---
  const handleEnrollmentSubmit = async (formData: any) => {
    setError(null);
    setSubmitting(true);

    try {
      // Call the service function to insert Enrollment + Payments
      await enrollStudent(formData);
      
      // Success Feedback
      alert(`Success! Student enrolled in course.`);
      navigate('/dashboard'); // Redirect back to dashboard

    } catch (err: any) {
      console.error('Enrollment Error:', err);
      setError(err.message || 'Enrollment failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // --- 3. Render Views ---

  // Loading State
  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <p className="text-gray-500 font-medium">Loading Coaching Data...</p>
        </div>
      </div>
    );
  }

  // Error State
  if (error && !users.length) {
    return (
      <div className="p-8 flex justify-center">
        <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-2 border border-red-200">
           <AlertCircle size={20} />
           <span>Error: {error}</span>
           <button onClick={() => window.location.reload()} className="underline font-bold ml-2">Retry</button>
        </div>
      </div>
    );
  }

  // Main Form View
  return (
    <div className="min-h-screen bg-gray-50/50 p-6 md:p-12">
      {/* Optional: Breadcrumb or Back Button */}
      <button 
        onClick={() => navigate(-1)} 
        className="mb-6 text-gray-500 hover:text-gray-800 text-sm font-medium flex items-center gap-1 transition-colors"
      >
        ← Back to Dashboard
      </button>

      {/* Error Message specific to submission */}
      {error && (
        <div className="max-w-4xl mx-auto mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
           <AlertCircle size={18} />
           {error}
        </div>
      )}

      {/* The Form Component */}
      <div className={submitting ? 'opacity-50 pointer-events-none transition-opacity' : ''}>
        <EnrollmentForm 
          users={users} 
          courses={courses} 
          batches={batches} 
          onSubmit={handleEnrollmentSubmit}
          onCancel={() => navigate('/dashboard')}
        />
      </div>

      {/* Saving Overlay */}
      {submitting && (
        <div className="fixed inset-0 bg-white/50 backdrop-blur-sm z-50 flex items-center justify-center">
           <div className="bg-white p-6 rounded-xl shadow-2xl flex flex-col items-center gap-3 border border-gray-100">
              <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
              <div className="text-gray-800 font-bold">Processing Enrollment...</div>
              <div className="text-gray-400 text-sm">Creating payments & schedules</div>
           </div>
        </div>
      )}
    </div>
  );
};