import { supabase } from '../lib/supabase';

// Fetch all payments with joined Student and Batch data
export const fetchPayments = async (filterStatus?: string) => {
  let query = supabase
    .from('Payment')
    .select(`
      id,
      amount,
      pendingDate,
      status,
      paidAt,
      courseEnrollment:courseEnrollmentId (
        user:userId (name, email, phone_no, avatar_url),
        course:courseId (name),
        batch:batchId (batchId)
      )
    `)
    .order('pendingDate', { ascending: true });

  if (filterStatus && filterStatus !== 'All') {
    query = query.eq('status', filterStatus);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data;
};

// Mark a specific payment as Paid
export const markAsPaid = async (paymentId: string) => {
  const { data, error } = await supabase
    .from('Payment')
    .update({ 
      status: 'Paid', 
      paidAt: new Date().toISOString() 
    })
    .eq('id', paymentId)
    .select();

  if (error) throw error;
  return data;
};