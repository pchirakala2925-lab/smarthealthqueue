import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function Blood() {

  const [broadcasts, setBroadcasts] = useState<any[]>([]);
  const [bloodType, setBloodType] = useState("O+");

  // =========================
  // LOAD SAVED DATA
  // =========================
  useEffect(() => {
    const saved = localStorage.getItem("blood_requests");
    if (saved) setBroadcasts(JSON.parse(saved));
  }, []);

  // =========================
  // SAVE DATA
  // =========================
  const saveData = (data:any[]) => {
    setBroadcasts(data);
    localStorage.setItem("blood_requests", JSON.stringify(data));
  };

  // =========================
  // REQUEST BLOOD
  // =========================
  const requestBlood = () => {
    const hospital = prompt("Hospital Name?");
    const type = prompt("Blood Group Needed? (O+, A+, B+, etc)");

    if (!hospital || !type) return;

    const newRequest = {
      hospital,
      blood: type,
      time: "Just now",
      priority: "Critical",
      phone: "9876543210"
    };

    saveData([newRequest, ...broadcasts]);
  };

  // =========================
  // PLEDGE DONATION
  // =========================
  const pledgeDonate = () => {
    alert("✅ You are registered as a donor!");
  };

  // =========================
  // CALL HOSPITAL
  // =========================
  const callHospital = (phone:string) => {
    window.location.href = `tel:${phone}`;
  };

  return (
    <div className="space-y-6 pb-20">

      <h1 className="text-3xl font-bold text-red-600">
        🩸 Blood Network
      </h1>

      {/* USER STATUS */}
      <Card className="border-red-200">
        <CardContent className="p-4 flex justify-between items-center">
          <div>
            <div className="text-sm text-muted-foreground">
              Registered Donor
            </div>
            <div className="text-xl font-bold">{bloodType}</div>
          </div>

          <Button variant="outline">
            Update Status
          </Button>
        </CardContent>
      </Card>

      {/* ACTION BUTTONS */}
      <div className="grid grid-cols-2 gap-4">

        <Button
          className="bg-red-600 hover:bg-red-700 text-white"
          onClick={requestBlood}
        >
          Request Blood
        </Button>

        <Button
          variant="outline"
          onClick={pledgeDonate}
        >
          Pledge to Donate
        </Button>

      </div>

      {/* BROADCASTS */}
      <h2 className="text-xl font-semibold mt-6">
        Active Broadcasts
      </h2>

      {broadcasts.length === 0 && (
        <p className="text-muted-foreground">
          No active requests yet.
        </p>
      )}

      {broadcasts.map((b, i) => (
        <Card key={i}>
          <CardContent className="p-4 flex justify-between items-center">

            <div>
              <div className="font-semibold">
                {b.hospital}
              </div>

              <div className="text-sm text-muted-foreground">
                Blood Needed: <b>{b.blood}</b>
              </div>

              <div className="text-xs text-muted-foreground">
                {b.time}
              </div>
            </div>

            <Button
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={() => callHospital(b.phone)}
            >
              Contact Hospital
            </Button>

          </CardContent>
        </Card>
      ))}

    </div>
  );
}