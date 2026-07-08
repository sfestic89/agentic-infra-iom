import { VertexAI } from "@google-cloud/vertexai";

const project =
  process.env.GOOGLE_CLOUD_PROJECT ||
  process.env.GCLOUD_PROJECT ||
  process.env.GCP_PROJECT;

const location = process.env.VERTEX_AI_LOCATION || "us-central1";
const model = process.env.GEMINI_MODEL || "gemini-2.0-flash-001";

if (!project) {
  throw new Error(
    "Missing GOOGLE_CLOUD_PROJECT env var. Set GOOGLE_CLOUD_PROJECT in Cloud Run."
  );
}

const vertexAI = new VertexAI({
  project,
  location,
});

const generativeModel = vertexAI.getGenerativeModel({
  model,
  generationConfig: {
    temperature: 0.2,
    topP: 0.8,
    maxOutputTokens: 8192,
    responseMimeType: "application/json",
  },
});

export async function callGeminiJson(prompt) {
  const result = await generativeModel.generateContent({
    contents: [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ],
  });

  const text =
    result.response?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return extractJson(text);
}

function extractJson(text) {
  if (!text) {
    throw new Error("Empty Gemini response");
  }

  const cleaned = text
    .replace(/```json/g, "")
    .replace(/```/g, "")
    .trim();

  const firstBrace = cleaned.indexOf("{");
  const lastBrace = cleaned.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1) {
    throw new Error(`Gemini did not return valid JSON: ${cleaned}`);
  }

  const jsonText = cleaned.slice(firstBrace, lastBrace + 1);

  try {
    return JSON.parse(jsonText);
  } catch (error) {
    throw new Error(`Failed to parse Gemini JSON: ${error.message}`);
  }
}