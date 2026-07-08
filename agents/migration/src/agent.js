import { callGeminiJson } from "./gemini.js";

export async function runMigrationAgent({ inventory, userEmail }) {
  const normalizedInventory = normalizeInventory(inventory);

  const prompt = `
You are a senior Google Cloud migration strategist.

You are analyzing an application inventory uploaded by a user.
Use ONLY the supplied inventory. Do not invent applications, dependencies, ports, IPs, owners, or technologies.

The goal is to produce:
1. Application complexity assessment
2. Dependency-aware migration wave plan
3. Recommended 7R migration strategy
4. GCP target service recommendations
5. Risks and prerequisites

7R options:
- Rehost
- Replatform
- Refactor
- Repurchase
- Retire
- Retain
- Relocate

Wave planning rules:
- Wave 0 is for discovery, dependency cleanup, network preparation, landing zone readiness, and shared services.
- Wave 1 should contain low-complexity applications with few or no dependencies.
- Wave 2 should contain medium-complexity applications with manageable dependencies.
- Wave 3 should contain high-complexity applications with multiple dependencies.
- Wave 4 should contain critical systems, databases, shared platforms, or applications that many other apps depend on.
- Do not place an application in an earlier wave than its required dependency unless you explicitly explain why.
- Group tightly coupled applications together when separating them would create migration risk.
- Use dependencies, ports, IP addresses, technology, criticality, and ownership as evidence.

Return strict JSON only.

Required JSON schema:
{
  "userName": "${userEmail}",
  "summary": {
    "totalApplications": number,
    "estimatedWaves": number,
    "recommendedApproach": "string",
    "executiveSummary": "string"
  },
  "dependencyAnalysis": {
    "highlyConnectedApplications": ["string"],
    "sharedDependencies": ["string"],
    "networkConsiderations": ["string"],
    "migrationRisks": ["string"]
  },
  "applications": [
    {
      "appName": "string",
      "environment": "string",
      "dependencies": ["string"],
      "ports": ["string"],
      "ipAddresses": ["string"],
      "technology": "string",
      "criticality": "Low | Medium | High | Critical | Unknown",
      "complexity": "Low | Medium | High",
      "complexityRationale": "string",
      "recommended7R": "Rehost | Replatform | Refactor | Repurchase | Retire | Retain | Relocate",
      "sevenRRationale": "string",
      "targetGcpServices": ["string"],
      "wave": "Wave 0 | Wave 1 | Wave 2 | Wave 3 | Wave 4",
      "waveRationale": "string",
      "prerequisites": ["string"],
      "risks": ["string"]
    }
  ],
  "waves": [
    {
      "wave": "Wave 0 | Wave 1 | Wave 2 | Wave 3 | Wave 4",
      "objective": "string",
      "applications": ["string"],
      "rationale": "string",
      "entryCriteria": ["string"],
      "exitCriteria": ["string"],
      "risks": ["string"]
    }
  ],
  "recommendations": [
    {
      "priority": "P1 | P2 | P3",
      "recommendation": "string",
      "whyItMatters": "string",
      "howToImplement": ["string"]
    }
  ]
}

Inventory:
${JSON.stringify(normalizedInventory, null, 2)}
`;

  return callGeminiJson(prompt);
}

function normalizeInventory(inventory) {
  if (!Array.isArray(inventory)) {
    return [];
  }

  return inventory.map((row) => ({
    application:
      row.application ||
      row.app ||
      row.appName ||
      row.name ||
      "unknown-application",

    environment: row.environment || row.env || "unknown",

    dependencies: splitList(
      row.dependencies ||
        row.dependency ||
        row.dependsOn ||
        row.depends_on ||
        ""
    ),

    ports: splitList(row.ports || row.port || ""),

    ipAddresses: splitList(
      row.ipAddresses ||
        row.ip_addresses ||
        row.ips ||
        row.ip ||
        row.addresses ||
        ""
    ),

    technology:
      row.technology ||
      row.stack ||
      row.runtime ||
      row.platform ||
      "unknown",

    criticality:
      row.criticality ||
      row.businessCriticality ||
      row.priority ||
      "Unknown",

    owner: row.owner || row.team || row.applicationOwner || "unknown",
  }));
}

function splitList(value) {
  if (Array.isArray(value)) {
    return value.map(String).map((v) => v.trim()).filter(Boolean);
  }

  return String(value || "")
    .split(/[;,|]/)
    .map((v) => v.trim())
    .filter(Boolean);
}