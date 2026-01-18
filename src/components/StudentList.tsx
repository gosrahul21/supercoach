import { useState, useEffect } from 'react';
import { Search, MoreHorizontal, Phone, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';
import Avatar from './ui/Avatar';

export const StudentList = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Fetch user details joined with enrollment info
    const fetchStudents = async () => {
      const { data } = await supabase
        .from('courseEnrollment')
        .select(`
          id,
          batch:batchId(batchId),
          course:courseId(name),
          user:userId(name, email, phone_no, avatar_url, id)
        `);
      
      if (data) setStudents(data);
    };
    fetchStudents();
  }, []);

  const filtered = students.filter(s => 
    s.user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    s.batch.batchId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header & Filter */}
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h3 className="font-bold text-gray-800 text-lg">Enrolled Students</h3>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            className="pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none w-64"
            placeholder="Search name or batch..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50 text-gray-500 font-medium text-xs uppercase tracking-wider">
            <tr>
              <th className="p-4">Student Name</th>
              <th className="p-4">Contact</th>
              <th className="p-4">Course / Batch</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="p-4">
                  <div className="flex items-center gap-3">
                    <Avatar url={item.user.avatar_url} name={item.user.name}/>
                    <div>
                      <div className="font-semibold text-gray-900">{item.user.name}</div>
                      <div className="text-xs text-gray-400">ID: {item.user.id.slice(0, 8)}...</div>
                    </div>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex flex-col gap-1 text-sm text-gray-600">
                    <div className="flex items-center gap-2"><Mail size={14} className="text-gray-400"/> {item.user.email}</div>
                    <div className="flex items-center gap-2"><Phone size={14} className="text-gray-400"/> {item.user.phoneNo}</div>
                  </div>
                </td>
                <td className="p-4">
                   <div className="text-sm font-medium text-gray-800">{item.course.name}</div>
                   <span className="inline-block mt-1 px-2 py-0.5 rounded text-xs bg-blue-50 text-blue-700 border border-blue-100">
                     {item.batch.batchId}
                   </span>
                </td>
                <td className="p-4 text-right">
                  <button className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors">
                    <MoreHorizontal size={20} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};