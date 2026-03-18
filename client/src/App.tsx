import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useEffect, useState } from "react";

import NotFound from "@/pages/not-found";
import AppLayout from "./components/layout/AppLayout";

import Dashboard from "./pages/dashboard";
import Hospitals from "./pages/hospitals";
import Queue from "./pages/queue";
import Emergency from "./pages/emergency";
import BloodNetwork from "./pages/blood-network";
import Remedies from "./pages/remedies";
import Profile from "./pages/profile";
import DoctorDashboard from "./pages/doctor-dashboard";
import AuthPage from "./pages/auth";

function Router() {

  // ✅ check saved login
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [, setLocation] = useLocation();

  useEffect(() => {
    const savedLogin = localStorage.getItem("hq_logged_in");
    if (savedLogin === "true") {
      setIsAuthenticated(true);
      // Redirect based on role
      const role = localStorage.getItem("hq_role");
      if (role === "doctor") {
        setLocation("/doctor");
      }
    }
  }, [setLocation]);

  // ===============================
  // SHOW LOGIN PAGE
  // ===============================
  if (!isAuthenticated) {
    // Clear any existing session when showing login page
    localStorage.removeItem("hq_logged_in");
    localStorage.removeItem("hq_phone");
    localStorage.removeItem("hq_role");
    
    return (
      <AuthPage
        onLogin={(role: "patient" | "doctor") => {
          setIsAuthenticated(true);
          // Redirect based on role
          if (role === "doctor") {
            setLocation("/doctor");
          } else {
            setLocation("/");
          }
        }}
      />
    );
  }

  // ===============================
  // APP AFTER LOGIN
  // ===============================
  return (
    <AppLayout>
      <Switch>
        <Route path="/" component={Dashboard}/>
        <Route path="/doctor" component={DoctorDashboard}/>
        <Route path="/hospitals" component={Hospitals}/>
        <Route path="/queue" component={Queue}/>
        <Route path="/emergency" component={Emergency}/>
        <Route path="/blood-network" component={BloodNetwork}/>
        <Route path="/remedies" component={Remedies}/>
        <Route path="/profile" component={Profile}/>
        <Route component={NotFound}/>
      </Switch>
    </AppLayout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}