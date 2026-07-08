import {
  WalletCards,
  Tags,
  Gauge,
  PiggyBank,
  BarChart3,
  Settings2,
  Play,
  CheckCircle2,
  XCircle,
  TrendingUp,
  CircleDollarSign,
} from "lucide-react";
import DomainCard from "../components/DomainCard.jsx";

function formatUsd(value) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export default function FinOpsPage({
  user,
  finOpsOrgId,
  setFinOpsOrgId,
  finOpsResult,
  finOpsLoading,
  finOpsError,
  runFinOpsScan,
}) {
  const savings = finOpsResult?.savingsEstimate;

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">FinOps Advisor</p>
          <h2>Run AI-driven FinOps assessment for a GCP organization.</h2>
          <p>
            The FinOps agent analyzes cost visibility, labeling, budgets, idle
            resources, rightsizing signals, commitments, and operational
            governance.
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
                value={finOpsOrgId}
                onChange={(e) => setFinOpsOrgId(e.target.value)}
              />

              <button
                className="primaryBtn"
                onClick={runFinOpsScan}
                disabled={!finOpsOrgId.trim() || finOpsLoading}
              >
                <Play size={16} />
                {finOpsLoading ? "Running FinOps scan..." : "Run FinOps Scan"}
              </button>
            </div>
          )}

          {finOpsError && (
            <div className="errorBox">
              <XCircle size={18} />
              <strong>FinOps scan failed</strong>
              <span>{finOpsError}</span>
            </div>
          )}

          {finOpsResult && (
            <div className="scanResult">
              <CheckCircle2 size={18} />
              <strong>FinOps Score: {finOpsResult.score}/100</strong>
              <span>User: {finOpsResult.userName}</span>
              <span>Organization ID: {finOpsResult.orgId}</span>
              <span>Maturity: {finOpsResult.maturityLevel}</span>
              <span>Projects scanned: {finOpsResult.projectCount}</span>
            </div>
          )}
        </div>

        <div className="riskBox">
          <WalletCards size={24} />
          <span>FinOps Agent</span>
          <strong>
            {finOpsLoading
              ? "Collecting cost and optimization evidence"
              : finOpsResult
              ? `${finOpsResult.maturityLevel} maturity detected`
              : "Waiting for GCP Org ID"}
          </strong>
        </div>
      </section>

      {savings && (
        <section className="grid">
          <div className="card emerald">
            <div className="cardHeader">
              <div className="iconWrap">
                <CircleDollarSign size={22} />
              </div>
              <span>Estimated monthly</span>
            </div>
            <h3>Potential Monthly Savings</h3>
            <div className="metric">
              {formatUsd(savings.totalMonthlySavingsUsd)}
            </div>
            <p>Based on discovered idle and optimizable resources.</p>
          </div>

          <div className="card cyan">
            <div className="cardHeader">
              <div className="iconWrap">
                <TrendingUp size={22} />
              </div>
              <span>Estimated annual</span>
            </div>
            <h3>Potential Annual Savings</h3>
            <div className="metric">
              {formatUsd(savings.totalAnnualSavingsUsd)}
            </div>
            <p>Annualized estimate from monthly optimization opportunities.</p>
          </div>

          <div className="card violet">
            <div className="cardHeader">
              <div className="iconWrap">
                <Gauge size={22} />
              </div>
              <span>Optimization signals</span>
            </div>
            <h3>Savings Opportunities</h3>
            <div className="metric">{savings.estimates?.length || 0}</div>
            <p>Detected categories with estimated impact.</p>
          </div>
        </section>
      )}

      {finOpsResult?.domains && (
        <section className="grid">
          <DomainCard title="Cost Visibility" domain={finOpsResult.domains.costVisibility} icon={BarChart3} accent="cyan" />
          <DomainCard title="Tagging Governance" domain={finOpsResult.domains.taggingGovernance} icon={Tags} accent="violet" />
          <DomainCard title="Budget Controls" domain={finOpsResult.domains.budgetControls} icon={PiggyBank} accent="emerald" />
          <DomainCard title="Resource Optimization" domain={finOpsResult.domains.resourceOptimization} icon={Gauge} accent="amber" />
          <DomainCard title="Commitment Planning" domain={finOpsResult.domains.commitmentPlanning} icon={WalletCards} accent="red" />
          <DomainCard title="Operational Excellence" domain={finOpsResult.domains.operationalExcellence} icon={Settings2} accent="cyan" />
        </section>
      )}

      {finOpsResult && (
        <section className="bottom">
          <div className="panel">
            <p className="eyebrow">FinOps Summary</p>
            <h3>
              {finOpsResult.maturityLevel} · {finOpsResult.score}/100
            </h3>
            <p>{finOpsResult.executiveSummary}</p>

            {finOpsResult.evidenceSummary && (
              <div className="recommendation">
                <strong>Evidence collected</strong>
                <span>Projects: {finOpsResult.evidenceSummary.projects}</span>
                <span>Billing accounts: {finOpsResult.evidenceSummary.billingAccountsDiscovered}</span>
                <span>Projects with billing enabled: {finOpsResult.evidenceSummary.projectsWithBillingEnabled}</span>
                <span>Label compliance: {finOpsResult.evidenceSummary.labelCompliancePercent}%</span>
                <span>Unlabeled projects: {finOpsResult.evidenceSummary.unlabeledProjects}</span>
                <span>Unattached disks: {finOpsResult.evidenceSummary.unattachedDisks}</span>
                <span>Unused static IPs: {finOpsResult.evidenceSummary.unusedStaticAddresses}</span>
                <span>Recommender findings: {finOpsResult.evidenceSummary.recommenderRecommendations}</span>
                <span>Budgets discovered: {finOpsResult.evidenceSummary.budgetsDiscovered}</span>
              </div>
            )}
          </div>

          <div className="panel recommendations">
            <p className="eyebrow">FinOps Recommendations</p>
            <h3>Prioritized actions</h3>

            {finOpsResult.prioritizedRecommendations?.map((item, index) => (
              <div className="recommendation" key={`${item.priority}-${index}`}>
                <strong>
                  {item.priority} · {item.domain}
                </strong>

                <span>Action: {item.action}</span>
                <span>Why it matters: {item.whyItMatters}</span>
                <span>Expected impact: {item.expectedSavingsOrImpact}</span>
                <span>Effort: {item.effort}</span>
                <span>FinOps principle: {item.finOpsPrinciple}</span>
                <span>GCP services: {item.gcpServices?.join(", ")}</span>

                {item.howToImplement?.length > 0 && (
                  <span>How to implement: {item.howToImplement.join(" → ")}</span>
                )}

                {item.documentationLinks?.length > 0 && (
                  <span>
                    Docs:{" "}
                    {item.documentationLinks.map((doc, docIndex) => (
                      <a
                        key={`${doc.url}-${docIndex}`}
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                      >
                        {doc.title}
                        {docIndex < item.documentationLinks.length - 1 ? ", " : ""}
                      </a>
                    ))}
                  </span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {savings?.estimates?.length > 0 && (
        <section className="panel migrationTablePanel">
          <p className="eyebrow">Savings Estimates</p>
          <h3>Optimization opportunities</h3>

          {savings.estimates.map((item, index) => (
            <div className="recommendation" key={`${item.category}-${index}`}>
              <strong>
                {item.category} · {formatUsd(item.monthlyEstimateUsd)}/mo
              </strong>
              <span>Annual estimate: {formatUsd(item.annualEstimateUsd)}</span>
              <span>Confidence: {item.confidence}</span>
              <span>Basis: {item.basis}</span>
              <span>Action: {item.action}</span>
            </div>
          ))}
        </section>
      )}

      {finOpsResult?.topFindings?.length > 0 && (
        <section className="panel migrationTablePanel">
          <p className="eyebrow">FinOps Findings</p>
          <h3>What needs attention</h3>

          {finOpsResult.topFindings.map((finding, index) => (
            <div className="recommendation" key={`${finding.domain}-${index}`}>
              <strong>
                {finding.severity} · {finding.domain}
              </strong>
              <span>{finding.finding}</span>
              <span>Evidence: {finding.evidence}</span>
              <span>Recommendation: {finding.recommendation}</span>
              <span>Estimated impact: {finding.estimatedImpact}</span>
            </div>
          ))}
        </section>
      )}
    </>
  );
}