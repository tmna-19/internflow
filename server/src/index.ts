import authRoutes from "./routes/auth.routes.js";
import applicationRoutes from "./routes/application.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import { prisma } from "./lib/prisma.js";
import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import aiRoutes from "./routes/ai.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:3000",
    credentials: true,
  })
);

app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/activities", activityRoutes);
app.use("/api/ai", aiRoutes);
app.get("/", (_req, res) => {
  res.json({
    message: "InternFlow API is running successfully!",
  });
});

app.get("/api/health/db", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "Database connected successfully!",
    });
  } catch (error) {
    console.error("Database connection failed:", error);

    res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`InternFlow server running on http://localhost:${PORT}`);
});
