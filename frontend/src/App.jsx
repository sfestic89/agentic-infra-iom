import React from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import "./App.css";

import { API_BASE } from "./config/api.js";

import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";

import Overview from "./pages/Overview.jsx";
import LandingZonePage from "./pages/LandingZonePage.jsx";
import SecurityPage from "./pages/SecurityPage.jsx";
import MigrationPage from "./pages/MigrationPage.jsx";
import FinOpsPage from "./pages/FinOpsPage.jsx";
import ComingSoonPage from "./pages/ComingSoonPage.jsx";

export default function App() {
  const [activePage, setActivePage] = React.useState("Overview");

  const [user, setUser] = React.useState(null);
  const [authLoading, setAuthLoading] = React.useState(true);
  const [authError, setAuthError] = React.useState("");

  const [orgId, setOrgId] = React.useState("");
  const [scanResult, setScanResult] = React.useState(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState("");

  const [securityOrgId, setSecurityOrgId] = React.useState("");
  const [securityResult, setSecurityResult] = React.useState(null);
  const [securityLoading, setSecurityLoading] = React.useState(false);
  const [securityError, setSecurityError] = React.useState("");

  const [migrationFile, setMigrationFile] = React.useState(null);
  const [migrationResult, setMigrationResult] = React.useState(null);
  const [migrationLoading, setMigrationLoading] = React.useState(false);
  const [migrationError, setMigrationError] = React.useState("");

  const [finOpsOrgId, setFinOpsOrgId] = React.useState("");
  const [finOpsResult, setFinOpsResult] = React.useState(null);
  const [finOpsLoading, setFinOpsLoading] = React.useState(false);
  const [finOpsError, setFinOpsError] = React.useState("");

  async function checkAuth() {
    setAuthLoading(true);

    try {
      const response = await fetch(`${API_BASE}/api/auth/me`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const data = await response.json();

      if (!response.ok || !data.authenticated) {
        setUser(null);
        return;
      }

      setUser(data.user);
      setAuthError("");
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const auth = params.get("auth");

    if (auth === "failed") {
      setAuthError("Google login failed. Try again.");
      window.history.replaceState({}, document.title, "/");
    }

    if (auth === "success") {
      window.history.replaceState({}, document.title, "/");
    }

    checkAuth();
  }, []);

  function loginWithGoogle() {
    window.location.href = `${API_BASE}/auth/google`;
  }

  async function logout() {
    await fetch(`${API_BASE}/api/auth/logout`, {
      method: "POST",
      credentials: "include",
    });

    setUser(null);
    setScanResult(null);
    setSecurityResult(null);
    setFinOpsResult(null);
    setMigrationResult(null);
    setError("");
    setSecurityError("");
    setFinOpsError("");
    setMigrationError("");
  }

  async function runLandingZoneScan() {
    if (!orgId.trim()) return;

    setLoading(true);
    setError("");
    setScanResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/landing-zone/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          orgId: orgId.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Login to GCP unsuccessful or organization access denied."
        );
      }

      setScanResult(data);
    } catch (err) {
      setError(
        err.message || "Login to GCP unsuccessful or organization access denied."
      );
    } finally {
      setLoading(false);
    }
  }

  async function runSecurityPostureScan() {
    if (!securityOrgId.trim()) return;

    setSecurityLoading(true);
    setSecurityError("");
    setSecurityResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/security-posture/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          orgId: securityOrgId.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Security posture assessment failed");
      }

      setSecurityResult(data);
    } catch (err) {
      setSecurityError(err.message || "Security posture assessment failed");
    } finally {
      setSecurityLoading(false);
    }
  }

  async function runFinOpsScan() {
    if (!finOpsOrgId.trim()) return;

    setFinOpsLoading(true);
    setFinOpsError("");
    setFinOpsResult(null);

    try {
      const response = await fetch(`${API_BASE}/api/finops/scan`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          orgId: finOpsOrgId.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "FinOps scan failed");
      }

      setFinOpsResult(data);
    } catch (err) {
      setFinOpsError(err.message || "FinOps scan failed");
    } finally {
      setFinOpsLoading(false);
    }
  }

  async function runMigrationAnalysis(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    setMigrationFile(file);
    setMigrationResult(null);
    setMigrationError("");
    setMigrationLoading(true);

    try {
      const inventory = await parseInventoryFile(file);

      if (!inventory.length) {
        throw new Error("No valid application rows found in uploaded file.");
      }

      const response = await fetch(`${API_BASE}/api/migration/analyze`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          inventory,
          fileName: file.name,
          fileType: file.type || "unknown",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Migration analysis failed");
      }

      setMigrationResult(data);
    } catch (err) {
      setMigrationError(err.message || "Migration analysis failed");
    } finally {
      setMigrationLoading(false);
      event.target.value = "";
    }
  }

  async function parseInventoryFile(file) {
    const extension = file.name.split(".").pop()?.toLowerCase();

    if (extension === "csv") return parseCsv(file);
    if (extension === "json") return parseJson(file);
    if (["xlsx", "xls"].includes(extension)) return parseExcel(file);

    throw new Error("Unsupported file type. Upload CSV, JSON, XLSX, or XLS.");
  }

  function parseCsv(file) {
    return new Promise((resolve, reject) => {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          if (result.errors?.length) {
            reject(new Error(result.errors[0].message));
            return;
          }

          resolve(normalizeInventoryRows(result.data));
        },
        error: (error) => reject(error),
      });
    });
  }

  async function parseJson(file) {
    const text = await file.text();
    const parsed = JSON.parse(text);

    if (Array.isArray(parsed)) {
      return normalizeInventoryRows(parsed);
    }

    if (Array.isArray(parsed.applications)) {
      return normalizeInventoryRows(parsed.applications);
    }

    if (Array.isArray(parsed.inventory)) {
      return normalizeInventoryRows(parsed.inventory);
    }

    throw new Error("JSON must be an array or contain applications/inventory array.");
  }

  async function parseExcel(file) {
    const buffer = await file.arrayBuffer();
    const workbook = XLSX.read(buffer, { type: "array" });
    const sheetName = workbook.SheetNames[0];

    if (!sheetName) {
      throw new Error("Excel file has no sheets.");
    }

    const worksheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(worksheet, { defval: "" });

    return normalizeInventoryRows(rows);
  }

  function normalizeInventoryRows(rows) {
    return rows
      .map((row) => ({
        application:
          row.application ||
          row.app ||
          row.appName ||
          row.name ||
          row.Application ||
          row["Application Name"] ||
          "",

        environment:
          row.environment ||
          row.env ||
          row.Environment ||
          "",

        dependencies:
          row.dependencies ||
          row.dependency ||
          row.dependsOn ||
          row.depends_on ||
          row.Dependencies ||
          row["Depends On"] ||
          "",

        ports:
          row.ports ||
          row.port ||
          row.Ports ||
          row.Port ||
          "",

        ipAddresses:
          row.ipAddresses ||
          row.ip_addresses ||
          row.ips ||
          row.ip ||
          row.addresses ||
          row["IP Addresses"] ||
          row["IP Address"] ||
          "",

        technology:
          row.technology ||
          row.stack ||
          row.runtime ||
          row.platform ||
          row.Technology ||
          "",

        criticality:
          row.criticality ||
          row.businessCriticality ||
          row.priority ||
          row.Criticality ||
          "",

        owner:
          row.owner ||
          row.team ||
          row.applicationOwner ||
          row.Owner ||
          "",
      }))
      .filter((row) => row.application);
  }

  return (
    <div className="app">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main">
        <Topbar
          activePage={activePage}
          user={user}
          authLoading={authLoading}
          loginWithGoogle={loginWithGoogle}
          logout={logout}
        />

        {activePage === "Overview" && (
          <Overview
            user={user}
            authError={authError}
            landingZoneResult={scanResult}
            landingZoneError={error}
            migrationResult={migrationResult}
            securityResult={securityResult}
            securityError={securityError}
            setActivePage={setActivePage}
          />
        )}

        {activePage === "Landing Zone" && (
          <LandingZonePage
            user={user}
            orgId={orgId}
            setOrgId={setOrgId}
            scanResult={scanResult}
            loading={loading}
            error={error}
            runLandingZoneScan={runLandingZoneScan}
          />
        )}

        {activePage === "Security" && (
          <SecurityPage
            user={user}
            securityOrgId={securityOrgId}
            setSecurityOrgId={setSecurityOrgId}
            securityResult={securityResult}
            securityLoading={securityLoading}
            securityError={securityError}
            runSecurityPostureScan={runSecurityPostureScan}
          />
        )}

        {activePage === "Migration" && (
          <MigrationPage
            migrationFile={migrationFile}
            migrationResult={migrationResult}
            migrationLoading={migrationLoading}
            migrationError={migrationError}
            runMigrationAnalysis={runMigrationAnalysis}
          />
        )}

        {activePage === "FinOps" && (
          <FinOpsPage
            user={user}
            finOpsOrgId={finOpsOrgId}
            setFinOpsOrgId={setFinOpsOrgId}
            finOpsResult={finOpsResult}
            finOpsLoading={finOpsLoading}
            finOpsError={finOpsError}
            runFinOpsScan={runFinOpsScan}
          />
        )}

        {![
          "Overview",
          "Landing Zone",
          "Security",
          "Migration",
          "FinOps",
        ].includes(activePage) && <ComingSoonPage activePage={activePage} />}
      </main>
    </div>
  );
}