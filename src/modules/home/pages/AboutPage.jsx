import { BRAND } from "../../shared/brand";

function AboutPage() {
  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <p style={eyebrow}>About Us</p>
          <h1 style={title}>A managed resale platform built around trust.</h1>
          <p style={subtitle}>
            {BRAND.message}
          </p>
        </section>

        <section style={grid}>
          <article style={card}>
            <h2 style={cardTitle}>How we work</h2>
            <p style={cardText}>
              Sellers do not list directly to buyers. Products first go through submission, team valuation,
              offer approval, and deal completion before becoming buyer-facing inventory.
            </p>
          </article>

          <article style={card}>
            <h2 style={cardTitle}>Why buyers trust us</h2>
            <p style={cardText}>
              Buyers only see products that have already been reviewed, approved, and controlled by our team,
              making the marketplace cleaner and more reliable than open listings.
            </p>
          </article>

          <article style={card}>
            <h2 style={cardTitle}>Why sellers use us</h2>
            <p style={cardText}>
              Sellers get a guided process, structured valuation, and a clear decision flow instead of competing
              in an unmanaged classifieds environment.
            </p>
          </article>
        </section>
      </div>
    </div>
  );
}

const page = {
  minHeight: "calc(100vh - 74px)",
  background: "#faf7f2",
  padding: "36px 0 56px",
};

const shell = {
  width: "min(1240px, calc(100% - 32px))",
  margin: "0 auto",
  display: "grid",
  gap: "20px",
};

const heroCard = {
  borderRadius: "30px",
  background: "#ffffff",
  padding: "34px",
  boxShadow: "0 18px 40px rgba(17, 24, 39, 0.05)",
  border: "1px solid rgba(17, 24, 39, 0.05)",
};

const eyebrow = {
  margin: 0,
  color: "#7c3aed",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const title = {
  margin: "14px 0 12px",
  color: "#111827",
  fontSize: "clamp(2.4rem, 5vw, 3.8rem)",
  lineHeight: 1.04,
  letterSpacing: "-0.04em",
};

const subtitle = {
  margin: 0,
  maxWidth: "820px",
  color: "#6b7280",
  fontSize: "17px",
  lineHeight: 1.8,
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "18px",
};

const card = {
  borderRadius: "24px",
  background: "#ffffff",
  padding: "28px",
  boxShadow: "0 18px 40px rgba(17, 24, 39, 0.05)",
  border: "1px solid rgba(17, 24, 39, 0.05)",
};

const cardTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "24px",
};

const cardText = {
  margin: "12px 0 0",
  color: "#6b7280",
  lineHeight: 1.8,
};

export default AboutPage;
