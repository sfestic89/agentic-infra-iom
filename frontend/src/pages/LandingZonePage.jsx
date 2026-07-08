import {
  Cloud,
  Route,
  ShieldCheck,
  Radar,
  Play,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import DomainCard from "../components/DomainCard";

export default function LandingZonePage({
  user,
  orgId,
  setOrgId,
  scanResult,
  loading,
  error,
  runLandingZoneScan,
}) {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">GCP Landing Zone</p>
          <h2>Run maturity analysis for a specific GCP organization.</h2>
          <p>
            Login with Google first. The backend uses your Google OAuth session
            to collect GCP evidence and run the Landing Zone AI assessment.
          </p>

          {!user ? (
            <div className="errorBox">
              <XCircle size={18} />
              <strong>Google login required</strong>
              <span>Sign in with Google before running the assessment.</span>
            </div>
          ) : (
            <div className="scanControls landingControls">
              <input
                className="orgInput"
                placeholder="GCP Org ID"
                value={orgId}
                onChange={(e) => setOrgId(e.target.value)}
              />

              <button
                className="primaryBtn"
                onClick={runLandingZoneScan}
                disabled={!orgId.trim() || loading}
              >
                <Play size={16} />
                {loading ? "Running AI assessment..." : "Run Analysis"}
              </button>
            </div>
          )}

          {scanResult && (
            <div className="scanResult">
              <CheckCircle2 size={18} />
              <strong>Maturity Score: {scanResult.score}/100</strong>
              <span>User: {scanResult.userName}</span>
              <span>Organization ID: {scanResult.orgId}</span>
              <span>Level: {scanResult.maturityLevel}</span>
              <span>Projects scanned: {scanResult.projectCount}</span>
            </div>
          )}

          {error && (
            <div className="errorBox">
              <XCircle size={18} />
              <strong>GCP access unsuccessful</strong>
              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="riskBox">
          {error ? (
            <XCircle size={24} />
          ) : scanResult ? (
            <CheckCircle2 size={24} />
          ) : (
            <Cloud size={24} />
          )}
          <span>Assessment Scope</span>
          <strong>
            {loading
              ? "Collecting GCP evidence and running AI assessment"
              : error
              ? "Check Google account access and GCP Org ID"
              : scanResult
              ? `${scanResult.maturityLevel} maturity detected`
              : user
              ? "Waiting for GCP Org ID"
              : "Waiting for Google login"}
          </strong>
        </div>
      </section>

      {scanResult?.domains && (
        <section className="grid">
          <DomainCard
            title="Resource Hierarchy"
            domain={scanResult.domains.resourceHierarchy}
            icon={Cloud}
            accent="cyan"
          />
          <DomainCard
            title="Networking"
            domain={scanResult.domains.networking}
            icon={Route}
            accent="violet"
          />
          <DomainCard
            title="IAM"
            domain={scanResult.domains.iam}
            icon={ShieldCheck}
            accent="emerald"
          />
          <DomainCard
            title="Security"
            domain={scanResult.domains.security}
            icon={Radar}
            accent="red"
          />
        </section>
      )}

      <section className="bottom">
        <div className="panel">
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Assessment Result</p>
              <h3>Landing Zone Maturity</h3>
            </div>
            <Cloud size={22} />
          </div>

          {scanResult ? (
            <>
              <div className="recommendation">
                <strong>
                  {scanResult.score}/100 — {scanResult.maturityLevel}
                </strong>
                <span>{scanResult.executiveSummary || scanResult.message}</span>
              </div>

              {scanResult.evidenceSummary && (
                <div className="recommendation">
                  <strong>Evidence collected</strong>
                  <span>Projects: {scanResult.evidenceSummary.projects}</span>
                  <span>Folders: {scanResult.evidenceSummary.folders}</span>
                  <span>Default networks: {scanResult.evidenceSummary.defaultNetworks}</span>
                  <span>Risky firewall rules: {scanResult.evidenceSummary.riskyFirewallRules}</span>
                  <span>Basic IAM bindings: {scanResult.evidenceSummary.basicIamBindings}</span>
                </div>
              )}
            </>
          ) : error ? (
            <div className="recommendation">
              <strong>Assessment blocked</strong>
              <span>{error}</span>
            </div>
          ) : (
            <div className="recommendation">
              <strong>No assessment run yet</strong>
              <span>Login with Google, enter GCP Org ID, then run the analysis.</span>
            </div>
          )}
        </div>

        <div className="panel recommendations">
          <p className="eyebrow">What the agent checks</p>
          <h3>Landing Zone domains</h3>

          <div className="recommendation">
            <strong>Resource hierarchy</strong>
            <span>Organization, folders, projects, and environment separation.</span>
          </div>
          <div className="recommendation">
            <strong>Networking</strong>
            <span>Default VPCs, firewall exposure, Shared VPC readiness, and guardrails.</span>
          </div>
          <div className="recommendation">
            <strong>IAM</strong>
            <span>Basic roles, inherited access, service account keys, and least privilege.</span>
          </div>
          <div className="recommendation">
            <strong>Security</strong>
            <span>Organization policies, preventative controls, and detective controls.</span>
          </div>
        </div>
      </section>

      {scanResult?.topFindings?.length > 0 && (
        <section className="panel migrationTablePanel">
          <p className="eyebrow">Detailed Findings</p>
          <h3>Why the score is {scanResult.score}/100</h3>

          {scanResult.topFindings.map((finding, index) => (
            <div className="recommendation" key={`${finding.domain}-${index}`}>
              <strong>
                {finding.severity} · {finding.domain}
              </strong>
              <span>{finding.finding}</span>
              <span>Evidence: {finding.evidence}</span>
              <span>Recommendation: {finding.recommendation}</span>
            </div>
          ))}
        </section>
      )}

      {scanResult?.prioritizedRecommendations?.length > 0 && (
        <section className="panel migrationTablePanel">
          <p className="eyebrow">Prioritized Recommendations</p>
          <h3>What needs to improve</h3>

          {scanResult.prioritizedRecommendations.map((item, index) => (
            <div className="recommendation" key={`${item.priority}-${index}`}>
              <strong>
                {item.priority} · {item.domain}
              </strong>
              <span>{item.recommendation}</span>
              <span>Expected impact: {item.expectedImpact}</span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}