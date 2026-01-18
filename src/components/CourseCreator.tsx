import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Trash2, Save, ArrowLeft } from 'lucide-react';

export const CourseCreator = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Check if we are editing
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [course, setCourse] = useState({
    name: '',
    description: '',
    category: '',
    oneTimePrice: '',
    emiOptions: [] as Array<{ interval: string; price: string; intervalGap: string }>
  });

  // Fetch data if editing
  useEffect(() => {
    if (isEditing && id) {
      const fetchCourse = async () => {
        const { data } = await supabase.from('courses').select('*').eq('id', id).single();
        if (data) {
          setCourse({
            name: data.name,
            description: data.description,
            category: data.category,
            oneTimePrice: data.oneTimePrice.toString(),
            // Map JSON back to UI state (ensure numeric strings)
            emiOptions: data.emiOptions.map((e: any) => ({
              interval: e.interval,
              price: e.price.toString(),
              intervalGap: e.intervalGap.toString()
            }))
          });
        }
      };
      fetchCourse();
    }
  }, [id, isEditing]);

  // --- Handlers (Same as before) ---
  const addEmiOption = () => {
    setCourse({ ...course, emiOptions: [...course.emiOptions, { interval: '', price: '', intervalGap: '30' }] });
  };

  const removeEmiOption = (index: number) => {
    const newEmis = [...course.emiOptions];
    newEmis.splice(index, 1);
    setCourse({ ...course, emiOptions: newEmis });
  };

  const handleEmiChange = (index: number, field: string, value: string) => {
    const newEmis = [...course.emiOptions];
    // @ts-ignore
    newEmis[index][field] = value;
    setCourse({ ...course, emiOptions: newEmis });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        name: course.name,
        description: course.description,
        category: course.category,
        oneTimePrice: parseFloat(course.oneTimePrice),
        emiOptions: course.emiOptions.map(e => ({
          interval: e.interval,
          price: parseFloat(e.price),
          intervalGap: parseInt(e.intervalGap)
        }))
      };

      let error;
      if (isEditing) {
        const { error: updateError } = await supabase.from('courses').update(payload).eq('id', id);
        error = updateError;
      } else {
        const { error: insertError } = await supabase.from('courses').insert(payload);
        error = insertError;
      }

      if (error) throw error;
      navigate('/courses'); // Go back to list
      
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 md:p-12 bg-gray-50 min-h-screen">
      <div className="max-w-3xl mx-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <div className="flex items-center gap-3 mb-6 pb-6 border-b border-gray-100">
          <button onClick={() => navigate(-1)} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{isEditing ? 'Edit Course' : 'Create New Course'}</h2>
            <p className="text-sm text-gray-500">Define course details and payment structures.</p>
          </div>
        </div>
        
        {/* Same Form as before... */}
        <form onSubmit={handleSubmit} className="space-y-6">
           {/* Copy the form fields from the previous CourseCreator.tsx here */}
           {/* ...Inputs for Name, Category, Price... */}
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Course Name</label>
                <input required className="w-full p-3 border rounded-lg" value={course.name} onChange={e => setCourse({...course, name: e.target.value})} />
              </div>
              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                 <select className="w-full p-3 border rounded-lg bg-white" value={course.category} onChange={e => setCourse({...course, category: e.target.value})}>
                   <option value="">Select</option>
                   <option value="Science">Science</option>
                   <option value="Commerce">Commerce</option>
                   <option value="Competitive">Competitive</option>
                 </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
                <input required type="number" className="w-full p-3 border rounded-lg" value={course.oneTimePrice} onChange={e => setCourse({...course, oneTimePrice: e.target.value})} />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea className="w-full p-3 border rounded-lg h-24" value={course.description} onChange={e => setCourse({...course, description: e.target.value})} />
              </div>
           </div>

           {/* EMI Section */}
           <div className="bg-gray-50 p-6 rounded-xl border border-gray-200">
             <div className="flex justify-between items-center mb-4">
               <h3 className="font-semibold text-gray-800">EMI Options</h3>
               <button type="button" onClick={addEmiOption} className="text-sm flex items-center gap-1 text-blue-600 font-medium">+ Add</button>
             </div>
             <div className="space-y-3">
               {course.emiOptions.map((emi, index) => (
                 <div key={index} className="flex gap-4 items-end">
                   <input className="flex-1 p-2 border rounded" placeholder="Label" value={emi.interval} onChange={e => handleEmiChange(index, 'interval', e.target.value)} />
                   <input className="w-24 p-2 border rounded" placeholder="Price" type="number" value={emi.price} onChange={e => handleEmiChange(index, 'price', e.target.value)} />
                   <input className="w-24 p-2 border rounded" placeholder="Gap" type="number" value={emi.intervalGap} onChange={e => handleEmiChange(index, 'intervalGap', e.target.value)} />
                   <button type="button" onClick={() => removeEmiOption(index)} className="p-2 text-red-500"><Trash2 size={18} /></button>
                 </div>
               ))}
             </div>
           </div>

           <button type="submit" disabled={loading} className="w-full py-3 bg-gray-900 text-white rounded-xl font-medium flex justify-center items-center gap-2">
             {loading ? 'Saving...' : <><Save size={18} /> {isEditing ? 'Update Course' : 'Save Course'}</>}
           </button>
        </form>
      </div>
    </div>
  );
};