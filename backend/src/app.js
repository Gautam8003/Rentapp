import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import healthRouter from "./routes/health.js";
import listingsRouter from "./routes/listings.js";

const app = express();

const DEFAULT_ORIGINS = [
  "http://localhost:3000",
  "https://rent-app-lovat.vercel.app",
];

const allowedOrigins = (process.env.ALLOWED_ORIGINS || "")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""))
  .filter(Boolean);

const originAllowList = new Set(
  allowedOrigins.length > 0 ? allowedOrigins : DEFAULT_ORIGINS
);

// Security headers
app.use(helmet());

// Explicit CORS allow-list
app.use(
  cors({
    origin(origin, callback) {
      // Allow server-to-server / curl requests with no Origin header
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, "");
      if (originAllowList.has(normalized)) return callback(null, true);
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  })
);

// Body parsing with strict size limit
app.use(express.json({ limit: "1mb" }));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many requests, please try again shortly." },
});
app.use("/api", apiLimiter);

// Routes
app.get("/", (_req, res) => {
  res.json({
    service: "RentApp API",
    phase: 1,
    endpoints: ["/api/health", "/api/listings", "/api/listings/:id"],
  });
});

app.use("/api", healthRouter);
app.use("/api/listings", listingsRouter);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, _req, res, _next) => {
  if (err?.message?.startsWith("Origin not allowed by CORS")) {
    return res.status(403).json({ error: err.message });
  }
  console.error("[api] Unhandled error:", err);
  const status = Number.isInteger(err?.status) ? err.status : 500;
  return res.status(status).json({
    error:
      process.env.NODE_ENV === "production"
        ? "Internal server error"
        : err?.message || "Internal server error",
  });
});

export default app;
