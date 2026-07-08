import express from "express";
import dotenv from "dotenv";
import { runSecurityPostureAgent } from "./agent.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "25mb" }));

app.get("/", (req, res) => {
  res.send("Security Posture Agent is running");
});

app.post("/scan", async (req, res) => {
  try {
    const { orgId, userEmail, googleTokens } = req.body;

    if (!orgId) return res.status(400).json({ error: "Missing orgId" });
    if (!googleTokens) return res.status(401).json({ error: "Missing Google tokens" });

    const result = await runSecurityPostureAgent({
      orgId,
      userEmail,
      googleTokens,
    });

    res.json(result);
  } catch (error) {
    console.error("Security agent failed:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Security Posture Agent running on port ${PORT}`);
});