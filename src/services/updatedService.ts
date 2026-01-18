import { supabase } from '../lib/supabase';

export const enrollStudent = async (data: {
  userId: string;
  courseId: string;
  batchId: string;
  paymentType: string;
  schedule: Array<{ amount: number; dueDate: string }>;
}) => {
  
  // Format the schedule to match the Postgres Custom Type structure
  // Postgres expects an array of objects for the custom type
  const formattedSchedule = data.schedule.map(item => ({
    amount: item.amount,
    due_date: item.dueDate // Note: snake_case to match SQL type definition
  }));

  const { data: result, error } = await supabase.rpc('enroll_student_transaction', {
    p_user_id: data.userId,
    p_course_id: data.courseId,
    p_batch_id: data.batchId,
    p_payment_type: data.paymentType,
    p_schedule: formattedSchedule
  });

  if (error) {
    console.error("RPC Error:", error);
    throw new Error(error.message);
  }

  return result;
};