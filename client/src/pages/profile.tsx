import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Plus,
  Heart,
  ShieldAlert,
  FileText,
  Settings,
  CreditCard,
  ChevronRight,
  Bell,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Profile() {

  // =============================
  // USER PROFILE STATE
  // =============================
  const [user, setUser] = useState({
    name: "Alex Johnson",
    blood: "O+",
    id: "HQ-8829-11",
  });

  // =============================
  // FAMILY MEMBERS STATE
  // =============================
  const [familyMembers, setFamilyMembers] = useState<any[]>([]);

  // =============================
  // LOAD SAVED DATA
  // =============================
  useEffect(() => {
    const savedUser = localStorage.getItem("hq_user");
    const savedFamily = localStorage.getItem("hq_family");

    if (savedUser) setUser(JSON.parse(savedUser));
    if (savedFamily) setFamilyMembers(JSON.parse(savedFamily));
  }, []);

  // =============================
  // AUTO SAVE
  // =============================
  useEffect(() => {
    localStorage.setItem("hq_user", JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem("hq_family", JSON.stringify(familyMembers));
  }, [familyMembers]);

  // =============================
  // EDIT PROFILE
  // =============================
  const editProfile = () => {
    const name = prompt("Enter your name", user.name);
    const blood = prompt("Enter blood group", user.blood);

    if (name && blood) {
      setUser({
        ...user,
        name,
        blood,
      });
    }
  };

  // =============================
  // ADD FAMILY MEMBER
  // =============================
  const addMember = () => {
    const name = prompt("Member name?");
    const relation = prompt("Relation?");
    const age = prompt("Age?");
    const blood = prompt("Blood group?");
    const phone = prompt("Phone number (for SOS)?");

    if (!name) return;

    const newMember = {
      name,
      relation,
      age,
      blood,
      phone,
      color: "bg-blue-100 text-blue-700",
    };

    setFamilyMembers([...familyMembers, newMember]);
  };

  // =============================
  // SETTINGS CLICK HANDLERS
  // =============================
  const openSetting = (label: string) => {
    alert(label + " settings coming soon ✅");
  };

  return (
    <div className="space-y-6 pb-20">

      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold font-display">
          Profile & Family
        </h1>

        <Button
          variant="ghost"
          size="icon"
          onClick={editProfile}
          className="rounded-full"
        >
          <Settings size={20} />
        </Button>
      </div>

      {/* USER PROFILE */}
      <div className="flex items-center gap-4 py-2">
        <Avatar className="w-20 h-20 border-2 border-primary/20 shadow-sm">
          <AvatarImage src="https://ui.shadcn.com/avatars/02.png" />
          <AvatarFallback className="text-xl bg-primary/10 text-primary font-semibold">
            {user.name.substring(0,2).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <div>
          <h2 className="text-2xl font-bold">{user.name}</h2>

          <p className="text-muted-foreground flex gap-2 mt-1">
            <span className="bg-secondary px-2 py-1 rounded-full text-sm flex items-center gap-1">
              <Heart size={12} className="text-red-500 fill-red-500" />
              {user.blood}
            </span>
            <span className="text-sm">ID: {user.id}</span>
          </p>
        </div>
      </div>

      {/* INFO CARDS */}
      <div className="grid grid-cols-2 gap-4">

        <Card className="cursor-pointer">
          <CardContent className="p-4 flex gap-3">
            <FileText />
            <div>
              <div className="font-semibold text-sm">
                Medical History
              </div>
              <div className="text-xs text-muted-foreground">
                Editable Soon
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer">
          <CardContent className="p-4 flex gap-3">
            <ShieldAlert />
            <div>
              <div className="font-semibold text-sm">
                Emergency Info
              </div>
              <div className="text-xs text-muted-foreground">
                Uses family contacts
              </div>
            </div>
          </CardContent>
        </Card>

      </div>

      {/* FAMILY */}
      <div className="space-y-4 mt-8">

        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold">
            Family Profiles
          </h3>

          <Button
            variant="outline"
            size="sm"
            onClick={addMember}
            className="gap-1"
          >
            <Plus size={14} /> Add Member
          </Button>
        </div>

        {familyMembers.map((member, idx) => (
          <Card key={idx}>
            <CardContent className="p-4 flex justify-between items-center">

              <div className="flex gap-4 items-center">
                <Avatar className="w-12 h-12">
                  <AvatarFallback className={member.color}>
                    {member.name.substring(0,2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div>
                  <h4 className="font-semibold flex gap-2">
                    {member.name}
                    <Badge variant="secondary">
                      {member.relation}
                    </Badge>
                  </h4>

                  <div className="text-xs text-muted-foreground">
                    {member.age} yrs • Blood: {member.blood}
                  </div>

                  <div className="text-xs text-muted-foreground">
                    📞 {member.phone}
                  </div>
                </div>
              </div>

              <ChevronRight size={18} />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* SETTINGS */}
      <div className="space-y-3 mt-8">
        <h3 className="text-xl font-bold">Settings</h3>

        <Card>
          {[
            { icon: Bell, label: "Notifications & Reminders" },
            { icon: CreditCard, label: "Payment Methods" },
            { icon: ShieldAlert, label: "Privacy & Security" },
          ].map((item, i) => (
            <div
              key={i}
              onClick={() => openSetting(item.label)}
              className="p-4 flex justify-between cursor-pointer hover:bg-secondary/40"
            >
              <div className="flex gap-3 items-center">
                <item.icon size={18} />
                {item.label}
              </div>

              <ChevronRight size={16} />
            </div>
          ))}
        </Card>
      </div>

      {/* SIGN OUT */}
      <Button
        variant="ghost"
        className="w-full text-destructive"
        onClick={() => alert("Signed Out (Demo)")}
      >
        Sign Out
      </Button>

    </div>
  );
}