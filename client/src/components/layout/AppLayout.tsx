import { Link, useLocation } from "wouter";
import { HeartPulse, Home, Building2, Users, Droplets, Pill, User, Siren } from "lucide-react";

export default function AppLayout({ children, role }: any) {
  const [location] = useLocation();

  // ===============================
  // MENU BASED ON ROLE
  // ===============================

  const patientMenu = [
    { name: "Home", path: "/", icon: Home },
    { name: "Hospitals", path: "/hospitals", icon: Building2 },
    { name: "Queue", path: "/queue", icon: Users },
    { name: "SOS", path: "/emergency", icon: Siren },
    { name: "Blood", path: "/blood-network", icon: Droplets },
    { name: "Remedies", path: "/remedies", icon: Pill },
    { name: "Profile", path: "/profile", icon: User },
  ];

  const doctorMenu = [
    { name: "Control Room", path: "/", icon: Home },
  ];

  const menu = role === "doctor" ? doctorMenu : patientMenu;

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">

      {/* SIDEBAR */}
      <aside className="w-64 bg-white/80 backdrop-blur-lg border-r border-slate-200/50 p-6 shadow-lg">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
            <HeartPulse className="text-white" size={22} />
          </div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">
            HealthQueue
          </h1>
        </div>

        <nav className="space-y-1.5">
          {menu.map((item) => {
            const Icon = item.icon;
            const isActive = location === item.path;
            return (
              <Link key={item.path} href={item.path}>
                <div
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-teal-500 to-cyan-500 text-white shadow-lg shadow-teal-500/25 font-medium"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <Icon size={18} />
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-8 overflow-y-auto">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
