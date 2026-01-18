import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { 
  User, 
  Mail, 
  Phone, 
  Calendar, 
  MapPin, 
  Save, 
  ArrowLeft, 
  Upload, 
  Shield, 
  Users 
} from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

export const AddStudentPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  
  // Form State matching your Schema
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phoneNo: '',
    gender: 'Male',
    dob: '',
    address: '',
    // Extra fields often needed for Coaching Centres (add these to DB if desired)
    parentName: '',
    parentPhone: '',
    schoolName: ''
  });

  const [uploading, setUploading] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  // 1. Handle File Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    setAvatarFile(file);
    // Create a local preview URL
    setAvatarUrl(URL.createObjectURL(file));
  };

  // 2. Upload Logic (Called inside handleSubmit)
  const uploadAvatar = async () => {
    if (!avatarFile) return null;
    
    const fileExt = avatarFile.name.split('.').pop();
    const fileName = `${Date.now()}.${fileExt}`;
    const filePath = `student-profiles/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars') // Ensure bucket name matches Supabase
      .upload(filePath, avatarFile);

    if (uploadError) throw uploadError;

    // Get Public URL
    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return data.publicUrl;
  };

  // const handleSubmit = async (e: React.FormEvent) => {
  //   e.preventDefault();
  //   setLoading(true);
  
  //   try {
  
  //     // C. Create Student Profile (Linked to the NEW Auth ID)
  //     // Note: We use the MAIN 'supabase' client here because it has Admin privileges 
  //     // to write to the students table.
  //     const { error: profileError } = await supabase
  //       .from('students')
  //       .insert([{
  //         id: authData.user.id, // <--- CRITICAL: LINKING THE IDS
  //         name: formData.name,
  //         email: formData.email,
  //         phone_no: formData.phoneNo,
  //         // ... other fields
  //       }]);
  
  //     if (profileError) throw profileError;
  
  //     alert(`Student Created! Login: ${formData.email} | Pass: tempPassword123!`);
  //     navigate('/students');
  
  //   } catch (err: any) {
  //     alert("Error: " + err.message);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // A. Upload Image First
      let finalAvatarUrl = null;
        // A. Create a Temporary Client (This prevents logging YOU out)
        const tempSupabase = createClient(
          import.meta.env.VITE_SUPABASE_URL,
          import.meta.env.VITE_SUPABASE_ANON_KEY
        );
      // B. Sign Up the Student (Creates entry in auth.users)
      const { data: authData, error: authError } = await tempSupabase.auth.signUp({
        email: formData.email,
        password: 'tempPassword123!', // You can generate this or make it a form field
        options: {
          data: { full_name: formData.name } // Metadata
        }
      });
  
      if (authError) throw authError;
      if (!authData.user) throw new Error("Failed to create auth user");

            
      if (avatarFile) {
        setUploading(true);
        finalAvatarUrl = await uploadAvatar();
        setUploading(false);
      }
      console.log({authData});

      // B. Save Student Data
      const { error } = await supabase.from('users').insert([{
        userId: authData.user.id,
        name: formData.name,
        email: formData.email,
        phone_no: formData.phoneNo,
        gender: formData.gender,
        dob: formData.dob,
        address: formData.address,
        avatar_url: finalAvatarUrl, // <--- SAVING THE URL HERE
        status: 'Active'
      }]);

      if (error) throw error;
      alert('Student Registered Successfully!');
      navigate('/students'); 
      
    } catch (err: any) {
      console.error(err);
      alert('Error: ' + err.message);
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6 md:p-12">
      <div className="max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="p-2 hover:bg-white rounded-lg transition-colors text-gray-500"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">New Admission</h1>
            <p className="text-gray-500 text-sm">Register a new student into the system.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Profile & Account */}
          <div className="space-y-6">
            

            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 text-center">
            <div className="w-24 h-24 bg-gray-100 rounded-full mx-auto mb-4 flex items-center justify-center overflow-hidden border-2 border-dashed border-gray-300 relative">
                {avatarUrl ? (
                <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                <User size={32} className="text-gray-400" />
                )}
            </div>
      
            <label className="cursor-pointer text-sm font-semibold text-indigo-600 hover:text-indigo-700 flex items-center justify-center gap-2 mx-auto">
                <Upload size={14} /> 
                {uploading ? 'Uploading...' : 'Upload Photo'}
                <input 
                type="file" 
                accept="image/*" 
                onChange={handleFileChange} 
                className="hidden" 
                />
            </label>
            <p className="text-xs text-gray-400 mt-2">Allowed *.jpeg, *.jpg, *.png, max 2MB</p>
            </div>

            {/* Account Info */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Shield size={18} className="text-indigo-600" /> Account
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Email (Login ID)</label>
                  <div className="relative mt-1">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      required
                      type="email" 
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full pl-9 p-2.5 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" 
                      placeholder="student@example.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-500 uppercase">Default Password</label>
                  <input 
                    disabled 
                    value="CoachSync@123" 
                    className="w-full p-2.5 mt-1 bg-gray-100 border border-gray-200 rounded-lg text-sm text-gray-500 cursor-not-allowed font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Personal Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                <User size={18} className="text-indigo-600" /> Personal Information
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input 
                    required
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    placeholder="e.g. Rahul Kumar"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      type="date" 
                      name="dob"
                      value={formData.dob}
                      onChange={handleChange}
                      className="w-full pl-9 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none text-gray-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                  <select 
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                      name="phoneNo"
                      value={formData.phoneNo}
                      onChange={handleChange}
                      className="w-full pl-9 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                      placeholder="+91 98765 43210"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Residential Address</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 text-gray-400" size={16} />
                    <textarea 
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={3}
                      className="w-full pl-9 p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                      placeholder="Street, City, Zip Code"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Optional: Guardian Info */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
               <h3 className="font-bold text-gray-800 mb-6 flex items-center gap-2">
                 <Users size={18} className="text-indigo-600" /> Parent / Guardian Details
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Parent Name</label>
                    <input 
                      name="parentName"
                      value={formData.parentName}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    />
                 </div>
                 <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Parent Phone</label>
                    <input 
                      name="parentPhone"
                      value={formData.parentPhone}
                      onChange={handleChange}
                      className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none" 
                    />
                 </div>
               </div>
            </div>

            {/* Submit Actions */}
            <div className="flex items-center justify-end gap-4 pt-4">
              <button 
                type="button" 
                onClick={() => navigate(-1)}
                className="px-6 py-3 text-gray-700 font-medium hover:bg-gray-100 rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="px-8 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all flex items-center gap-2"
              >
                {loading ? 'Saving...' : <><Save size={18} /> Register Student</>}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};