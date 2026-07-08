import { Route, Sparkles, CheckCircle2, UploadCloud } from "lucide-react";

export default function MigrationPage({
  migrationFile,
  migrationResult,
  migrationLoading,
  migrationError,
  runMigrationAnalysis,
}) {
  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">Upload Inventory</p>
          <h2>Upload CSV, Excel, or JSON inventory for AI-driven migration planning.</h2>
          <p>
            The migration agent recommends 7R strategies, target GCP services,
            complexity, risks, and migration waves.
          </p>

          <div className="uploadBox">
            <label className="uploadLabel">
              <UploadCloud size={22} />
              <span>Choose inventory file</span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls,.json"
                onChange={runMigrationAnalysis}
              />
            </label>

            {migrationFile && <span>Selected: {migrationFile.name}</span>}
            {migrationLoading && <span>Analyzing inventory...</span>}
            {migrationError && (
              <span className="uploadError">{migrationError}</span>
            )}
          </div>
        </div>

        <div className="riskBox">
          <Route size={24} />
          <span>Migration Agent</span>
          <strong>
            {migrationLoading
              ? "Analyzing inventory"
              : migrationResult
              ? `${migrationResult.summary.totalApplications} apps analyzed`
              : "Waiting for inventory upload"}
          </strong>
        </div>
      </section>

      {migrationResult && (
        <>
          <section className="grid">
            <div className="card cyan">
              <span>Total Applications</span>
              <div className="metric">
                {migrationResult.summary.totalApplications}
              </div>
            </div>

            <div className="card violet">
              <span>Migration Waves</span>
              <div className="metric">
                {migrationResult.summary.estimatedWaves}
              </div>
            </div>

            <div className="card emerald">
              <span>Approach</span>
              <div className="metric">AI-driven</div>
            </div>
          </section>

          <section className="panel">
            <p className="eyebrow">Executive Summary</p>
            <h3>{migrationResult.summary.recommendedApproach}</h3>
            <p>{migrationResult.summary.executiveSummary}</p>
          </section>

          <section className="panel">
            <p className="eyebrow">Application Assessment</p>
            <h3>7R Strategy and GCP Mapping</h3>

            <div className="tableScroll">
              <table className="assessmentTable">
                <thead>
                  <tr>
                    <th>Application</th>
                    <th>7R</th>
                    <th>GCP Services</th>
                    <th>Complexity</th>
                    <th>Wave</th>
                  </tr>
                </thead>

                <tbody>
                  {migrationResult.applications.map((app) => (
                    <tr key={app.appName}>
                      <td>{app.appName}</td>
                      <td>{app.recommended7R}</td>
                      <td>{app.targetGcpServices?.join(", ")}</td>
                      <td>{app.complexity}</td>
                      <td>{app.wave}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="bottom">
            <div className="panel">
              <p className="eyebrow">Migration Waves</p>
              <h3>Wave Plan</h3>

              {migrationResult.waves.map((wave) => (
                <div className="waveCard" key={wave.wave}>
                  <h4>{wave.wave}</h4>
                  <p>{wave.objective}</p>

                  <div className="waveApps">
                    {wave.applications.map((app) => (
                      <span key={app} className="tag">
                        {app}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="panel">
              <p className="eyebrow">Top Risks</p>
              <h3>Critical Findings</h3>

              {migrationResult.applications.slice(0, 5).map((app) => (
                <div className="riskItem" key={app.appName}>
                  <strong>{app.appName}</strong>
                  <span>{app.risks?.join(", ")}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}