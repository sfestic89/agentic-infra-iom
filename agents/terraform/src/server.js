import express from "express";
import dotenv from "dotenv";
import { runTerraformAgent } from "./agent.js";

dotenv.config();

const app = express();
app.use(express.json({ limit: "50mb" }));

app.get("/", (req, res) => {
  res.send("Terraform Agent is running");
});

app.post("/analyze", async (req, res) => {
  try {
    const { terraformFiles, userEmail } = req.body;

    if (!terraformFiles) {
      return res.status(400).json({ error: "Missing terraformFiles" });
    }

    const result = await runTerraformAgent({
      terraformFiles,
      userEmail,
    });

    res.json(result);
  } catch (error) {
    console.error("Terraform agent failed:", error);
    res.status(500).json({ error: error.message });
  }
});

const PORT = process.env.PORT || 8080;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Terraform Agent running on port ${PORT}`);
});