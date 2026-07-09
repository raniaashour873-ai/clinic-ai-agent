
"use client";

import { useEffect, useState } from "react";
import { appointmentsAPI, patientsAPI } from "@/lib/api";
import { useAuthStore } from "@/store/authStore";
import { Appointment, AppointmentStats } from "@/types";
import { Calendar, Search, LogOut, RefreshCw, Clock, CheckCircle, XCircle, Users } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  pending:   "bg-yellow-100 text-yellow-700",
  confirmed: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
  completed: "bg-blue-100 text-blue-700",
  no_show:   "bg-gray-100 text-gray-700",
};

export default function SecretaryDashboard() {
  const { user, logout } = useAuthStore();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [stats, setStats] = useState<AppointmentStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [searchPatient, setSearchPatient] = useState("");
  const [activeTab, setActiveTab] = useState<"appointments" | "patients">("appointments");
  const [patients, setPatients] = useState<any[]>([]);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const [aptsRes, statsRes] = await Promise.all([
        appointmentsAPI.getAll({ date: selectedDate }),
        appointmentsAPI.getStats(),
      ]);
      setAppointments(aptsRes.data);
      setStats(statsRes.data);
    } finally {
      setLoading(false);
    }
  };

  const fetchPatients = async () => {
    setLoading(true);
    try {
      const res = await patientsAPI.getAll(searchPatient || undefined);
      setPatients(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === "appointments") fetchAppointments();
    else fetchPatients();
  }, [selectedDate, activeTab]);

  useEffect(() => {
    if (activeTab === "patients") {
      const timeout = setTimeout(fetchPatients, 500);
      return () => clearTimeout(timeout);
    }
  }, [searchPatient]);

  const updateStatus = async (id: number, status: string) => {
    setUpdatingId(id);
    try {
      await appointmentsAPI.updateStatus(id, status);
      await fetchAppointments();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
            <span className="text-white text-lg">👩‍💼</span>
          </div>
          <div>
            <h1 className="font-bold text-gray-800">Secretary Dashboard</h1>
            <p className="text-xs text-gray-500">{user?.full_name}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => activeTab === "appointments" ? fetchAppointments() : fetchPatients()}
            className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 px-3 py-1.5 rounded-lg hover:bg-gray-100 transition">
            <RefreshCw size={14} /> Refresh
          </button>
          <button onClick={logout} className="flex items-center gap-1 text-sm text-red-500 px-3 py-1.5 rounded-lg hover:bg-red-50 transition">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-6 space-y-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
            {[
              { label: "Total", value: stats.total, color: "text-blue-600" },
              { label: "Today", value: stats.today, color: "text-purple-600" },
              { label: "Pending", value: stats.pending, color: "text-yellow-600" },
              { label: "Confirmed", value: stats.confirmed, color: "text-green-600" },
              { label: "Cancelled", value: stats.cancelled, color: "text-red-600" },
              { label: "Completed", value: stats.completed, color: "text-blue-600" },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-xl border p-3 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b">
          {[
            { key: "appointments", label: "Appointments", icon: Calendar },
            { key: "patients", label: "Patients", icon: Users },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                activeTab === tab.key
                  ? "border-purple-600 text-purple-600"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              <tab.icon size={15} /> {tab.label}
            </button>
          ))}
        </div>

        {/* Appointments Tab */}
        {activeTab === "appointments" && (
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="px-6 py-4 border-b flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">Appointments</h2>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
            {loading ? (
              <div className="p-8 text-center text-gray-400">Loading...</div>
            ) : appointments.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No appointments</div>
            ) : (
              <div className="divide-y">
                {appointments.map((apt) => (
                  <div key={apt.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div>
                      <p className="font-medium text-gray-800">{apt.patient_name}</p>
                      <p className="text-sm text-gray-500">
                        {apt.doctor_name} · {apt.appointment_time}
                      </p>
                      {apt.patient_notes && (
                        <p className="text-xs text-gray-400">📝 {apt.patient_notes}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[apt.status]}`}>
                        {apt.status}
                      </span>
                      {apt.status === "pending" && (
                        <>
                          <button onClick={() => updateStatus(apt.id, "confirmed")}
                            disabled={updatingId === apt.id}
                            className="text-xs bg-green-600 text-white px-2.5 py-1.5 rounded-lg hover:bg-green-700 transition disabled:opacity-50">
                            Confirm
                          </button>
                          <button onClick={() => updateStatus(apt.id, "cancelled")}
                            disabled={updatingId === apt.id}
                            className="text-xs bg-red-500 text-white px-2.5 py-1.5 rounded-lg hover:bg-red-600 transition disabled:opacity-50">
                            Cancel
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Patients Tab */}
        {activeTab === "patients" && (
          <div className="bg-white rounded-xl border shadow-sm">
            <div className="px-6 py-4 border-b flex items-center gap-3">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                value={searchPatient}
                onChange={(e) => setSearchPatient(e.target.value)}
                placeholder="Search by name, phone, or email..."
                className="flex-1 text-sm focus:outline-none"
              />
            </div>
            {loading ? (
              <div className="p-8 text-center text-gray-400">Loading...</div>
            ) : patients.length === 0 ? (
              <div className="p-8 text-center text-gray-400">No patients found</div>
            ) : (
              <div className="divide-y">
                {patients.map((p) => (
                  <div key={p.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-semibold text-sm">
                        {p.full_name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{p.full_name}</p>
                        <p className="text-sm text-gray-500">{p.phone} · {p.email}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full ${p.is_active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                      {p.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}