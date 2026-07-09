// frontend/app/doctor/page.tsx
"use client";

import { useEffect, useState } from "react";
import { appointmentsAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Appointment, AppointmentStats } from "@/types";
import { Calendar, Users, Clock, CheckCircle, XCircle, LogOut, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-700 border-yellow-200",
  confirmed: "bg-green-100 text-green-700 border-green-200",
  cancelled: "bg-red-100 text-red-700 border-red-200",
  completed: "bg-blue-100 text-blue-700 border-blue-200",
  no_show:   "bg-gray-100 text-gray-700 border-gray-200",
};

const STATUS_AR: Record<string, string> = {
  pending:   "في الانتظار",
  confirmed: "مؤكد",
  cancelled: "ملغي",
  completed: "اتم",
  no_show:   "لم يحضر",
};

export default function DoctorDashboard() {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AppointmentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [aptsRes, statsRes] = await Promise.all([
        appointmentsAPI.getAll({ date: selectedDate }),
        appointmentsAPI.getStats(),
      ]);
      setAppointments(aptsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [selectedDate]);

  const updateStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      await appointmentsAPI.updateStatus(id, status);
      await fetchData();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <span className="text-white text-lg">👨‍⚕️</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-800">Doctor Dashboard</h1>
            <p className="text-xs text-gray-500">{user?.full_name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={fetchData} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition">
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={() => router.push("/doctor/patients")} className="flex items-center gap-1 text-sm bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition">
            <Users size={14} /> Patients
          </button>
          <button onClick={logout} className="flex items-center gap-1 text-sm text-red-500 hover:text-red-700 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Total", value: stats.total, icon: Calendar, color: "text-blue-600 bg-blue-50" },
              { label: "Today", value: stats.today, icon: Clock, color: "text-purple-600 bg-purple-50" },
              { label: "Pending", value: stats.pending, icon: Clock, color: "text-yellow-600 bg-yellow-50" },
              { label: "Confirmed", value: stats.confirmed, icon: CheckCircle, color: "text-green-600 bg-green-50" },
              { label: "Cancelled", value: stats.cancelled, icon: XCircle, color: "text-red-600 bg-red-50" },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-xl border p-4 flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color}`}>
                  <s.icon size={18} />
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-800">{s.value}</p>
                  <p className="text-xs text-gray-500">{s.label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Date Filter + Appointments */}
        <div className="bg-white rounded-xl border shadow-sm">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 flex items-center gap-2">
              <Calendar size={18} /> Appointments
            </h2>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {loading ? (
            <div className="p-8 text-center text-gray-400">Loading...</div>
          ) : appointments.length === 0 ? (
            <div className="p-8 text-center text-gray-400">No appointments for this date</div>
          ) : (
            <div className="divide-y">
              {appointments.map((apt) => (
                <div key={apt.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 font-semibold">
                      {apt.patient_name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{apt.patient_name}</p>
                      <p className="text-sm text-gray-500">{apt.patient_phone} · {apt.appointment_time}</p>
                      {apt.patient_notes && (
                        <p className="text-xs text-gray-400 mt-0.5">📝 {apt.patient_notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-xs px-2.5 py-1 rounded-full border font-medium ${STATUS_COLORS[apt.status]}`}>
                      {STATUS_AR[apt.status]}
                    </span>
                    {apt.status === "pending" && (
                      <>
                        <button
                          onClick={() => updateStatus(apt.id, "confirmed")}
                          disabled={updatingId === apt.id}
                          className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition disabled:opacity-50"
                        >
                          Confirm
                        </button>
                        <button
                          onClick={() => updateStatus(apt.id, "cancelled")}
                          disabled={updatingId === apt.id}
                          className="text-xs bg-red-500 text-white px-3 py-1.5 rounded-lg hover:bg-red-600 transition disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                    {apt.status === "confirmed" && (
                      <button
                        onClick={() => updateStatus(apt.id, "completed")}
                        disabled={updatingId === apt.id}
                        className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}