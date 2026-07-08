import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import session from "express-session";
import { google } from "googleapis";
import { GoogleAuth } from "google-auth-library";

dotenv.config();

const app = express();

app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5174",
    credentials: true,
  })
);

app.use(express.json({ limit: "25mb" }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "local-dev-secret",
    resave: false,
    saveUninitialized: false,
    proxy: true,
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: "none",
      maxAge: 1000 * 60 * 60 * 8,
    },
  })
);

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

const scopes = [
  "openid",
  "email",
  "profile",
  "https://www.googleapis.com/auth/cloud-platform.read-only",
];

const agentUrls = {
  landingZone: process.env.LANDING_ZONE_AGENT_URL,
  security: process.env.SECURITY_AGENT_URL,
  migration: process.env.MIGRATION_AGENT_URL,
  finops: process.env.FINOPS_AGENT_URL,
  terraform: process.env.TERRAFORM_AGENT_URL,
};

app.get("/", (req, res) => {
  res.send("CloudOps Orchestrator is running");
});

app.get("/auth/google", (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: scopes,
  });

  res.redirect(url);
});

app.get("/auth/google/callback", async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.redirect(`${process.env.FRONTEND_URL}/?auth=failed`);
    }

    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      version: "v2",
      auth: oauth2Client,
    });

    const { data: profile } = await oauth2.userinfo.get();

    req.session.googleTokens = tokens;
    req.session.user = {
      email: profile.email,
      name: profile.name,
      picture: profile.picture,
    };

    req.session.save((error) => {
      if (error) {
        console.error("Session save failed:", error.message);
        return res.redirect(`${process.env.FRONTEND_URL}/?auth=failed`);
      }

      return res.redirect(`${process.env.FRONTEND_URL}/?auth=success`);
    });
  } catch (error) {
    console.error("OAuth callback failed:", error.message);
    res.redirect(`${process.env.FRONTEND_URL}/?auth=failed`);
  }
});

app.get("/api/auth/me", (req, res) => {
  if (!req.session.user || !req.session.googleTokens) {
    return res.status(401).json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    user: req.session.user,
  });
});

app.post("/api/auth/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid", {
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });

    res.json({ ok: true });
  });
});

app.post("/api/landing-zone/scan", async (req, res) => {
  return proxyToAgent(req, res, "landingZone", "/scan");
});

app.post("/api/security-posture/scan", async (req, res) => {
  return proxyToAgent(req, res, "security", "/scan");
});

app.post("/api/finops/scan", async (req, res) => {
  return proxyToAgent(req, res, "finops", "/scan");
});

app.post("/api/migration/analyze", async (req, res) => {
  return proxyToAgent(req, res, "migration", "/analyze");
});

app.post("/api/terraform/analyze", async (req, res) => {
  return proxyToAgent(req, res, "terraform", "/analyze");
});

async function proxyToAgent(req, res, agentName, path) {
  const agentUrl = agentUrls[agentName];

  if (!agentUrl) {
    return res.status(500).json({
      error: `Missing ${agentName} agent URL`,
    });
  }

  if (!req.session.googleTokens) {
    return res.status(401).json({
      error: "Google login required. Please sign in first.",
    });
  }

  try {
    const response = await callPrivateCloudRun({
      url: `${agentUrl}${path}`,
      audience: agentUrl,
      body: {
        ...req.body,
        userEmail: req.session.user?.email || "signed-in-user",
        googleTokens: req.session.googleTokens,
      },
    });

    res.status(response.status).json(response.data);
  } catch (error) {
    console.error(`${agentName} proxy failed:`, error.message);

    res.status(500).json({
      error: `${agentName} agent failed`,
      details: error.message,
    });
  }
}

async function callPrivateCloudRun({ url, audience, body }) {
  const auth = new GoogleAuth();
  const client = await auth.getIdTokenClient(audience);

  const response = await client.request({
    url,
    method: "POST",
    data: body,
    headers: {
      "Content-Type": "application/json",
    },
  });

  return {
    status: response.status,
    data: response.data,
  };
}

const PORT = process.env.PORT || 8080;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`CloudOps orchestrator running on port ${PORT}`);
});