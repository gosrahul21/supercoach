// types/index.ts

export type EmiOption = {
    interval: string; // e.g., "Month 1", "Month 2"
    price: number;
    intervalGap: number; // days or months
  };
  
  export type Course = {
    id: string;
    name: string;
    description: string;
    category: string;
    oneTimePrice: number;
    emiOptions: EmiOption[];
    image?: string; // Added for UI visual appeal
  };
  
  export type Batch = {
    id: string;
    courseId: string;
    batchId: string; // internal code e.g., "JEE-2024-A"
    startDate: string;
    timing: Record<string, { startTime: string; endTime: string }>; // e.g., { "Mon": { startTime: "10:00", endTime: "12:00" } }
  };
  
  export type User = {
    id: string;
    name: string;
    email: string;
    phone_no: string;
    avatar_url: string|null;
    status: 'Active' | 'Inactive'; // Derived for UI
  };
  
  export type PaymentStatus = 'Paid' | 'Pending' | 'Overdue';
  
  export type Payment = {
    id: string;
    courseEnrollmentId: string;
    amount: number;
    pendingDate: string;
    status: PaymentStatus;
    paidAt?: string;
    studentName: string; // Joined data for UI
    batchCode: string;   // Joined data for UI
  };