import { useEffect, useState } from 'react';
import { fetchPayments, markAsPaid } from '../services/paymentService';
import { Search, Printer, Loader2, Bell, Settings,  } from 'lucide-react';
import { ReceiptModal } from '../components/ReceiptModal';
import { NotificationSettingsModal } from '../components/NotificationSettingsModal'; // Import new modal
import Avatar from '../components/ui/Avatar';

export const PaymentPage = () => {
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('Pending');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modals
  const [selectedPayment, setSelectedPayment] = useState<any>(null); // For Receipt
  const [showSettings, setShowSettings] = useState(false); // For Notification Config
  
  // Mock sending state
  const [sendingId, setSendingId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchPayments('All');
      setPayments(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleMarkPaid = async (id: string) => {
    if(!window.confirm("Confirm receiving payment?")) return;
    try {
      await markAsPaid(id);
      loadData();
    } catch (err) {
      alert("Failed to update status");
    }
  };

  const handleRemind = async (payment: any) => {
    if(!window.confirm(`Send payment reminders to ${payment.courseEnrollment?.user?.name}?`)) return;
    
    setSendingId(payment.id);
    // Simulate API call to backend (which handles email/sms/call logic)
    setTimeout(() => {
      alert(`Reminders queued for ${payment.courseEnrollment?.user?.name} via active channels.`);
      setSendingId(null);
    }, 1500);
  };

  // Filter Logic ... (same as before)
  const filteredPayments = payments.filter(p => {
    const matchesStatus = statusFilter === 'All' ? true : p.status === statusFilter;
    const searchLower = searchTerm.toLowerCase();
    const user = p.courseEnrollment?.user || p.courseEnrollment?.student; // Handle strict typing if joined key differs
    
    const matchesSearch = 
      user?.name?.toLowerCase().includes(searchLower) ||
      p.courseEnrollment?.batch?.batchId.toLowerCase().includes(searchLower);
    
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="p-8 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fee Management</h1>
          <p className="text-gray-500 text-sm">Track installments and generate receipts.</p>
        </div>
        
        {/* Actions */}
        <div className="flex flex-wrap gap-3">
           
           {/* Notification Settings Button */}
           <button 
             onClick={() => setShowSettings(true)}
             className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors flex items-center gap-2"
           >
             <Settings size={16} /> Reminders Config
           </button>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input 
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none" 
              placeholder="Search student..." 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select 
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm outline-none cursor-pointer"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Pending">Pending</option>
            <option value="Overdue">Overdue</option>
            <option value="Paid">Paid</option>
          </select>
        </div>
      </div>

      {/* Stats Cards (Same as before)... */}
      
      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-gray-400 flex flex-col items-center">
             <Loader2 className="animate-spin mb-2" /> Loading records...
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                <th className="p-4">Student</th>
                <th className="p-4">Course Details</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filteredPayments.map((p) => {
                const user = p.courseEnrollment?.user || p.courseEnrollment?.student;
                const isOverdue = p.status === 'Pending' && new Date(p.pendingDate) < new Date();
                
                return (
                  <tr key={p.id} className="hover:bg-gray-50 transition-colors group">
                    <td className="p-4 flex item-center gap-2">
                        <Avatar url={user?.avatar_url} name={user?.name}/>
                        <div>
                           <div className="font-semibold text-gray-900">{user?.name}</div>
                           <div className="text-xs text-gray-400">{user?.email}</div>
                        </div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-gray-800">{p.courseEnrollment?.course?.name}</div>
                      <span className="text-xs bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded border border-indigo-100">
                        {p.courseEnrollment?.batch?.batchId}
                      </span>
                    </td>
                    <td className="p-4 text-sm text-gray-600 font-medium">
                      {p.pendingDate}
                    </td>
                    <td className="p-4 font-bold text-gray-900">
                      ${p.amount}
                    </td>
                    <td className="p-4">
                       <span className={`px-2 py-1 rounded-full text-xs font-bold border ${
                         p.status === 'Paid' ? 'bg-green-100 text-green-700 border-green-200' :
                         isOverdue ? 'bg-red-100 text-red-700 border-red-200' :
                         'bg-orange-100 text-orange-700 border-orange-200'
                       }`}>
                         {isOverdue && p.status !== 'Paid' ? 'Overdue' : p.status}
                       </span>
                    </td>
                    <td className="p-4 text-right">
                       <div className="flex items-center justify-end gap-2">
                         
                         {/* PAID -> RECEIPT */}
                         {p.status === 'Paid' ? (
                           <button 
                             onClick={() => setSelectedPayment(p)}
                             className="text-gray-400 hover:text-indigo-600 flex items-center gap-1 text-xs font-medium"
                           >
                             <Printer size={14} /> Receipt
                           </button>
                         ) : (
                           // PENDING/OVERDUE -> PAY | REMIND
                           <>
                             {/* Remind Button */}
                             <button 
                               onClick={() => handleRemind(p)}
                               disabled={sendingId === p.id}
                               className="p-1.5 text-orange-500 hover:bg-orange-50 rounded-lg transition-colors border border-transparent hover:border-orange-200"
                               title="Send Reminder (Call/SMS/Email)"
                             >
                               {sendingId === p.id ? <Loader2 size={16} className="animate-spin"/> : <Bell size={16} />}
                             </button>

                             {/* Pay Button */}
                             <button 
                               onClick={() => handleMarkPaid(p.id)}
                               className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-xs font-medium shadow-sm transition-colors"
                             >
                               Mark Paid
                             </button>
                           </>
                         )}
                       </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modals */}
      {selectedPayment && (
        <ReceiptModal payment={selectedPayment} onClose={() => setSelectedPayment(null)} />
      )}
      {showSettings && (
        <NotificationSettingsModal onClose={() => setShowSettings(false)} />
      )}
    </div>
  );
};