import { Router } from "express";
import prisma from "../lib/prisma.js";

const router = Router();

router.get("/health", async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({ status: "ok", db: "connected" });
  } catch (err) {
    console.error("[health] Database check failed:", err?.message || err);
    return res.status(503).json({
      status: "error",
      db: "disconnected",
    });
  }
});

export default router;
