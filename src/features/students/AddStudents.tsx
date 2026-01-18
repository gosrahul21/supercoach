import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ChevronDown,} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';

export default function AddStudent() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    class_name: '',
    parent_phone: '',
    monthly_fee: ''
  });

  // Autocomplete State
  const [existingClasses, setExistingClasses] = useState<any>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const wrapperRef = useRef<any>(null);

  // 1. Fetch unique classes from existing students on load
  useEffect(() => {
    const fetchClasses = async () => {
      // Get all students to find unique class/fee combos
      // (In a huge app, we'd make a separate 'classes' table, but this works for V1)
      const { data } = await supabase
        .from('students')
        .select('class_name, monthly_fee')
        .neq('class_name', null);

      if (data) {
        // Remove duplicates using a Map
        const unique = [];
        const map = new Map();
        for (const item of data) {
          if (!map.has(item.class_name)) {
            map.set(item.class_name, true);
            unique.push(item);
          }
        }
        setExistingClasses(unique);
      }
    };
    fetchClasses();

    // Click outside listener to close dropdown
    function handleClickOutside(event: { target: any; }) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // 2. Handle Class Selection
  const selectClass = (cls: any) => {
    setFormData({
      ...formData,
      class_name: cls.class_name,
      monthly_fee: cls.monthly_fee // <--- AUTO FILL FEE
    });
    setShowSuggestions(false);
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!formData.name || !formData.monthly_fee) return alert("Name and Fee are required");
    
    setLoading(true);
    const { error } = await supabase.from('students').insert([formData]);
    setLoading(false);

    if (error) {
      alert('Error adding student');
    } else {
      navigate('/students');
    }
  };

  // Filter suggestions based on what user types
  const filteredClasses = existingClasses.filter((c: any) => 
    c.class_name?.toLowerCase().includes(formData.class_name.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full bg-surface">
      {/* Header */}
      <div className="flex items-center p-4 border-b border-gray-100">
        <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-slate-500">
          <ArrowLeft size={24} />
        </button>
        <h1 className="text-xl font-bold ml-2 text-slate-800">New Student</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-5 flex-1 overflow-y-auto">
        <Input 
          label="Student Name *" 
          placeholder="e.g. Rahul Kumar"
          value={formData.name}
          onChange={(e: any) => setFormData({...formData, name: e.target.value})}
        />
        
        <div className="flex flex-col md:flex-row md:space-x-4 space-y-4 md:space-y-0 mb-4">
          
          {/* SMART CLASS SEARCH */}
          <div className="w-full md:w-1/2 relative" ref={wrapperRef}>
            <label className="text-sm font-medium text-slate-600 mb-1 block">Class</label>
            <div className="relative">
              <input 
                className="w-full p-3 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-slate-900"
                placeholder="Search or type new..."
                value={formData.class_name}
                onFocus={() => setShowSuggestions(true)}
                onChange={e => {
                  setFormData({...formData, class_name: e.target.value});
                  setShowSuggestions(true);
                }}
              />
              {/* Dropdown Icon */}
              <div className="absolute right-3 top-3.5 text-slate-400 pointer-events-none">
                <ChevronDown size={16} />
              </div>
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && filteredClasses.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-48 overflow-y-auto">
                <div className="p-2 text-xs text-slate-400 uppercase font-bold tracking-wider bg-slate-50">
                  Select Existing Class
                </div>
                {filteredClasses.map((c: any, idx: number) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectClass(c)}
                    className="w-full text-left px-4 py-3 hover:bg-blue-50 flex justify-between items-center group transition-colors border-b border-slate-50 last:border-0"
                  >
                    <span className="font-medium text-slate-700">{c.class_name}</span>
                    <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded group-hover:bg-white">
                      ₹{c.monthly_fee}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* FEE INPUT (Auto-filled but editable) */}
          <div className="w-full md:w-1/2">
             <Input 
              label="Monthly Fee (₹) *" 
              type="number"
              placeholder="0"
              value={formData.monthly_fee}
              onChange={(e: any) => setFormData({...formData, monthly_fee: e.target.value})}
            />
          </div>
        </div>

        <Input 
          label="Parent Phone (WhatsApp)" 
          type="tel"
          placeholder="9876543210"
          value={formData.parent_phone}
          onChange={(e: any) => setFormData({...formData, parent_phone: e.target.value})}
        />

        <div className="mt-8">
          <Button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Student'}
          </Button>
        </div>
      </form>
    </div>
  );
}