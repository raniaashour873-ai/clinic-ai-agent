
import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// بيحط الـ token تلقائياً في كل request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// لو الـ token انتهى يرجعه للـ login
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// ══ Auth ══
export const authAPI = {
  login: (email: string, password: string) =>
    api.post("/auth/login", { email, password }),
  register: (data: object) => api.post("/auth/register", data),
};

// ══ Doctors ══
export const doctorsAPI = {
  getAll: () => api.get("/doctors/"),
  getById: (id: number) => api.get(`/doctors/${id}`),
  register: (data: object) => api.post("/doctors/register", data),
  update: (id: number, data: object) => api.put(`/doctors/${id}`, data),
};

// ══ Appointments ══
export const appointmentsAPI = {
  getMy: () => api.get("/appointments/my"),
  getAll: (params?: object) => api.get("/appointments/", { params }),
  getToday: (doctorId?: number) =>
    api.get("/appointments/today", { params: { doctor_id: doctorId } }),
  getStats: (doctorId?: number) =>
    api.get("/appointments/stats", { params: { doctor_id: doctorId } }),
  getById: (id: number) => api.get(`/appointments/${id}`),
  updateStatus: (id: number, status: string, doctorNotes?: string) =>
    api.patch(`/appointments/${id}/status`, { status, doctor_notes: doctorNotes }),
  reschedule: (id: number, newDate: string, newTime: string) =>
    api.patch(`/appointments/${id}/reschedule`, { new_date: newDate, new_time: newTime }),
  cancel: (id: number) => api.delete(`/appointments/${id}`),
};

// ══ Patients ══
export const patientsAPI = {
  getAll: (search?: string) => api.get("/patients/", { params: { search } }),
  getById: (id: number) => api.get(`/patients/${id}`),
};

// ══ Chat ══
export const chatAPI = {
  sendMessage: (message: string, sessionId?: string) =>
    api.post("/chat/message", { message, session_id: sessionId }),
  getHistory: (sessionId: string) => api.get(`/chat/history/${sessionId}`),
};

// ══ Sync ══
export const syncAPI = {
  syncAll: () => api.post("/sync/all"),
  setup: () => api.post("/sync/setup"),
};