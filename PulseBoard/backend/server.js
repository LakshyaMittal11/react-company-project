const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

dotenv.config();

const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const publicRoutes = require("./routes/publicRoutes");
const mobileRoutes = require("./routes/mobileRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "100kb" }));

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/incidents", incidentRoutes);
app.use("/api/public", publicRoutes);
app.use("/api/mobile", mobileRoutes);
// Home Route
app.get("/", (req, res) => {
  res.json({
    message: "PulseBoard API is running!"
  });
});

// Health Check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    message: "PulseBoard backend is healthy"
  });
});

// Database Health Check
app.get("/api/db-health", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");

    res.status(200).json({
      status: "connected",
      database: "PostgreSQL",
      message: "Neon database connected successfully",
      time: result.rows[0].now
    });

  } catch (error) {
    console.error(error.message);

    res.status(503).json({
      error: {
        code: "DATABASE_ERROR",
        message: "Database connection failed",
        details: []
      }
    });
  }
});

// 404 Route
app.use((req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
      details: []
    }
  });
});

// Global Error Handling Middleware
app.use(errorMiddleware);

// Start Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`PulseBoard server running on port ${PORT}`);
});