import { google } from "googleapis";
import { callGeminiJson } from "./gemini.js";

export async function runSecurityPostureAgent({
  orgId,
  userEmail,
  googleTokens,
}) {
  const auth = createOAuthClient(googleTokens);
  const evidence = await collectSecurityEvidence(auth, orgId);

  const prompt = `
You are a senior Google Cloud security architect.

Use ONLY supplied evidence.

Assess:
- Identity & Access
- Network Security
- Data Protection
- Detection & Response
- Workload Security
- Governance & Compliance

Return strict JSON:
{
  "userName": "${userEmail}",
  "orgId": "${orgId}",
  "score": number,
  "riskLevel": "Low | Medium | High | Critical",
  "executiveSummary": "string",
  "domains": {
    "identityAccess": { "score": number, "riskLevel": "Low | Medium | High | Critical", "summary": "string", "findings": [], "recommendations": [] },
    "networkSecurity": { "score": number, "riskLevel": "Low | Medium | High | Critical", "summary": "string", "findings": [], "recommendations": [] },
    "dataProtection": { "score": number, "riskLevel": "Low | Medium | High | Critical", "summary": "string", "findings": [], "recommendations": [] },
    "detectionResponse": { "score": number, "riskLevel": "Low | Medium | High | Critical", "summary": "string", "findings": [], "recommendations": [] },
    "workloadSecurity": { "score": number, "riskLevel": "Low | Medium | High | Critical", "summary": "string", "findings": [], "recommendations": [] },
    "governanceCompliance": { "score": number, "riskLevel": "Low | Medium | High | Critical", "summary": "string", "findings": [], "recommendations": [] }
  },
  "criticalFindings": [],
  "prioritizedRemediation": []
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
      iamBindings: evidence.iamBindings.length,
    },
  };
}

function createOAuthClient(tokens) {
  const client = new google.auth.OAuth2();
  client.setCredentials(tokens);
  return client;
}

async function collectSecurityEvidence(auth, orgId) {
  const crmV1 = google.cloudresourcemanager({ version: "v1", auth });

  const { data: organization } = await crmV1.organizations.get({
    name: `organizations/${orgId}`,
  });

  const { data: projectData } = await crmV1.projects.list({
    filter: `parent.type:organization parent.id:${orgId}`,
  });

  const projects = projectData.projects || [];
  const iamBindings = [];

  try {
    const { data } = await crmV1.organizations.getIamPolicy({
      resource: `organizations/${orgId}`,
      requestBody: {},
    });

    iamBindings.push(...(data.bindings || []));
  } catch {
    // ignore
  }

  return {
    organization,
    projects,
    iamBindings,
  };
}