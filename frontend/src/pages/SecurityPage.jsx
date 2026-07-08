import {
  ShieldCheck,
  Route,
  Cloud,
  Radar,
  Code2,
  FileText,
  Play,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import DomainCard from "../components/DomainCard";

export default function SecurityPage({
  user,
  securityOrgId,
  setSecurityOrgId,
  securityResult,
  securityLoading,
  securityError,
  runSecurityPostureScan,
}) {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Security Posture</p>
          <h2>Run deep security posture assessment for a GCP organization.</h2>
          <p>
            The security agent analyzes IAM, network exposure, service accounts,
            storage, Cloud SQL, GKE, Cloud Run, logging, and governance controls.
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
                value={securityOrgId}
                onChange={(e) => setSecurityOrgId(e.target.value)}
              />

              <button
                className="primaryBtn"
                onClick={runSecurityPostureScan}
                disabled={!securityOrgId.trim() || securityLoading}
              >
                <Play size={16} />
                {securityLoading ? "Running security scan..." : "Run Security Scan"}
              </button>
            </div>
          )}

          {securityError && (
            <div className="errorBox">
              <XCircle size={18} />
              <strong>Security scan failed</strong>
              <span>{securityError}</span>
            </div>
          )}

          {securityResult && (
            <div className="scanResult">
              <CheckCircle2 size={18} />
              <strong>Security Score: {securityResult.score}/100</strong>
              <span>User: {securityResult.userName}</span>
              <span>Organization ID: {securityResult.orgId}</span>
              <span>Risk Level: {securityResult.riskLevel}</span>
              <span>Projects scanned: {securityResult.projectCount}</span>
            </div>
          )}
        </div>

        <div className="riskBox">
          <ShieldCheck size={24} />
          <span>Security Agent</span>
          <strong>
            {securityLoading
              ? "Collecting security evidence"
              : securityResult
              ? `${securityResult.riskLevel} risk detected`
              : "Waiting for GCP Org ID"}
          </strong>
        </div>
      </section>

      {securityResult?.domains && (
        <section className="grid">
          <DomainCard
            title="Identity & Access"
            domain={securityResult.domains.identityAccess}
            icon={ShieldCheck}
            accent="cyan"
          />
          <DomainCard
            title="Network Security"
            domain={securityResult.domains.networkSecurity}
            icon={Route}
            accent="violet"
          />
          <DomainCard
            title="Data Protection"
            domain={securityResult.domains.dataProtection}
            icon={Cloud}
            accent="emerald"
          />
          <DomainCard
            title="Detection & Response"
            domain={securityResult.domains.detectionResponse}
            icon={Radar}
            accent="amber"
          />
          <DomainCard
            title="Workload Security"
            domain={securityResult.domains.workloadSecurity}
            icon={Code2}
            accent="red"
          />
          <DomainCard
            title="Governance & Compliance"
            domain={securityResult.domains.governanceCompliance}
            icon={FileText}
            accent="cyan"
          />
        </section>
      )}

      {securityResult && (
        <section className="bottom">
          <div className="panel">
            <p className="eyebrow">Security Summary</p>
            <h3>
              {securityResult.riskLevel} Risk · {securityResult.score}/100
            </h3>
            <p>{securityResult.executiveSummary}</p>

            {securityResult.evidenceSummary && (
              <div className="recommendation">
                <strong>Evidence collected</strong>
                <span>Projects: {securityResult.evidenceSummary.projects}</span>
                <span>Risky firewall rules: {securityResult.evidenceSummary.riskyFirewallRules}</span>
                <span>Public buckets: {securityResult.evidenceSummary.publicBuckets}</span>
                <span>Public Cloud SQL: {securityResult.evidenceSummary.publicSqlInstances}</span>
                <span>User-managed SA keys: {securityResult.evidenceSummary.userManagedServiceAccountKeys}</span>
              </div>
            )}
          </div>

          <div className="panel recommendations">
            <p className="eyebrow">Security Remediation</p>
            <h3>Prioritized actions</h3>

            {securityResult.prioritizedRemediation?.map((item, index) => (
              <div className="recommendation" key={`${item.priority}-${index}`}>
                <strong>
                  {item.priority} · {item.domain}
                </strong>
                <span>{item.action}</span>
                <span>Expected impact: {item.expectedImpact}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {securityResult?.criticalFindings?.length > 0 && (
        <section className="panel migrationTablePanel">
          <p className="eyebrow">Critical Findings</p>
          <h3>What needs attention</h3>

          {securityResult.criticalFindings.map((finding, index) => (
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
    </>
  );
}