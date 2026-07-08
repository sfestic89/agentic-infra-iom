import { callGeminiJson } from "./gemini.js";

export async function runTerraformAgent({ terraformFiles, userEmail }) {
  const prompt = `
You are a senior Google Cloud Terraform and platform engineering architect.

Analyze Terraform files for:
- security risks
- IAM risks
- networking risks
- missing labels
- cost risks
- drift-prone patterns
- module quality
- GCP best practices

Return strict JSON:
{
  "userName": "${userEmail}",
  "score": number,
  "riskLevel": "Low | Medium | High | Critical",
  "executiveSummary": "string",
  "findings": [
    {
      "severity": "Low | Medium | High | Critical",
      "category": "string",
      "file": "string",
      "finding": "string",
      "recommendation": "string"
    }
  ],
  "prioritizedRecommendations": [
    {
      "priority": "P1 | P2 | P3",
      "action": "string",
      "whyItMatters": "string",
      "howToImplement": ["string"]
    }
  ]
}

Terraform files:
${JSON.stringify(terraformFiles, null, 2)}
`;

  return callGeminiJson(prompt);
}