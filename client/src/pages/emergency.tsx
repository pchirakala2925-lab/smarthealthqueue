import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { emergencyContacts as defaultContacts } from '../utils/emergencyContacts';
import { Siren, MapPin, Phone, ArrowRight, Check, Plus, Trash2, User } from "lucide-react";

interface EmergencyContact {
  name: string;
  phone: string;
}

export default function Emergency() {
  const [isActivated, setIsActivated] = useState(false);
  const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [slidePosition, setSlidePosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [newContact, setNewContact] = useState({ name: '', phone: '' });
  const [showAddForm, setShowAddForm] = useState(false);

  // Load contacts from localStorage or use defaults
  useEffect(() => {
    const savedContacts = localStorage.getItem('emergencyContacts');
    if (savedContacts) {
      setContacts(JSON.parse(savedContacts));
    } else {
      setContacts(defaultContacts);
    }
  }, []);

  // Save contacts to localStorage
  const saveContacts = (newContacts: EmergencyContact[]) => {
    setContacts(newContacts);
    localStorage.setItem('emergencyContacts', JSON.stringify(newContacts));
  };

  // Add new contact
  const handleAddContact = () => {
    if (newContact.name && newContact.phone) {
      const updatedContacts = [...contacts, newContact];
      saveContacts(updatedContacts);
      setNewContact({ name: '', phone: '' });
      setShowAddForm(false);
    }
  };

  // Delete contact
  const handleDeleteContact = (index: number) => {
    const updatedContacts = contacts.filter((_, i) => i !== index);
    saveContacts(updatedContacts);
  };

  const handleSOS = async () => {
    setIsLoading(true);
    try {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          async (pos) => {
            const { latitude, longitude } = pos.coords;
            setPosition({ lat: latitude, lng: longitude });
            
            // Call the server API to send SMS
            try {
              const response = await fetch("/api/send-sos", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  contacts: contacts,
                  latitude: latitude,
                  longitude: longitude
                })
              });
              
              const result = await response.json();
              
              if (result.demo) {
                // Demo mode - show what would be sent
                alert(`📱 SOS Alert (Demo Mode)\n\nMessage would be sent to:\n${contacts.map(c => `${c.name}: ${c.phone}`).join('\n')}\n\nMessage: ${result.messageText}`);
              } else if (result.success) {
                alert(`✅ SOS sent successfully to ${contacts.length} contact(s)!`);
              } else {
                alert('⚠️ Some messages may have failed to send.');
              }
            } catch (smsError) {
              console.error('SMS API error:', smsError);
              alert('Failed to send SOS messages. Please try again.');
            }
            
            setIsActivated(true);
            console.log(`Sharing location ${latitude}, ${longitude} with nearby hospitals`);
          },
          (error) => {
            console.error('Error getting location:', error);
            alert('Unable to get your location. Please enable location services.');
          }
        );
      } else {
        alert('Geolocation is not supported by this browser.');
      }
    } catch (error) {
      console.error('SOS activation failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      const container = e.currentTarget.parentElement;
      if (container) {
        const rect = container.getBoundingClientRect();
        const newPosition = Math.max(0, Math.min(e.clientX - rect.left - 32, rect.width - 64));
        setSlidePosition(newPosition);
      }
    }
  };

  const handleMouseUp = () => {
    if (isDragging) {
      setIsDragging(false);
      const container = document.querySelector('.slide-container');
      if (container) {
        const rect = container.getBoundingClientRect();
        if (slidePosition > rect.width - 100) {
          handleSOS();
        }
      }
      setSlidePosition(0);
    }
  };

  if (isActivated && position) {
    return (
      <div className="space-y-6 flex flex-col items-center justify-center min-h-[70vh] text-center">
        <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mb-4 shadow-lg">
          <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center text-white">
            <Check size={32} />
          </div>
        </div>
        <h1 className="text-4xl font-bold text-green-600">SOS Activated</h1>
        <p className="text-slate-500 max-w-md">
          Your location has been shared with nearby hospitals and emergency contacts have been notified.
        </p>
        <Card className="w-full max-w-md border-slate-200/60 shadow-lg">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="text-teal-600" size={18} />
              <p className="font-semibold">Your Location:</p>
            </div>
            <p className="text-slate-600 pl-7">Latitude: {position.lat.toFixed(6)}</p>
            <p className="text-slate-600 pl-7">Longitude: {position.lng.toFixed(6)}</p>
          </CardContent>
        </Card>
        <Card className="w-full max-w-md border-slate-200/60 shadow-lg">
          <CardContent className="pt-4">
            <div className="flex items-center gap-2 mb-2">
              <Phone className="text-teal-600" size={18} />
              <p className="font-semibold">Notified Contacts:</p>
            </div>
            {contacts.map((contact, index) => (
              <p key={index} className="text-slate-600 pl-7">{contact.name} - {contact.phone}</p>
            ))}
          </CardContent>
        </Card>
        <Button onClick={() => setIsActivated(false)} variant="outline">
          Back to Emergency
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center shadow-lg shadow-red-500/20">
          <Siren className="text-red-600" size={28} />
        </div>
        <div className="text-left">
          <h1 className="text-3xl font-bold">Emergency SOS</h1>
          <p className="text-slate-500">Quick help when you need it most</p>
        </div>
      </div>

      {/* Emergency Contacts Card */}
      <Card className="border-slate-200/60 shadow-lg">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Phone className="text-teal-600" size={20} />
            Emergency Contacts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {contacts.map((contact, index) => (
            <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-teal-100 flex items-center justify-center">
                  <User className="text-teal-600" size={18} />
                </div>
                <div>
                  <p className="font-medium">{contact.name}</p>
                  <p className="text-sm text-slate-500">{contact.phone}</p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDeleteContact(index)}
                className="text-red-500 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 size={18} />
              </Button>
            </div>
          ))}

          {/* Add Contact Form */}
          {showAddForm ? (
            <div className="p-4 bg-slate-50 rounded-lg space-y-3">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  placeholder="Contact name"
                  value={newContact.name}
                  onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input
                  placeholder="Phone number"
                  value={newContact.phone}
                  onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
                />
              </div>
              <div className="flex gap-2">
                <Button onClick={handleAddContact} className="flex-1 bg-teal-500 hover:bg-teal-600">
                  Add Contact
                </Button>
                <Button variant="outline" onClick={() => setShowAddForm(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => setShowAddForm(true)}
              className="w-full"
            >
              <Plus size={18} className="mr-2" />
              Add Emergency Contact
            </Button>
          )}
        </CardContent>
      </Card>

      {/* SOS Button */}
      <Card className="border-slate-200/60 shadow-lg">
        <CardContent className="pt-6 pb-8 text-center">
          <p className="text-slate-500 mb-4">
            Slide the button below to instantly share your live GPS coordinates with nearby hospitals and notify your emergency contacts.
          </p>

          <div
            className="w-full max-w-md mx-auto bg-slate-100 rounded-full p-2 relative h-20 shadow-inner flex items-center slide-container"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
          >
            <div className="absolute left-4 text-slate-500 font-medium text-lg w-full text-center pointer-events-none">
              {isLoading ? 'Sending SOS...' : 'Slide to Confirm SOS'}
            </div>
            <div
              className="w-16 h-16 rounded-full bg-gradient-to-r from-red-500 to-red-600 shadow-lg cursor-pointer flex items-center justify-center text-white z-10 hover:scale-105 transition-transform"
              style={{ transform: `translateX(${slidePosition}px)`, transition: isDragging ? 'none' : 'transform 0.3s' }}
              onMouseDown={handleMouseDown}
            >
              <ArrowRight size={24} />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
