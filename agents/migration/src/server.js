import express from "express";
import dotenv from "dotenv";
import { runMigrationAgent } from "./agent.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));

app.get("/", (req, res) => {
  res.send("Migration Agent is running");
});

app.post("/analyze", async (req, res) => {
  try {
    const { inventory, userEmail } = req.body;

    if (!inventory) {
      return res.status(400).json({ error: "Missing inventory" });
    }

    const result = await runMigrationAgent({
      inventory,
      userEmail,
    });

    res.json(result);
  } catch (error) {
    console.error("Migration agent failed:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Migration Agent running on port ${PORT}`);
});