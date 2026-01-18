import { supabase } from '../lib/supabase';

export const enrollStudent = async (data: {
  userId: string;
  courseId: string;
  batchId: string;
  paymentType: string;
  schedule: Array<{ amount: number; dueDate: string }>;
}) => {
  
  // Note: We don't need to format keys to snake_case manually for the JSON content
  // because our SQL now reads 'dueDate' directly from the JSON.
  
  const { data: result, error } = await supabase.rpc('enroll_student', {
    // Keys here MUST match SQL function argument names exactly
    user_id: data.userId,
    course_id: data.courseId,
    batch_id: data.batchId,
    payment_type: data.paymentType,
    schedule: data.schedule // Pass the array of objects directly as JSONB
  });

  if (error) {
    console.error("RPC Error:", error);
    throw new Error(error.message);
  }

  return result;
};