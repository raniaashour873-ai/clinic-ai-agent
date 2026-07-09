
export type UserRole = "patient" | "doctor" | "secretary";

export interface User {
  id: number;
  full_name: string;
  email: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Doctor {
  id: number;
  user_id: number;
  name: string;
  email: string;
  specialty: string;
  consultation_fee: number;
  phone?: string;
  location?: string;
  bio?: string;
  working_hours?: Record<string, string[]>;
  appointment_duration_minutes: number;
}

export interface Appointment {
  id: number;
  patient_id: number;
  patient_name: string;
  patient_phone: string;
  patient_email: string;
  doctor_id: number;
  doctor_name: string;
  doctor_specialty: string;
  appointment_date: string;
  appointment_time: string;
  appointment_datetime: string;
  status: "pending" | "confirmed" | "cancelled" | "completed" | "no_show";
  patient_notes: string;
  doctor_notes: string;
  created_at: string;
}

export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
  created_at?: string;
}

export interface AppointmentStats {
  total: number;
  today: number;
  pending: number;
  confirmed: number;
  cancelled: number;
  completed: number;
}