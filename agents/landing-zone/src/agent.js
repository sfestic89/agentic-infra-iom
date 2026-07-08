import { google } from "googleapis";
import { callGeminiJson } from "./gemini.js";

export async function runLandingZoneAgent({ orgId, userEmail, googleTokens }) {
  const auth = createOAuthClient(googleTokens);
  const evidence = await collectLandingZoneEvidence(auth, orgId);

  const prompt = `
You are a senior Google Cloud Landing Zone architect.

Use ONLY the supplied GCP evidence.

Assess:
- Resource hierarchy
- Networking
- IAM
- Security

Return strict JSON:
{
  "userName": "${userEmail}",
  "orgId": "${orgId}",
  "score": number,
  "maturityLevel": "Initial | Developing | Managed | Advanced",
  "executiveSummary": "string",
  "domains": {
    "resourceHierarchy": { "score": number, "maturityLevel": "Initial | Developing | Managed | Advanced", "summary": "string", "findings": [], "recommendations": [] },
    "networking": { "score": number, "maturityLevel": "Initial | Developing | Managed | Advanced", "summary": "string", "findings": [], "recommendations": [] },
    "iam": { "score": number, "maturityLevel": "Initial | Developing | Managed | Advanced", "summary": "string", "findings": [], "recommendations": [] },
    "security": { "score": number, "maturityLevel": "Initial | Developing | Managed | Advanced", "summary": "string", "findings": [], "recommendations": [] }
  },
  "topFindings": [],
  "prioritizedRecommendations": []
}

Evidence:
${JSON.stringify(evidence, null, 2)}
`;

  const result = await callGeminiJson(prompt);

  return {
    ...result,
    userName: userEmail,
    orgId,
    projectCount: evidence.projects.length,
    evidenceSummary: {
      projects: evidence.projects.length,
      folders: evidence.folders.length,
    },
  };
}

function createOAuthClient(tokens) {
  const client = new google.auth.OAuth2();
  client.setCredentials(tokens);
  return client;
}

async function collectLandingZoneEvidence(auth, orgId) {
  const crmV1 = google.cloudresourcemanager({ version: "v1", auth });
  const crmV2 = google.cloudresourcemanager({ version: "v2", auth });

  const organization = await crmV1.organizations.get({
    name: `organizations/${orgId}`,
  });

  const folders = await listFolders(crmV2, orgId);
  const projects = await listProjects(crmV1, orgId, folders);

  return {
    organization: organization.data,
    folders,
    projects,
  };
}

async function listFolders(crmV2, orgId) {
  try {
    const { data } = await crmV2.folders.search({
      requestBody: {
        query: `parent=organizations/${orgId}`,
      },
    });

    return data.folders || [];
  } catch {
    return [];
  }
}

async function listProjects(crmV1, orgId, folders) {
  const parents = [
    { type: "organization", id: orgId },
    ...folders.map((f) => ({
      type: "folder",
      id: f.name.replace("folders/", ""),
    })),
  ];

  const projects = [];

  for (const parent of parents) {
    try {
      const { data } = await crmV1.projects.list({
        filter: `parent.type:${parent.type} parent.id:${parent.id}`,
      });

      projects.push(...(data.projects || []));
    } catch {
      // ignore inaccessible parents
    }
  }

  return projects.filter((p) => p.lifecycleState === "ACTIVE");
}