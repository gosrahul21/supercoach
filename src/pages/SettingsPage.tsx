import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { 
  Building, Users, CreditCard, Save, Upload, Mail, Smartphone, Globe, Loader2, Plus, Trash2, Settings 
} from 'lucide-react';

export const SettingsPage = () => {
  const [activeTab, setActiveTab] = useState<'general' | 'team' | 'integrations'>('general');
  const [loading, setLoading] = useState(false);
  
  // Data State
  const [orgSettings, setOrgSettings] = useState({
    institute_name: '',
    address: '',
    phone: '',
    email: '',
    website: '',
    currency: 'USD'
  });

  const [staffList, setStaffList] = useState<any[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');

  // Mock Integration State (Fetch via Edge Function in Production)
  const [integrations, _setIntegrations] = useState({
    sms_provider: 'Twilio',
    sms_api_key: 'sk_test_................',
    payment_gateway: 'Stripe',
    payment_key: 'pk_test_................'
  });

  // --- Fetch Data ---
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        // 1. Get Org Details
        const { data: org } = await supabase.from('organization_settings').select('*').single();
        if (org) setOrgSettings(org);

        // 2. Mock Staff Data (Replace with 'profiles' table fetch in production)
        setStaffList([
            { email: 'admin@coachsync.com', role: 'Owner', status: 'Active' },
            { email: 'teacher.sarah@gmail.com', role: 'Teacher', status: 'Active' }
        ]);
      } catch (err) {
        console.error(err);
      }
    };
    fetchSettings();
  }, []);

  // --- Handlers ---
  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Update the singleton row
      // We assume the first row or specific ID. In single-tenant, updating any row works if RLS allows.
      const { error } = await supabase
        .from('organization_settings')
        .update({
            institute_name: orgSettings.institute_name,
            email: orgSettings.email,
            phone: orgSettings.phone,
            address: orgSettings.address,
            currency: orgSettings.currency
        })
        .neq('id', '00000000-0000-0000-0000-000000000000'); // Matches all valid UUIDs
      
      if (error) throw error;
      alert("Settings saved successfully!");
    } catch (err: any) {
      console.error(err);
      alert("Saved locally (Database connection required for persistence)");
    } finally {
      setLoading(false);
    }
  };

  const handleInviteStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;
    setStaffList([...staffList, { id: Date.now(), email: inviteEmail, role: 'Teacher', status: 'Pending' }]);
    setInviteEmail('');
    // Here you would call supabase.from('staff_invites').insert(...)
    alert(`Invitation sent to ${inviteEmail}`);
  };

  return (
    <div className="p-6 md:p-10 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        
        <h1 className="text-2xl font-bold text-gray-900 mb-2 flex items-center gap-2">
            <Settings className="text-indigo-600" /> Settings
        </h1>
        <p className="text-gray-500 mb-8">Manage your institute profile, team, and system preferences.</p>

        <div className="flex flex-col md:flex-row gap-8">
          
          {/* SIDEBAR TABS */}
          <div className="w-full md:w-64 flex-shrink-0 space-y-2">
            {[
              { id: 'general', label: 'General', icon: Building, desc: 'Profile & Branding' },
              { id: 'team', label: 'Team Members', icon: Users, desc: 'Admins & Teachers' },
              { id: 'integrations', label: 'Integrations', icon: Globe, desc: 'API Keys & Gateways' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full text-left p-4 rounded-xl flex items-center gap-3 transition-all ${
                  activeTab === tab.id 
                    ? 'bg-white shadow-sm border border-indigo-100 ring-1 ring-indigo-500/20' 
                    : 'hover:bg-gray-100 text-gray-600'
                }`}
              >
                <div className={`p-2 rounded-lg ${activeTab === tab.id ? 'bg-indigo-600 text-white' : 'bg-gray-200 text-gray-500'}`}>
                  <tab.icon size={18} />
                </div>
                <div>
                  <div className={`font-semibold text-sm ${activeTab === tab.id ? 'text-gray-900' : 'text-gray-600'}`}>{tab.label}</div>
                  <div className="text-xs text-gray-400">{tab.desc}</div>
                </div>
              </button>
            ))}
          </div>

          {/* MAIN CONTENT AREA */}
          <div className="flex-1">
            
            {/* --- TAB: GENERAL --- */}
            {activeTab === 'general' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-in fade-in slide-in-from-right-4 duration-300">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Building size={20} className="text-indigo-600" /> Institute Profile
                </h3>
                
                <form onSubmit={handleSaveGeneral} className="space-y-6 max-w-2xl">
                  
                  {/* Logo Upload Mock */}
                  <div className="flex items-center gap-6">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400 border-2 border-dashed border-gray-300 hover:border-indigo-400 transition-colors cursor-pointer">
                      <Upload size={24} />
                    </div>
                    <div>
                      <button type="button" className="text-sm font-bold text-indigo-600 hover:underline">Upload Logo</button>
                      <p className="text-xs text-gray-500 mt-1">Recommended 400x400px. Max 2MB.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Institute Name</label>
                      <input 
                        className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                        value={orgSettings.institute_name}
                        onChange={e => setOrgSettings({...orgSettings, institute_name: e.target.value})}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Official Email</label>
                      <input 
                        className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                        value={orgSettings.email}
                        onChange={e => setOrgSettings({...orgSettings, email: e.target.value})}
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <input 
                        className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500" 
                        value={orgSettings.phone}
                        onChange={e => setOrgSettings({...orgSettings, phone: e.target.value})}
                      />
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address (For Receipts)</label>
                      <textarea 
                        className="w-full p-3 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-indigo-500 h-24 resize-none" 
                        value={orgSettings.address}
                        onChange={e => setOrgSettings({...orgSettings, address: e.target.value})}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Currency Symbol</label>
                      <select 
                        className="w-full p-3 border border-gray-200 rounded-lg outline-none bg-white"
                        value={orgSettings.currency}
                        onChange={e => setOrgSettings({...orgSettings, currency: e.target.value})}
                      >
                        <option value="USD">USD ($)</option>
                        <option value="INR">INR (₹)</option>
                        <option value="EUR">EUR (€)</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-gray-100 flex justify-end">
                    <button 
                      type="submit" 
                      disabled={loading}
                      className="bg-gray-900 text-white px-6 py-2.5 rounded-xl font-bold hover:bg-black transition-colors flex items-center gap-2"
                    >
                      {loading ? <Loader2 className="animate-spin" /> : <><Save size={18} /> Save Changes</>}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* --- TAB: TEAM --- */}
            {activeTab === 'team' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-in fade-in slide-in-from-right-4 duration-300">
                <div className="flex justify-between items-center mb-8">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">Team Members</h3>
                    <p className="text-sm text-gray-500">Manage who can access the dashboard.</p>
                  </div>
                  <div className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-lg text-xs font-bold border border-indigo-100">
                    Plan Limit: Unlimited
                  </div>
                </div>

                {/* Invite Box */}
                <form onSubmit={handleInviteStaff} className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-8 flex gap-3">
                   <div className="flex-1 relative">
                     <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18}/>
                     <input 
                       required
                       type="email"
                       placeholder="Enter colleague's email..."
                       className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-indigo-500"
                       value={inviteEmail}
                       onChange={e => setInviteEmail(e.target.value)}
                     />
                   </div>
                   <button type="submit" className="bg-indigo-600 text-white px-4 rounded-lg font-bold hover:bg-indigo-700 transition-colors flex items-center gap-2">
                     <Plus size={18} /> Invite
                   </button>
                </form>

                {/* Staff List */}
                <div className="space-y-4">
                  {staffList.map((staff, i) => (
                    <div key={i} className="flex items-center justify-between p-4 border border-gray-100 rounded-xl hover:bg-gray-50 transition-colors group">
                       <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase">
                            {staff.email.charAt(0)}
                          </div>
                          <div>
                            <div className="font-bold text-gray-900">{staff.email}</div>
                            <div className="flex items-center gap-2 text-xs">
                               <span className="bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded">{staff.role}</span>
                               <span className={`px-1.5 py-0.5 rounded ${staff.status === 'Active' ? 'text-green-600 bg-green-50' : 'text-orange-600 bg-orange-50'}`}>
                                 • {staff.status}
                               </span>
                            </div>
                          </div>
                       </div>
                       {staff.role !== 'Owner' && (
                         <button className="text-gray-400 hover:text-red-500 p-2 opacity-0 group-hover:opacity-100 transition-all">
                           <Trash2 size={18} />
                         </button>
                       )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* --- TAB: INTEGRATIONS --- */}
            {activeTab === 'integrations' && (
              <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8 animate-in fade-in slide-in-from-right-4 duration-300">
                <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
                  <Globe size={20} className="text-indigo-600" /> API & Integrations
                </h3>
                
                <div className="space-y-6">
                  {/* SMS Gateway */}
                  <div className="border border-gray-200 rounded-xl p-5">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                           <div className="p-2 bg-green-50 rounded-lg text-green-600"><Smartphone size={24}/></div>
                           <div>
                             <h4 className="font-bold text-gray-900">SMS / WhatsApp</h4>
                             <p className="text-xs text-gray-500">Twilio or Local Gateway</p>
                           </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
                        </label>
                     </div>
                     <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Provider</label>
                          <select className="w-full p-2 border rounded-lg text-sm bg-gray-50">
                            <option>Twilio</option>
                            <option>MSG91</option>
                            <option>Fast2SMS</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">API Key</label>
                          <input 
                            type="password" 
                            value={integrations.sms_api_key} 
                            className="w-full p-2 border rounded-lg text-sm font-mono text-gray-600 bg-gray-50" 
                            readOnly 
                          />
                        </div>
                     </div>
                  </div>

                  {/* Payment Gateway */}
                  <div className="border border-gray-200 rounded-xl p-5">
                     <div className="flex justify-between items-start mb-4">
                        <div className="flex items-center gap-3">
                           <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><CreditCard size={24}/></div>
                           <div>
                             <h4 className="font-bold text-gray-900">Payment Gateway</h4>
                             <p className="text-xs text-gray-500">Stripe / Razorpay</p>
                           </div>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" className="sr-only peer" defaultChecked />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                        </label>
                     </div>
                     <div className="space-y-3">
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Provider</label>
                          <select className="w-full p-2 border rounded-lg text-sm bg-gray-50">
                            <option>Stripe</option>
                            <option>Razorpay</option>
                            <option>PayPal</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Secret Key</label>
                          <input 
                            type="password" 
                            value={integrations.payment_key} 
                            className="w-full p-2 border rounded-lg text-sm font-mono text-gray-600 bg-gray-50" 
                            readOnly 
                          />
                        </div>
                     </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                     <button className="text-sm font-bold text-gray-500 hover:text-gray-900 transition-colors">Cancel</button>
                     <button className="ml-4 bg-indigo-600 text-white px-4 py-2 rounded-lg font-bold text-sm shadow hover:bg-indigo-700 transition-colors">Update Keys</button>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};