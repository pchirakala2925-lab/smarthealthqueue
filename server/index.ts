import express from "express";
import { createServer } from "http";
import { createServer as createViteServer } from "vite";
import { registerRoutes } from "./routes.js";

const app = express();
const httpServer = createServer(app);

app.use(express.json());

async function start() {
  // Register API routes including AI chatbot
  await registerRoutes(httpServer, app);

  // API route
  app.get("/api/test", (req, res) => {
    res.json({ message: "Backend working ✅" });
  });

  // Attach Vite (frontend)
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });

  app.use(vite.middlewares);

  const PORT = 3000;

  httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

start();