import type { Express } from "express";
import type { Server } from "http";
import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // =====================================================
  // 📱 TWILIO SMS CONFIGURATION
  // =====================================================
  // To enable SMS, add these to your .env file:
  // TWILIO_ACCOUNT_SID=your_account_sid
  // TWILIO_AUTH_TOKEN=your_auth_token
  // TWILIO_PHONE_NUMBER=+1234567890
  
  const twilioConfig = {
    accountSid: process.env.TWILIO_ACCOUNT_SID,
    authToken: process.env.TWILIO_AUTH_TOKEN,
    phoneNumber: process.env.TWILIO_PHONE_NUMBER,
  };

  const isTwilioConfigured = twilioConfig.accountSid && twilioConfig.authToken && twilioConfig.phoneNumber;

  console.log("Twilio SMS:", isTwilioConfigured ? "✅ Configured" : "⚠️ Not configured (demo mode)");

  // =====================================================
  // 📱 SEND SOS SMS ENDPOINT
  // =====================================================
  app.post("/api/send-sos", async (req, res) => {
    const { contacts, latitude, longitude } = req.body;

    if (!contacts || contacts.length === 0) {
      return res.json({ success: false, message: "No contacts provided" });
    }

    const sosMessage = `🚨 EMERGENCY! I need help! My location: https://maps.google.com/?q=${latitude},${longitude}`;

    // If Twilio is not configured, return demo response
    if (!isTwilioConfigured) {
      console.log("Demo mode - SMS would be sent to:", contacts);
      return res.json({ 
        success: true, 
        demo: true,
        message: "Demo mode: SMS would be sent to contacts",
        contacts,
        messageText: sosMessage
      });
    }

    // Send real SMS via Twilio
    try {
      const results = [];
      for (const contact of contacts) {
        const response = await fetch(
          `https://api.twilio.com/2010-04-01/Accounts/${twilioConfig.accountSid}/Messages.json`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded",
              "Authorization": "Basic " + Buffer.from(twilioConfig.accountSid + ":" + twilioConfig.authToken).toString("base64"),
            },
            body: new URLSearchParams({
              To: contact.phone,
              From: twilioConfig.phoneNumber!,
              Body: sosMessage,
            }),
          }
        );

        const data = await response.json();
        results.push({ contact: contact.phone, success: response.ok, data });
        
        if (!response.ok) {
          console.error("Twilio error:", data);
        }
      }

      const allSuccessful = results.every(r => r.success);
      res.json({ 
        success: allSuccessful, 
        results 
      });
    } catch (error) {
      console.error("SMS sending error:", error);
      res.json({ success: false, message: "Failed to send SMS" });
    }
  });

  // ===============================
  // GROQ INIT
  // ===============================
  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
  });

  console.log(
    "Groq Key Loaded:",
    process.env.GROQ_API_KEY ? "YES ✅" : "NO ❌"
  );

  // =====================================================
  // 🏥 PATIENT HOSPITAL LIST
  // =====================================================
  app.get("/api/hospitals", (_req, res) => {
    res.json([
      { name: "KIMS Hospital", distance: "2 km", rating: 4.5, wait: "20 min" },
      { name: "Yashoda Hospital", distance: "3 km", rating: 4.2, wait: "15 min" },
      { name: "Apollo Hospital", distance: "5 km", rating: 4.8, wait: "10 min" },
      { name: "Max Hospital", distance: "4 km", rating: 4.3, wait: "25 min" },
    ]);
  });

  // =====================================================
  // 🧾 QUEUE MEMORY DATABASE
  // =====================================================
  let servingToken = 1;
  let nextToken = 1;
  let queue: number[] = [];

  // auto queue movement
  setInterval(() => {
    if (queue.length > 0) {
      servingToken = queue.shift()!;
      console.log("Now serving:", servingToken);
    }
  }, 20000);

  // queue status
  app.get("/api/queue", (_req, res) => {
    const myToken = queue[0] ?? nextToken;

    const peopleAhead =
      queue.indexOf(myToken) >= 0
        ? queue.indexOf(myToken)
        : 0;

    res.json({
      currentToken: myToken,
      servingToken,
      waitTime: `${peopleAhead * 5} min`,
      peopleAhead,
      queue,
    });
  });

  // book appointment
  app.post("/api/book-appointment", (req, res) => {
    const { doctor, date, time } = req.body;

    const token = nextToken++;
    queue.push(token);

    res.json({
      message: `Appointment booked with ${doctor} on ${date} at ${time}. Token #${token}`,
    });
  });

  // swap tokens
  app.post("/api/swap", (req, res) => {
    const { myToken, swapToken } = req.body;

    const i1 = queue.indexOf(Number(myToken));
    const i2 = queue.indexOf(Number(swapToken));

    if (i1 === -1 || i2 === -1) {
      return res.json({ message: "Swap failed" });
    }

    [queue[i1], queue[i2]] = [queue[i2], queue[i1]];

    res.json({
      message: `Tokens swapped ${myToken} ↔ ${swapToken}`,
    });
  });

  // =====================================================
  // 🧑‍⚕️ DOCTOR CONTROL ROOM (NEW — DIFFERENT DASHBOARD)
  // =====================================================

  let hospitalStatus = [
    { id: 1, name: "KIMS Hospital", patients: 45, doctors: 2, emergency: false },
    { id: 2, name: "Yashoda Hospital", patients: 8, doctors: 5, emergency: false },
    { id: 3, name: "Apollo Hospital", patients: 60, doctors: 3, emergency: true },
  ];

  // Doctor dashboard data
  app.get("/api/doctor/control-room", (_req, res) => {

    const data = hospitalStatus.map(h => {

      const load = h.patients / h.doctors;

      let status = "Balanced 🟢";
      let aiSuggestion = "No action required";

      if (h.emergency) {
        status = "Emergency 🔴";
        aiSuggestion = "Immediate doctor shift required!";
      } else if (load > 15) {
        status = "Overloaded 🟠";
        aiSuggestion = "AI recommends shifting doctors here.";
      } else if (load < 5) {
        aiSuggestion = "Doctors can relocate from this hospital.";
      }

      return {
        ...h,
        waitingPatients: Math.max(h.patients - h.doctors * 10, 0),
        status,
        aiSuggestion,
      };
    });

    res.json(data);
  });

  // Doctor shift hospital
  app.post("/api/doctor/shift", (req, res) => {

    const { hospitalId } = req.body;

    const hospital = hospitalStatus.find(
      h => h.id === hospitalId
    );

    if (!hospital) {
      return res.json({ message: "Hospital not found" });
    }

    hospital.doctors += 1;

    res.json({
      message: `Doctor shifted to ${hospital.name}`,
    });
  });

  // =====================================================
  // 🤖 AI HEALTH CHAT + AUTO EMERGENCY DETECTION
  // =====================================================
  app.post("/api/ai-remedy", async (req, res) => {

    try {
      const { question } = req.body;

      if (!question) {
        return res.json({ answer: "Please type a symptom." });
      }

      const emergencyWords = [
        "chest pain",
        "breathing",
        "stroke",
        "unconscious",
        "fainting"
      ];

      const lower = question.toLowerCase();

      const emergency = emergencyWords.some(w =>
        lower.includes(w)
      );

      if (emergency) {
        return res.json({
          emergency: true,
          answer:
            "🚨 Possible emergency detected. Please seek immediate medical help.",
          notify: [
            { name: "Mom", phone: "9876543210" },
            { name: "Dad", phone: "9123456780" }
          ]
        });
      }

      const completion = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content:
              "You are a medical assistant giving safe home remedies briefly.",
          },
          {
            role: "user",
            content: question,
          },
        ],
      });

      const reply =
        completion.choices?.[0]?.message?.content ||
        "No response";

      res.json({ answer: reply });

    } catch (err) {
      console.error(err);
      res.json({ answer: "AI error" });
    }
  });

  // =====================================================
  return httpServer;
}