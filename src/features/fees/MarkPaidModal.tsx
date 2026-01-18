import { useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { Button } from '../../components/ui/Button';

export default function MarkPaidModal({ student, monthDate, onClose, onSuccess }: any) {
  const [amount, setAmount] = useState(student.monthly_fee);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async () => {
    setLoading(true);
    
    const { error } = await supabase.from('fees').insert([{
      student_id: student.id,
      month_year: monthDate.toISOString().slice(0, 10), // YYYY-MM-DD
      amount: amount,
      is_paid: true,
      payment_date: new Date().toISOString()
    }]);

    setLoading(false);
    
    if (error) {
      alert("Failed to save payment");
      console.error(error);
    } else {
      onSuccess();
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end md:items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white w-full max-w-sm rounded-t-2xl md:rounded-2xl p-6 shadow-2xl animate-in slide-in-from-bottom-10 md:slide-in-from-bottom-5 duration-200">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-slate-800">Collect Fee</h2>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600">
            <X size={24} />
          </button>
        </div>

        {/* Info */}
        <div className="bg-slate-50 p-4 rounded-xl mb-6">
          <p className="text-sm text-slate-500 mb-1">Student</p>
          <p className="font-bold text-lg text-slate-800 mb-3">{student.name}</p>
          
          <label className="text-sm text-slate-500 block mb-1">Amount (₹)</label>
          <input 
            type="number" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full text-3xl font-bold bg-transparent border-b-2 border-slate-300 focus:border-primary focus:outline-none py-1 text-slate-900"
          />
        </div>

        {/* Actions */}
        <div className="space-y-3">
          <Button onClick={handleConfirm} disabled={loading}>
            {loading ? 'Processing...' : 'Confirm Payment'}
          </Button>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
        </div>
      </div>
    </div>
  );
}