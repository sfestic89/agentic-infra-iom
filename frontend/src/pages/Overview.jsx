import {
  AlertTriangle,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  Cloud,
  WalletCards,
  Route,
  Code2,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from "recharts";

import DashboardCard from "../components/Dashboardcard.jsx";

const trendData = [
  { name: "Jan", score: 52 },
  { name: "Feb", score: 58 },
  { name: "Mar", score: 61 },
  { name: "Apr", score: 69 },
  { name: "May", score: 72 },
  { name: "Jun", score: 78 },
];

export default function Overview({
  setActivePage,
  user,
  authError,
  landingZoneResult,
  landingZoneError,
  migrationResult,
  securityResult,
  securityError,
}) {
  const widgets = [
    {
      title: "Landing Zone Maturity",
      value: landingZoneResult ? `${landingZoneResult.score}/100` : "Not scanned",
      status: landingZoneResult
        ? `${landingZoneResult.maturityLevel} · ${landingZoneResult.projectCount} projects`
        : landingZoneError
        ? "Access failed"
        : "Open Landing Zone",
      icon: Cloud,
      accent: landingZoneError ? "red" : "cyan",
      targetPage: "Landing Zone",
      enabled: true,
      buttonText: "Open Assessment",
    },
    {
      title: "Security Posture",
      value: securityResult ? `${securityResult.score}/100` : "Ready",
      status: securityResult
        ? `${securityResult.riskLevel} risk`
        : securityError
        ? "Scan failed"
        : "Run assessment",
      icon: ShieldCheck,
      accent: securityError ? "red" : "cyan",
      targetPage: "Security",
      enabled: true,
      buttonText: "Open Security",
    },
    {
      title: "Migration Assessment",
      value: migrationResult
        ? `${migrationResult.summary.totalApplications}`
        : "Ready",
      status: migrationResult
        ? `${migrationResult.summary.estimatedWaves} waves planned`
        : "Upload inventory",
      icon: Route,
      accent: "violet",
      targetPage: "Migration",
      enabled: true,
      buttonText: "Open Planner",
    },
    {
      title: "FinOps Advisor",
      value: "Ready",
      status: "Run assessment",
      icon: WalletCards,
      accent: "emerald",
      targetPage: "FinOps",
      enabled: true,
      buttonText: "Open FinOps",
    },
    {
      title: "Terraform Evaluation",
      value: "Coming soon",
      status: "Not enabled",
      icon: Code2,
      accent: "amber",
      targetPage: "Terraform",
      enabled: false,
      buttonText: "Coming Soon",
    },
  ];

  return (
    <>
      {authError && (
        <div className="errorBox">
          <strong>{authError}</strong>
        </div>
      )}

      <section className="hero">
        <div>
          <p className="eyebrow">AI Assessment Summary</p>
          <h2>
            Start with Landing Zone maturity, Security posture, or upload an
            inventory for AI-driven migration planning.
          </h2>
          <p>
            Login with Google for GCP assessments. Migration planning uses your
            local Qwen3 agent for 7R strategy, service mapping, and wave planning.
          </p>
        </div>

        <div className="riskBox">
          {landingZoneResult || migrationResult || securityResult ? (
            <CheckCircle2 size={24} />
          ) : (
            <AlertTriangle size={24} />
          )}

          <span>
            {landingZoneResult || migrationResult || securityResult
              ? "Last Activity"
              : "Next Step"}
          </span>

          <strong>
            {securityResult
              ? `Security: ${securityResult.riskLevel} risk`
              : migrationResult
              ? `${migrationResult.summary.totalApplications} apps analyzed`
              : landingZoneResult
              ? `${landingZoneResult.maturityLevel} · ${landingZoneResult.score}/100`
              : user
              ? "Run assessment or migration planning"
              : "Login with Google to assess GCP"}
          </strong>
        </div>
      </section>

      <section className="grid">
        {widgets.map((widget, index) => (
          <DashboardCard
            key={widget.title}
            widget={widget}
            index={index}
            onOpen={setActivePage}
          />
        ))}
      </section>

      <section className="bottom">
        <div className="panel">
          <div className="panelHeader">
            <div>
              <p className="eyebrow">Maturity Trend</p>
              <h3>Operational Score</h3>
            </div>
            <TrendingUp size={22} />
          </div>

          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="score" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#67e8f9" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#67e8f9" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#64748b" />
              <YAxis stroke="#64748b" />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="score"
                stroke="#67e8f9"
                fill="url(#score)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="panel recommendations">
          <p className="eyebrow">Agent Recommendations</p>
          <h3>Next best actions</h3>

          {securityResult ? (
            <>
              <div className="recommendation">
                <strong>Security posture completed</strong>
                <span>
                  Score: {securityResult.score}/100 ·{" "}
                  {securityResult.riskLevel} risk.
                </span>
              </div>
              <div className="recommendation">
                <strong>Review critical findings</strong>
                <span>Prioritize P1 remediation first.</span>
              </div>
            </>
          ) : migrationResult ? (
            <>
              <div className="recommendation">
                <strong>Migration plan generated</strong>
                <span>
                  {migrationResult.summary.totalApplications} apps in{" "}
                  {migrationResult.summary.estimatedWaves} waves.
                </span>
              </div>
              <div className="recommendation">
                <strong>Validate GCP mapping</strong>
                <span>Review services before migration execution.</span>
              </div>
            </>
          ) : landingZoneResult ? (
            <>
              <div className="recommendation">
                <strong>Landing Zone assessed</strong>
                <span>
                  {landingZoneResult.maturityLevel} · {landingZoneResult.score}/100
                </span>
              </div>
              <div className="recommendation">
                <strong>Review gaps</strong>
                <span>Focus on failed controls and remediation.</span>
              </div>
            </>
          ) : landingZoneError ? (
            <div className="recommendation">
              <strong>GCP access unsuccessful</strong>
              <span>{landingZoneError}</span>
            </div>
          ) : (
            <>
              <div className="recommendation">
                <strong>Login with Google</strong>
                <span>Required before running GCP assessments.</span>
              </div>
              <div className="recommendation">
                <strong>Start with Landing Zone</strong>
                <span>Run your first maturity assessment.</span>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}