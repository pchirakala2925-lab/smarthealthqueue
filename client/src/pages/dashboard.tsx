import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Users, Clock, Stethoscope, AlertTriangle, CheckCircle, Sparkles } from "lucide-react";

export default function Dashboard() {

  // ===============================
  // ROLE CHECK
  // ===============================
  const role =
    typeof window !== "undefined"
      ? localStorage.getItem("hq_role")
      : "patient";

  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ===============================
  // LOAD DOCTOR CONTROL ROOM DATA
  // ===============================
  const loadDoctorData = async () => {
    try {
      const res = await fetch("/api/doctor/control-room");
      const data = await res.json();
      setHospitals(data);
    } catch (err) {
      console.error("Doctor dashboard error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (role === "doctor") {
      loadDoctorData();
    } else {
      setLoading(false);
    }
  }, [role]);

  // ===============================
  // DOCTOR SHIFT FUNCTION
  // ===============================
  const shiftDoctor = async (id: number) => {
    try {
      const res = await fetch("/api/doctor/shift", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ hospitalId: id }),
      });

      const data = await res.json();
      alert(data.message);

      loadDoctorData(); // refresh instead of reload
    } catch (err) {
      console.error(err);
    }
  };

  // ===============================
  // PATIENT DASHBOARD
  // ===============================
  if (role !== "doctor") {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20 text-2xl">
            👋
          </div>
          <div>
            <h1 className="text-3xl font-bold">Welcome to HealthQueue</h1>
            <p className="text-slate-500">Your smart healthcare companion</p>
          </div>
        </div>

        <Card className="border border-slate-200/60 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-teal-500/10 to-cyan-500/10">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="text-teal-600" size={20} />
              Patient Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <p className="text-lg text-slate-700">
              Book appointments, check queues, and access emergency services.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="bg-slate-50 p-3 rounded-lg">
                <p className="text-sm text-slate-500">Quick Actions</p>
                <p className="font-medium">View Hospitals, Queue Status, SOS</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // ===============================
  // LOADING STATE
  // ===============================
  if (loading) {
    return (
      <div className="p-6 flex items-center gap-2">
        <div className="w-6 h-6 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
        <span className="text-lg font-medium">Loading Doctor Control Room...</span>
      </div>
    );
  }

  // ===============================
  // DOCTOR CONTROL ROOM
  // ===============================
  return (
    <div className="space-y-6 pb-20">

      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
          <Stethoscope className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Doctor AI Control Room</h1>
          <p className="text-slate-500">AI monitors hospital load and recommends doctor relocation automatically</p>
        </div>
      </div>

      <div className="grid gap-5">

        {hospitals.map((h) => (
          <Card key={h.id} className="border border-slate-200/60 shadow-lg hover:shadow-xl transition-shadow">
            <CardHeader className="pb-2">
              <div className="flex justify-between items-center">
                <CardTitle className="text-xl">{h.name}</CardTitle>
                <span className={`font-semibold px-3 py-1 rounded-full text-sm ${
                  h.status.includes("Emergency")
                    ? "bg-red-100 text-red-700"
                    : h.status.includes("Overloaded")
                    ? "bg-amber-100 text-amber-700"
                    : "bg-green-100 text-green-700"
                }`}>
                  {h.status}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">

              {/* STATS */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-slate-50 p-3 rounded-lg text-center">
                  <Stethoscope className="mx-auto text-teal-600 mb-1" size={18} />
                  <p className="text-xs text-slate-500">Doctors</p>
                  <p className="font-bold text-lg text-slate-700">{h.doctors}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg text-center">
                  <Users className="mx-auto text-teal-600 mb-1" size={18} />
                  <p className="text-xs text-slate-500">Patients</p>
                  <p className="font-bold text-lg text-slate-700">{h.patients}</p>
                </div>
                <div className="bg-slate-50 p-3 rounded-lg text-center">
                  <Clock className="mx-auto text-teal-600 mb-1" size={18} />
                  <p className="text-xs text-slate-500">Waiting</p>
                  <p className="font-bold text-lg text-slate-700">{h.waitingPatients}</p>
                </div>
              </div>

              {/* AI BOX */}
              <div className={`p-4 rounded-xl ${
                h.status.includes("Emergency")
                  ? "bg-red-50 border border-red-200"
                  : "bg-gradient-to-r from-teal-50 to-cyan-50 border border-teal-200"
              }`}>
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles className="text-teal-600" size={16} />
                  <span className="font-semibold text-slate-700">AI Suggestion</span>
                </div>
                <p className="text-sm text-slate-600">{h.aiSuggestion}</p>
              </div>

              {/* ACTION */}
              <Button
                className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
                onClick={() => shiftDoctor(h.id)}
              >
                Shift Doctor Here
              </Button>

            </CardContent>
          </Card>
        ))}

      </div>
    </div>
  );
}
