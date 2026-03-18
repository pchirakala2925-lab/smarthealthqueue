import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MapPin, Star, ChevronRight, Phone, Clock, Users, Building2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

// Helper function to get local date string without timezone issues
const getLocalDateString = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper function to get local time string
const getLocalTimeString = (date: Date): string => {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
};

export default function Hospitals() {
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [mapSrc, setMapSrc] = useState("");
  const [selectedHospital, setSelectedHospital] = useState<any>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [userLocation, setUserLocation] = useState<{lat: number, lng: number} | null>(null);

  // Get user's current location and set initial map
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation({ lat: latitude, lng: longitude });
          // Show map centered on user's location
          setMapSrc(`https://maps.google.com/maps?q=${latitude},${longitude}&z=14&output=embed`);
          
          // Fetch nearby hospitals
          fetch(`/api/hospitals?lat=${latitude}&lng=${longitude}`)
            .then(res => res.json())
            .then(data => {
              setHospitals(data);
              if (data.length > 0) {
                setMapSrc(`https://maps.google.com/maps?q=${encodeURIComponent(data[0].name)}&output=embed`);
              }
            })
            .catch(err => console.error(err));
        },
        (error) => {
          console.error("Error getting location:", error);
          // Fallback to default hospitals if location not available
          fetch("/api/hospitals")
            .then(res => res.json())
            .then(data => {
              setHospitals(data);
              if (data.length > 0) {
                setMapSrc(`https://maps.google.com/maps?q=${encodeURIComponent(data[0].name)}&output=embed`);
              }
            })
            .catch(err => console.error(err));
        }
      );
    } else {
      // Fallback if geolocation not supported
      fetch("/api/hospitals")
        .then(res => res.json())
        .then(data => {
          setHospitals(data);
          if (data.length > 0) {
            setMapSrc(`https://maps.google.com/maps?q=${encodeURIComponent(data[0].name)}&output=embed`);
          }
        })
        .catch(err => console.error(err));
    }
  }, []);

  // Search hospitals
  const searchHospitals = (value: string) => {
    setSearch(value);

    fetch(`/api/hospitals?q=${value}`)
      .then(res => res.json())
      .then(data => {
        setHospitals(data);
        if (data.length > 0) {
          setMapSrc(`https://maps.google.com/maps?q=${encodeURIComponent(data[0].name)}&output=embed`);
        } else {
          setMapSrc("https://maps.google.com/maps?q=hospitals%20near%20me&output=embed");
        }
      })
      .catch(err => console.error(err));
  };

  const handleBook = (hospital: any) => {
    const now = new Date();
    fetch("/api/book-appointment", { 
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ 
        doctor: hospital.name, 
        date: getLocalDateString(now),
        time: getLocalTimeString(now)
      })
    })
      .then(res => {
        if (!res.ok) {
          throw new Error("Failed to book appointment");
        }
        return res.json();
      })
      .then(data => alert(data.message))
      .catch(err => alert(err.message));
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
          <Building2 className="text-white" size={24} />
        </div>
        <div>
          <h1 className="text-3xl font-bold">Nearby Hospitals</h1>
          <p className="text-slate-500">Find and book appointments at hospitals near you</p>
        </div>
      </div>

      {/* SEARCH BOX */}
      <Input
        type="text"
        placeholder="Search hospitals (e.g. KIMS, Yashoda)"
        value={search}
        onChange={(e) => searchHospitals(e.target.value)}
        className="h-12"
      />

      {/* MAP */}
      <div className="rounded-xl overflow-hidden shadow-lg border border-slate-200">
        <iframe
          key={mapSrc}
          width="100%"
          height="200"
          style={{ border: 0 }}
          loading="lazy"
          src={mapSrc}
          title="Hospital Location Map"
        />
      </div>

      {/* Hospital List */}
      <div className="space-y-4">
        {hospitals.map((h, i) => (
          <Card 
            key={i} 
            onClick={() => setMapSrc(`https://maps.google.com/maps?q=${encodeURIComponent(h.name)}&output=embed`)} 
            className="cursor-pointer hover:shadow-xl transition-all duration-200 hover:-translate-y-1 border border-slate-200/60"
          >
            <CardContent className="p-5">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-slate-800">{h.name}</h3>
                  
                  <div className="flex gap-4 text-sm text-slate-500 mt-2">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} className="text-teal-600" /> {h.distance || "Nearby"}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star size={14} className="text-amber-500" fill="currentColor" /> {h.rating || "4.5"}
                    </span>
                  </div>

                  <div className="flex gap-4 mt-3">
                    <span className="flex items-center gap-1 text-sm bg-slate-100 px-3 py-1 rounded-full">
                      <Clock size={14} className="text-slate-600" /> Wait: {h.wait || "20 min"}
                    </span>
                    <span className="flex items-center gap-1 text-sm bg-slate-100 px-3 py-1 rounded-full">
                      <Users size={14} className="text-slate-600" /> {h.doctors || "Available"}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    variant="outline"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedHospital(h);
                      setDetailsOpen(true);
                    }}
                  >
                    Details
                  </Button>

                  <Button
                    size="sm"
                    className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleBook(h);
                    }}
                  >
                    Book <ChevronRight size={16} />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Hospital Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl">{selectedHospital?.name}</DialogTitle>
            <DialogDescription>
              Hospital Information
            </DialogDescription>
          </DialogHeader>
          {selectedHospital && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <MapPin className="h-5 w-5 text-teal-600" />
                <span className="font-medium">Distance: {selectedHospital.distance || "Nearby"}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <Star className="h-5 w-5 text-amber-500" fill="currentColor" />
                <span className="font-medium">Rating: {selectedHospital.rating || "4.5"} / 5</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <Clock className="h-5 w-5 text-teal-600" />
                <span className="font-medium">Wait Time: {selectedHospital.wait || "20 min"}</span>
              </div>
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <Users className="h-5 w-5 text-teal-600" />
                <span className="font-medium">Doctors: {selectedHospital.doctors || "Available"}</span>
              </div>
              <div className="pt-2 border-t">
                <p className="text-sm text-slate-500">
                  This hospital is equipped with emergency services and has 
                  qualified medical staff available 24/7.
                </p>
              </div>
              <Button 
                className="w-full bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-600 hover:to-cyan-600"
                onClick={() => {
                  setDetailsOpen(false);
                  handleBook(selectedHospital);
                }}
              >
                Book Appointment
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
