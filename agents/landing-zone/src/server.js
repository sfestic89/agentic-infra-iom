import express from "express";
import dotenv from "dotenv";
import { runLandingZoneAgent } from "./agent.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "25mb" }));

app.get("/", (req, res) => {
  res.send("Landing Zone Agent is running");
});

app.post("/scan", async (req, res) => {
  try {
    const { orgId, userEmail, googleTokens } = req.body;

    if (!orgId) return res.status(400).json({ error: "Missing orgId" });
    if (!googleTokens) return res.status(401).json({ error: "Missing Google tokens" });

    const result = await runLandingZoneAgent({
      orgId,
      userEmail,
      googleTokens,
    });

    res.json(result);
  } catch (error) {
    console.error("Landing Zone agent failed:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Landing Zone Agent running on port ${PORT}`);
});