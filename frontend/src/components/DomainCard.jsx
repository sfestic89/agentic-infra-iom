export default function DomainCard({ title, domain, icon: Icon, accent }) {
  if (!domain) return null;

  const label = domain.maturityLevel || domain.riskLevel || "Assessed";

  return (
    <div className={`card ${accent}`}>
      <div className="cardHeader">
        <div className="iconWrap">
          <Icon size={22} />
        </div>
        <span>{label}</span>
      </div>

      <h3>{title}</h3>
      <div className="metric">{domain.score}/100</div>
      <p>{domain.summary}</p>
    </div>
  );
}