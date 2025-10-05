import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { connectDB } from "./utils/db.js";
import searchRoute from "./routes/search.js";
import freepikRoute from "./routes/Freepik.js"; // ✅ Corrected import name
import NasaData from "./models/NasaData.js";
import nasaRoute from "./routes/nasa.js";

const app = express();
const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.json());

// --- CORS ---
app.use(
  cors({
    origin: ["http://localhost:5173", "https://hackathon-frontend-6zcd.onrender.com"],
    credentials: true,
  })
);

// --- Health Check ---
app.get("/api/health", (req, res) => res.json({ ok: true }));

// --- API Routes ---
app.use("/api/search", searchRoute);
app.use("/api/freepik", freepikRoute); // ✅ Added your new Freepik route
// app.use("/api/deepai", deepaiRoute); // ❌ Removed old/undefined DeepAI route
app.use("/api", nasaRoute);


// --- Serve Frontend ---
app.use(express.static(path.join(__dirname, "..", "..", "dist")));
app.get("/", (req, res) => { // Added a wildcard to handle client-side routing
  res.sendFile(path.join(__dirname, "..", "..", "dist", "index.html"));
});

// --- Start server after DB connection ---
async function start() {
  try {
    await connectDB(process.env.MONGO_URI);
    console.log("✅ MongoDB connected");

    // Ensure indexes
    try {
      await NasaData.init();
      console.log("✅ Indexes ensured");
    } catch (err) {
      console.warn("⚠️ Index init warning:", err.message);
    }

    app.listen(PORT, HOST, () =>
      console.log(`🚀 Server running at http://localhost:${PORT}`)
    );
  } catch (err) {
    console.error("❌ Server start failed:", err);
    process.exit(1);
  }
}

start();