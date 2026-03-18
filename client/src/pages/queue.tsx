import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Clock, Users, Ticket, ArrowRightLeft, Calendar, UserCheck } from "lucide-react";

// Helper function to get today's date in YYYY-MM-DD format for min date attribute
const getTodayDateString = (): string => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function Queue() {
  const [queueData, setQueueData] = useState<any>(null);
  const [myToken, setMyToken] = useState<number | null>(null);
  const [booking, setBooking] = useState({ doctor: "", date: "", time: "" });
  const [swap, setSwap] = useState({ myToken: "", swapToken: "" });
  const [message, setMessage] = useState("");
  const todayDate = getTodayDateString();

  const fetchQueue = async () => {
    try {
      const res = await fetch("/api/queue");
      const data = await res.json();
      setQueueData(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchQueue();
    const interval = setInterval(fetchQueue, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleBook = async () => {
    if (!booking.doctor || !booking.date || !booking.time) {
      setMessage("Please fill all fields");
      return;
    }
    try {
      const res = await fetch("/api/book-appointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking),
      });
      const data = await res.json();
      setMessage(data.message);
      // Parse token from message, e.g., "Your token: #42"
      const tokenMatch = data.message.match(/#(\d+)/);
      if (tokenMatch) {
        setMyToken(parseInt(tokenMatch[1]));
      }
      fetchQueue();
    } catch (err) {
      setMessage("Booking failed");
    }
  };

  const handleSwap = async () => {
    if (!swap.myToken || !swap.swapToken) {
      setMessage("Please enter both tokens");
      return;
    }
    try {
      const res = await fetch("/api/swap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(swap),
      });
      const data = await res.json();
      setMessage(data.message);
      fetchQueue();
    } catch (err) {
      setMessage("Swap failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
          <Ticket className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Queue Management</h1>
          <p className="text-slate-500">Book appointments and manage your queue</p>
        </div>
      </div>

      {queueData && (
        <Card className="border border-slate-200/60 shadow-lg">
          <CardHeader className="bg-gradient-to-r from-teal-500/10 to-cyan-500/10">
            <CardTitle className="flex items-center gap-2">
              <UserCheck className="text-teal-600" size={20} />
              Current Status
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-4 rounded-xl text-white shadow-lg">
                <p className="text-sm opacity-80">Now Serving</p>
                <p className="text-2xl font-bold">#{queueData.servingToken}</p>
              </div>
              <div className="bg-slate-100 p-4 rounded-xl">
                <p className="text-sm text-slate-500">Wait Time</p>
                <p className="text-2xl font-bold text-slate-700">{queueData.waitTime}</p>
              </div>
              <div className="bg-slate-100 p-4 rounded-xl">
                <p className="text-sm text-slate-500">People Ahead</p>
                <p className="text-2xl font-bold text-slate-700">{queueData.peopleAhead}</p>
              </div>
              {myToken && (
                <div className="bg-gradient-to-br from-teal-500 to-cyan-600 p-4 rounded-xl text-white shadow-lg">
                  <p className="text-sm opacity-80">Your Token</p>
                  <p className="text-2xl font-bold">#{myToken}</p>
                </div>
              )}
            </div>

            {/* Show queue list */}
            {queueData.queue && queueData.queue.length > 0 && (
              <div className="mt-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Users size={16} className="text-slate-500" />
                  Queue List:
                </h3>
                <div className="flex flex-wrap gap-2">
                  {queueData.queue.map((token: number, index: number) => (
                    <div
                      key={token}
                      className={`px-4 py-2 rounded-xl font-medium transition-all ${
                        token === queueData.servingToken
                          ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg"
                          : token === myToken
                          ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      #{token}
                      {index === 0 && " (Next)"}
                      {token === myToken && " (You)"}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Book Appointment Card */}
        <Card className="border border-slate-200/60 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="text-teal-600" size={20} />
              Book Appointment
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Doctor Name</Label>
              <Input
                placeholder="Enter doctor name"
                value={booking.doctor}
                onChange={(e) => setBooking({ ...booking, doctor: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                min={todayDate}
                value={booking.date}
                onChange={(e) => setBooking({ ...booking, date: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Time</Label>
              <Input
                type="time"
                value={booking.time}
                onChange={(e) => setBooking({ ...booking, time: e.target.value })}
              />
            </div>
            <Button
              onClick={handleBook}
              className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
            >
              Book Now
            </Button>
          </CardContent>
        </Card>

        {/* Swap Token Card */}
        <Card className="border border-slate-200/60 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowRightLeft className="text-teal-600" size={20} />
              Swap Token
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Your Token</Label>
              <Input
                placeholder="Enter your token"
                value={swap.myToken}
                onChange={(e) => setSwap({ ...swap, myToken: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Token to Swap With</Label>
              <Input
                placeholder="Enter token to swap with"
                value={swap.swapToken}
                onChange={(e) => setSwap({ ...swap, swapToken: e.target.value })}
              />
            </div>
            <Button
              onClick={handleSwap}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
            >
              Swap Tokens
            </Button>
          </CardContent>
        </Card>
      </div>

      {message && (
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-4">
            <p className="text-amber-800">{message}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
