import { useRef } from 'react';
import { X, Printer } from 'lucide-react';

export const ReceiptModal = ({ payment, onClose }: any) => {
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    // Basic print trigger - in production use a library like 'react-to-print'
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full overflow-hidden">
        
        {/* Actions Header */}
        <div className="bg-gray-50 border-b border-gray-100 p-4 flex justify-between items-center print:hidden">
          <h3 className="font-bold text-gray-700">Payment Receipt</h3>
          <div className="flex gap-2">
            <button onClick={handlePrint} className="p-2 hover:bg-gray-200 rounded-full text-gray-600" title="Print">
              <Printer size={18} />
            </button>
            <button onClick={onClose} className="p-2 hover:bg-red-50 hover:text-red-600 rounded-full text-gray-400">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Printable Area */}
        <div className="p-8 print:p-0" ref={printRef}>
          {/* Brand */}
          <div className="text-center mb-8 border-b border-dashed border-gray-200 pb-6">
            <h1 className="text-2xl font-bold text-gray-900 tracking-tight">COACH<span className="text-indigo-600">SYNC</span></h1>
            <p className="text-xs text-gray-500 mt-1">123 Education Lane, Tech City</p>
            <p className="text-xs text-gray-500">contact@coachsync.com | +1 234 567 890</p>
          </div>

          {/* Amount Big */}
          <div className="text-center mb-8">
            <span className="text-sm text-gray-500 uppercase tracking-widest font-semibold">Amount Paid</span>
            <div className="text-4xl font-bold text-gray-900 mt-1">${payment.amount}.00</div>
            <div className="inline-block px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-bold mt-2 uppercase">
              Paid Successfully
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-y-4 text-sm mb-8">
            <div className="text-gray-500">Receipt No:</div>
            <div className="text-right font-mono text-gray-900">#{payment.id.slice(0, 8).toUpperCase()}</div>

            <div className="text-gray-500">Date:</div>
            <div className="text-right text-gray-900">{new Date(payment.paidAt).toLocaleDateString()}</div>

            <div className="text-gray-500">Student:</div>
            <div className="text-right font-semibold text-gray-900">{payment.courseEnrollment?.student?.name}</div>

            <div className="text-gray-500">Course:</div>
            <div className="text-right text-gray-900">{payment.courseEnrollment?.course?.name}</div>

            <div className="text-gray-500">Batch:</div>
            <div className="text-right text-gray-900">{payment.courseEnrollment?.batch?.batchId}</div>
          </div>

          {/* Footer */}
          <div className="text-center pt-6 border-t border-gray-100">
             <p className="text-xs text-gray-400">This is a system generated receipt.</p>
             <p className="text-xs text-gray-400 mt-1">Thank you for learning with us!</p>
          </div>
        </div>
      </div>
      
      {/* Print Styles */}
      <style>{`
        @media print {
          body * { visibility: hidden; }
          .fixed, .fixed * { visibility: visible; }
          .fixed { position: absolute; left: 0; top: 0; width: 100%; height: 100%; background: white; }
          .print\\:hidden { display: none !important; }
        }
      `}</style>
    </div>
  );
};