import React, { useState, useMemo } from 'react';
import { User, Course, Batch } from '../types';
import { CreditCard } from 'lucide-react'; // Removed unused icons
import { SearchableSelect } from './ui/SearchableSelect';
import { useNavigate } from 'react-router-dom';

interface EnrollmentProps {
  users: User[];
  courses: Course[];
  batches: Batch[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

export const EnrollmentForm = ({ users, courses, batches, onSubmit, onCancel }: EnrollmentProps) => {
  const navigate = useNavigate();

  // --- Form State ---
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedBatchId, setSelectedBatchId] = useState<string>('');
  const [paymentType, setPaymentType] = useState<'OneTime' | 'EMI'>('OneTime');
  
  // --- TRANSFORM DATA FOR SEARCHABLE SELECT ---
  const userOptions = useMemo(() => users.map(u => ({
    id: u.id,
    title: u.name,
    subtitle: u.email,
    image: u.avatar_url,
    detail: u.phone_no || 'No Phone',
    type: 'user' as const
  })), [users]);

  const courseOptions = useMemo(() => courses.map(c => ({
    id: c.id,
    title: c.name,
    subtitle: c.category,
    detail: `$${c.oneTimePrice}`,
    type: 'course' as const,
    image: c.image // Optional if you have course images
  })), [courses]);

  // --- Derived State ---
  const availableBatches = useMemo(() => 
    batches.filter(b => b.courseId === selectedCourseId),
  [batches, selectedCourseId]);

  const selectedCourse = useMemo(() => 
    courses.find(c => c.id === selectedCourseId),
  [courses, selectedCourseId]);

  const paymentSummary = useMemo(() => {
    if (!selectedCourse) return null;
    
    if (paymentType === 'OneTime') {
      return {
        total: selectedCourse.oneTimePrice,
        schedule: [{ label: 'One-time Payment', amount: selectedCourse.oneTimePrice, dueDate: new Date().toISOString().split('T')[0] }]
      };
    } else {
      const total = selectedCourse.emiOptions.reduce((sum, opt) => sum + opt.price, 0);
      return { 
         total, 
         schedule: selectedCourse.emiOptions.map(opt => ({ label: opt.interval, amount: opt.price, dueDate: new Date().toISOString().split('T')[0] }))
      };
    }
  }, [selectedCourse, paymentType]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(!selectedUserId || !selectedBatchId) return;
    onSubmit({
      userId: selectedUserId,
      courseId: selectedCourseId,
      batchId: selectedBatchId,
      paymentType,
      schedule: paymentSummary?.schedule 
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl max-w-5xl mx-auto overflow-hidden border border-gray-100 flex flex-col md:flex-row h-full md:h-auto">
      
      {/* LEFT SIDE: INPUTS */}
      <div className="flex-1 p-8">
        <div className="mb-8">
           <h2 className="text-2xl font-bold text-gray-900">New Enrollment</h2>
           <p className="text-gray-500">Search for a student and assign a course.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* 1. Custom User Search */}
          <div>
            <SearchableSelect 
              label="Select Student"
              placeholder="Search by Name, Email or Phone..."
              options={userOptions as any}
              value={selectedUserId}
              onChange={setSelectedUserId}
            />
            <div className="text-right mt-1.5">
               <button 
                 type="button" 
                 onClick={() => navigate('/students/new')} // Assuming this is your Add Student route
                 className="text-xs text-indigo-600 font-semibold hover:underline"
               >
                 + Add New Student
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 2. Custom Course Search */}
            <SearchableSelect 
              label="Select Course"
              placeholder="Search course..."
              options={courseOptions}
              value={selectedCourseId}
              onChange={(val) => {
                setSelectedCourseId(val);
                setSelectedBatchId('');
              }}
            />

            {/* 3. Batch Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Select Batch</label>
              <select 
                className="w-full p-3 border border-gray-200 rounded-xl bg-white focus:ring-2 focus:ring-indigo-500 outline-none transition-all disabled:bg-gray-50 disabled:text-gray-400"
                value={selectedBatchId}
                onChange={(e) => setSelectedBatchId(e.target.value)}
                disabled={!selectedCourseId}
                required
              >
                <option value="">-- Choose Batch --</option>
                {availableBatches.map(b => (
                  <option key={b.id} value={b.id}>
                    {b.batchId} (Starts: {b.startDate})
                  </option>
                ))}
              </select>
              
              {/* --- NEW ADD BATCH BUTTON --- */}
              <div className="text-right mt-1.5">
                 <button 
                   type="button" 
                   disabled={!selectedCourseId}
                   onClick={() => navigate(`/batches/new?courseId=${selectedCourseId}`)}
                   className="text-xs text-indigo-600 font-semibold hover:underline disabled:text-gray-400 disabled:no-underline disabled:cursor-not-allowed"
                 >
                   + Create New Batch
                 </button>
              </div>
            </div>
          </div>

          {/* 4. Payment Type Toggle */}
          {selectedCourse && (
            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 animate-in slide-in-from-top-4 duration-300">
               <label className="block text-sm font-medium text-gray-700 mb-3">Payment Plan</label>
               <div className="flex gap-4">
                  <label className={`flex-1 cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${paymentType === 'OneTime' ? 'border-indigo-600 bg-white shadow-sm ring-1 ring-indigo-600' : 'border-gray-200 hover:border-gray-300'}`}>
                     <input type="radio" className="hidden" checked={paymentType === 'OneTime'} onChange={() => setPaymentType('OneTime')} />
                     <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentType === 'OneTime' ? 'border-indigo-600' : 'border-gray-300'}`}>
                        {paymentType === 'OneTime' && <div className="w-2 h-2 bg-indigo-600 rounded-full" />}
                     </div>
                     <span className="font-semibold text-gray-900 text-sm">One-Time</span>
                  </label>
                  
                  {selectedCourse.emiOptions.length > 0 && (
                     <label className={`flex-1 cursor-pointer border rounded-lg p-3 flex items-center gap-3 transition-all ${paymentType === 'EMI' ? 'border-indigo-600 bg-white shadow-sm ring-1 ring-indigo-600' : 'border-gray-200 hover:border-gray-300'}`}>
                        <input type="radio" className="hidden" checked={paymentType === 'EMI'} onChange={() => setPaymentType('EMI')} />
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${paymentType === 'EMI' ? 'border-indigo-600' : 'border-gray-300'}`}>
                           {paymentType === 'EMI' && <div className="w-2 h-2 bg-indigo-600 rounded-full" />}
                        </div>
                        <span className="font-semibold text-gray-900 text-sm">Installments</span>
                     </label>
                  )}
               </div>
            </div>
          )}

          <div className="pt-4 flex gap-3">
             <button type="button" onClick={onCancel} className="flex-1 py-3 text-gray-700 font-semibold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all">Cancel</button>
             <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex justify-center items-center gap-2">
                Confirm Enrollment
             </button>
          </div>
        </form>
      </div>

      {/* RIGHT SIDE: SUMMARY */}
      <div className="hidden md:block w-80 bg-gray-50 border-l border-gray-100 p-8">
          <h3 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
             <CreditCard size={18} /> Summary
           </h3>
           
           {!selectedCourse ? (
             <div className="text-center py-10 text-gray-400 text-sm">
               Select details to view breakdown.
             </div>
           ) : (
             <div className="space-y-6">
                <div>
                   <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Course</span>
                   <div className="font-semibold text-gray-900 mt-1">{selectedCourse.name}</div>
                   <div className="text-xs text-indigo-600 font-medium bg-indigo-50 inline-block px-2 py-0.5 rounded mt-1">{selectedCourse.category}</div>
                </div>

                <div>
                   <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Total Fees</span>
                   <div className="text-2xl font-bold text-gray-900 mt-1">${paymentSummary?.total}</div>
                </div>

                <div className="space-y-3 pt-4 border-t border-gray-200">
                   {paymentSummary?.schedule.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-center text-sm">
                         <span className="text-gray-500">{item.label}</span>
                         <span className="font-medium text-gray-900">${item.amount}</span>
                      </div>
                   ))}
                </div>
             </div>
           )}
      </div>
    </div>
  );
};