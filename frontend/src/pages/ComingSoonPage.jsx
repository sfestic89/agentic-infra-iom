export default function ComingSoonPage({ activePage }) {
  return (
    <section className="hero">
      <div>
        <p className="eyebrow">Coming Soon</p>
        <h2>{activePage} will be enabled after core assessments mature.</h2>
        <p>
          Focus remains on making Landing Zone, Security, and Migration
          assessments production-ready first.
        </p>
      </div>
    </section>
  );
}