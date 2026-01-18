import { Payment, PaymentStatus } from "../../types";

const PaymentStatusBadge = ({ status }: { status: PaymentStatus }) => {
    const styles = {
      Paid: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      Pending: 'bg-amber-100 text-amber-700 border-amber-200',
      Overdue: 'bg-rose-100 text-rose-700 border-rose-200',
    };
  
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}>
        {status}
      </span>
    );
  };
  
  export const PaymentTable = () => {
    // Mock Data mimicking the joined Supabase query
    const payments: Payment[] = [
      { id: '1', courseEnrollmentId: '101', studentName: 'Alex Johnson', batchCode: 'PHY-24', amount: 500, pendingDate: '2023-10-15', status: 'Overdue' },
      { id: '2', courseEnrollmentId: '102', studentName: 'Sarah Smith', batchCode: 'MATH-24', amount: 1200, pendingDate: '2023-11-01', status: 'Paid', paidAt: '2023-10-28' },
      { id: '3', courseEnrollmentId: '103', studentName: 'Mike Brown', batchCode: 'PHY-24', amount: 500, pendingDate: '2023-11-15', status: 'Pending' },
    ];
  
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-800 text-lg">Fee Status</h3>
          <button className="text-sm text-indigo-600 font-medium hover:underline">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100 text-xs uppercase text-gray-500 font-semibold tracking-wider">
                <th className="p-4">Student</th>
                <th className="p-4">Batch</th>
                <th className="p-4">Due Date</th>
                <th className="p-4">Amount</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {payments.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-50/80 transition-colors text-sm">
                  <td className="p-4 font-medium text-gray-900">{payment.studentName}</td>
                  <td className="p-4 text-gray-500">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs border">{payment.batchCode}</span>
                  </td>
                  <td className="p-4 text-gray-500">{payment.pendingDate}</td>
                  <td className="p-4 font-medium text-gray-900">${payment.amount}</td>
                  <td className="p-4">
                    <PaymentStatusBadge status={payment.status} />
                  </td>
                  <td className="p-4 text-right">
                    {payment.status !== 'Paid' && (
                      <button className="text-indigo-600 hover:text-indigo-800 font-medium text-xs">
                        Mark Paid
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  };