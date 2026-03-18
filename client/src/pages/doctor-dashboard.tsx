import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function DoctorDashboard() {

  const [hospitals, setHospitals] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/doctor/hospitals")
      .then(res => res.json())
      .then(data => setHospitals(data));
  }, []);

  const shiftHospital = async (id:number) => {
    const res = await fetch("/api/doctor/shift", {
      method:"POST",
      headers:{ "Content-Type":"application/json" },
      body: JSON.stringify({ hospitalId:id })
    });

    const data = await res.json();
    alert(data.message);
  };

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Doctor AI Dashboard</h1>

      {hospitals.map(h => (
        <Card key={h.id}>
          <CardContent className="p-4 flex justify-between items-center">

            <div>
              <h2 className="font-bold text-lg">{h.name}</h2>
              <p>Patients: {h.patients}</p>
              <p>Doctors: {h.doctors}</p>
              <p>Status: {h.status}</p>
              <p className="text-blue-600">{h.aiSuggestion}</p>
            </div>

            <Button onClick={()=>shiftHospital(h.id)}>
              Shift Here
            </Button>

          </CardContent>
        </Card>
      ))}
    </div>
  );
}