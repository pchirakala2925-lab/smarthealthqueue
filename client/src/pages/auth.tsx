import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";

import { HeartPulse, ShieldCheck, Smartphone, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/* ================================
   PROPS
================================ */
interface AuthPageProps {
  onLogin: (role: "patient" | "doctor") => void;
}

/* ================================
   COMPONENT
================================ */
export default function AuthPage({ onLogin }: AuthPageProps) {
  const [step, setStep] = useState<"phone" | "otp">("phone");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<"patient" | "doctor">("patient");
  const [isLoading, setIsLoading] = useState(false);

  // Demo OTP for hackathon
  const DEMO_OTP = "123456";

  /* ================================
     SEND OTP
  =================================*/
  const handleSendOTP = (e: React.FormEvent) => {
    e.preventDefault();

    if (!phone || phone.length < 10) {
      alert("Enter valid phone number");
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setStep("otp");

      // Demo OTP popup
      alert("Demo OTP: 123456");
    }, 1000);
  };

  /* ================================
     VERIFY OTP
  =================================*/
  const handleVerifyOTP = (value: string) => {
    if (value.length !== 6) return;

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);

      if (value === DEMO_OTP) {
        // save session
        localStorage.setItem("hq_logged_in", "true");
        localStorage.setItem("hq_phone", phone);
        localStorage.setItem("hq_role", role);

        // 🔥 LOGIN WITH ROLE
        onLogin(role);
      } else {
        alert("Invalid OTP ❌");
      }
    }, 800);
  };

  /* ================================
     UI
  =================================*/
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-600 via-slate-500 to-slate-600 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-teal-500/20 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl"></div>
      </div>
      
      <div className="w-full max-w-md space-y-8 relative z-10">

        {/* LOGO */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-white shadow-2xl shadow-emerald-500/25 mb-4">
            <HeartPulse size={36} />
          </div>

          <h1 className="text-4xl font-bold text-white">
            HealthQueue
          </h1>

          <p className="text-slate-400">
            Intelligent Healthcare Coordination
          </p>
        </div>

        {/* CARD */}
        <Card className="border border-white/20 bg-white/90 backdrop-blur-xl shadow-2xl rounded-3xl overflow-hidden">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl font-bold text-slate-800">
              {step === "phone" ? "Welcome Back" : "Verify Identity"}
            </CardTitle>

            <CardDescription className="text-slate-500">
              {step === "phone"
                ? "Login as Patient or Doctor"
                : `Enter OTP sent to ${phone}`}
            </CardDescription>
          </CardHeader>

          <CardContent>
            <AnimatePresence mode="wait">

              {/* ================= PHONE STEP ================= */}
              {step === "phone" ? (
                <motion.form
                  key="phone"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  onSubmit={handleSendOTP}
                  className="space-y-6 pt-4"
                >

                  {/* ROLE SELECTOR */}
                  <div className="flex gap-3">
                    <Button
                      type="button"
                      className={`w-full ${role === "patient" ? "bg-emerald-500 hover:bg-emerald-600" : "bg-slate-700 hover:bg-slate-600"}`}
                      onClick={() => setRole("patient")}
                    >
                      Patient
                    </Button>

                    <Button
                      type="button"
                      className={`w-full ${role === "doctor" ? "bg-cyan-500 hover:bg-cyan-600" : "bg-slate-700 hover:bg-slate-600"}`}
                      onClick={() => setRole("doctor")}
                    >
                      Doctor
                    </Button>
                  </div>

                  {/* PHONE INPUT */}
                  <div className="space-y-2">
                    <Label className="text-slate-700">Mobile Number</Label>

                    <div className="relative">
                      <Smartphone
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        size={18}
                      />

                      <Input
                        type="tel"
                        placeholder="Enter phone number"
                        className="pl-10 h-12 rounded-xl bg-slate-50 border-slate-300 text-slate-800 placeholder:text-slate-400"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-12 rounded-xl font-semibold bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 border-0"
                    disabled={isLoading}
                  >
                    {isLoading ? "Sending Code..." : "Send Verification Code"}
                    {!isLoading && <ArrowRight className="ml-2" size={18} />}
                  </Button>
                </motion.form>
              ) : (

                /* ================= OTP STEP ================= */
                <motion.div
                  key="otp"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6 pt-4 flex flex-col items-center"
                >
                  <Label className="text-slate-700">One-Time Password</Label>

                  <InputOTP
                    maxLength={6}
                    autoFocus
                    onComplete={handleVerifyOTP}
                  >
                    <InputOTPGroup className="gap-2">
                      {[0,1,2,3,4,5].map(i => (
                        <InputOTPSlot
                          key={i}
                          index={i}
                          className="w-12 h-14 rounded-xl text-lg font-bold bg-slate-50 border-slate-300 text-slate-800"
                        />
                      ))}
                    </InputOTPGroup>
                  </InputOTP>

                  <p className="text-sm text-slate-500">
                    Demo OTP: <b className="text-teal-600">123456</b>
                  </p>

                  <Button
                    variant="ghost"
                    className="text-slate-500 hover:text-slate-800 hover:bg-slate-100"
                    onClick={() => setStep("phone")}
                  >
                    Change Phone Number
                  </Button>
                </motion.div>
              )}

            </AnimatePresence>
          </CardContent>
        </Card>

        {/* FOOTER */}
        <div className="flex items-center justify-center gap-2 text-slate-300 text-sm">
          <ShieldCheck size={16} />
          <span>Secure authentication</span>
        </div>

      </div>
    </div>
  );
}
