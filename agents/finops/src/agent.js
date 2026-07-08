import { google } from "googleapis";
import { callGeminiJson } from "./gemini.js";

export async function runFinOpsAgent({ orgId, userEmail, googleTokens }) {
  const auth = createOAuthClient(googleTokens);
  const evidence = await collectFinOpsEvidence(auth, orgId);

  const prompt = `
You are a senior Google Cloud FinOps architect.

Use ONLY supplied evidence.

Ground recommendations in:
- FinOps Framework
- Google Cloud cost management
- Budgets
- Labels
- Recommender
- Cost ownership
- Optimization governance

Return strict JSON:
{
  "userName": "${userEmail}",
  "orgId": "${orgId}",
  "score": number,
  "maturityLevel": "Initial | Developing | Managed | Optimized",
  "executiveSummary": "string",
  "domains": {
    "costVisibility": { "score": number, "maturityLevel": "Initial | Developing | Managed | Optimized", "summary": "string", "findings": [], "recommendations": [] },
    "taggingGovernance": { "score": number, "maturityLevel": "Initial | Developing | Managed | Optimized", "summary": "string", "findings": [], "recommendations": [] },
    "budgetControls": { "score": number, "maturityLevel": "Initial | Developing | Managed | Optimized", "summary": "string", "findings": [], "recommendations": [] },
    "resourceOptimization": { "score": number, "maturityLevel": "Initial | Developing | Managed | Optimized", "summary": "string", "findings": [], "recommendations": [] },
    "commitmentPlanning": { "score": number, "maturityLevel": "Initial | Developing | Managed | Optimized", "summary": "string", "findings": [], "recommendations": [] },
    "operationalExcellence": { "score": number, "maturityLevel": "Initial | Developing | Managed | Optimized", "summary": "string", "findings": [], "recommendations": [] }
  },
  "topFindings": [],
  "prioritizedRecommendations": [
    {
      "priority": "P1 | P2 | P3",
      "domain": "string",
      "action": "string",
      "whyItMatters": "string",
      "howToImplement": ["string"],
      "expectedSavingsOrImpact": "string",
      "effort": "Low | Medium | High",
      "finOpsPrinciple": "Inform | Optimize | Operate | Allocation | Accountability | Governance",
      "gcpServices": ["string"],
      "documentationLinks": [
        { "title": "string", "url": "string" }
      ]
    }
  ]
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
      billingAccounts: evidence.billingAccounts.length,
      budgets: evidence.budgets.length,
    },
  };
}

function createOAuthClient(tokens) {
  const client = new google.auth.OAuth2();
  client.setCredentials(tokens);
  return client;
}

async function collectFinOpsEvidence(auth, orgId) {
  const crmV1 = google.cloudresourcemanager({ version: "v1", auth });
  const cloudbilling = google.cloudbilling({ version: "v1", auth });
  const billingbudgets = google.billingbudgets({ version: "v1", auth });

  const { data: organization } = await crmV1.organizations.get({
    name: `organizations/${orgId}`,
  });

  const { data: projectData } = await crmV1.projects.list({
    filter: `parent.type:organization parent.id:${orgId}`,
  });

  const projects = projectData.projects || [];

  const billingAccounts = await safeListBillingAccounts(cloudbilling);
  const budgets = [];

  for (const account of billingAccounts) {
    budgets.push(...(await safeListBudgets(billingbudgets, account.name)));
  }

  return {
    organization,
    projects,
    billingAccounts,
    budgets,
    labelSummary: analyzeLabels(projects),
  };
}

async function safeListBillingAccounts(cloudbilling) {
  try {
    const { data } = await cloudbilling.billingAccounts.list({});
    return data.billingAccounts || [];
  } catch {
    return [];
  }
}

async function safeListBudgets(billingbudgets, billingAccountName) {
  try {
    const { data } = await billingbudgets.billingAccounts.budgets.list({
      parent: billingAccountName,
    });

    return data.budgets || [];
  } catch {
    return [];
  }
}

function analyzeLabels(projects) {
  const required = ["owner", "environment", "application", "cost-center"];
  const results = projects.map((p) => {
    const labels = p.labels || {};
    const missing = required.filter((key) => !labels[key]);

    return {
      projectId: p.projectId,
      labels,
      missing,
      compliant: missing.length === 0,
    };
  });

  return {
    required,
    totalProjects: projects.length,
    compliantProjects: results.filter((r) => r.compliant).length,
    unlabeledProjects: results.filter((r) => Object.keys(r.labels).length === 0)
      .length,
    projectResults: results,
  };
}