const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

// Path Module (NEW)
const path = require("node:path");

dotenv.config();

const pool = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const incidentRoutes = require("./routes/incidentRoutes");
const publicRoutes = require("./routes/publicRoutes");
const mobileRoutes = require("./routes/mobileRoutes");
const errorMiddleware = require("./middleware/errorMiddleware");

// Profile Photo Authentication (NEW)
const authMiddleware = require("./middleware/authMiddleware");
const allowRoles = require("./middleware/roleMiddleware");

const app = express();


// ==========================================
// MIDDLEWARE
// ==========================================

app.use(cors());

app.use(express.json({ limit: "100kb" }));


// ==========================================
// PROFILE PHOTO SERVING (NEW)
// ==========================================

app.use(
  "/uploads/profile-photos",

  // Only authenticated customers
  authMiddleware,

  allowRoles("user"),

  // Customer can access only their own photo
  (req, res, next) => {

    const fileName = req.path.slice(1);

    const allowedFileName = new RegExp(
      `^customer-${req.user.id}-[a-f0-9-]{36}\\.webp$`
    );

    if (!allowedFileName.test(fileName)) {

      return res.status(404).json({
        error: {
          code: "IMAGE_NOT_FOUND",
          message: "Profile photo not found.",
          details: [],
        },
      });

    }

    next();

  },

  express.static(
    path.join(
      __dirname,
      "uploads",
      "profile-photos"
    ),
    {
      index: false,
      dotfiles: "deny",
      setHeaders: (res) => {
        res.setHeader(
          "X-Content-Type-Options",
          "nosniff"
        );

        res.setHeader(
          "Cache-Control",
          "private, no-store"
        );
      },
    }
  )
);


// ==========================================
// API ROUTES
// ==========================================

app.use("/api/auth", authRoutes);

app.use("/api/services", serviceRoutes);

app.use("/api/incidents", incidentRoutes);

app.use("/api/public", publicRoutes);

app.use("/api/mobile", mobileRoutes);


// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {

  res.json({
    message: "PulseBoard API is running!"
  });

});


// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {

  res.status(200).json({
    status: "ok",
    message: "PulseBoard backend is healthy"
  });

});


// ==========================================
// DATABASE HEALTH CHECK
// ==========================================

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


// ==========================================
// 404 ROUTE
// ==========================================

app.use((req, res) => {

  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "Route not found",
      details: []
    }
  });

});


// ==========================================
// GLOBAL ERROR HANDLING MIDDLEWARE
// ==========================================

app.use(errorMiddleware);


// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

  console.log(
    `PulseBoard server running on port ${PORT}`
  );

});