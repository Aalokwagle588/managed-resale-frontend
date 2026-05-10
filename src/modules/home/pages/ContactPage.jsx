function ContactPage() {
  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <p style={eyebrow}>Contact Us</p>
          <h1 style={title}>Talk to the ManagedResale team.</h1>
          <p style={subtitle}>
            Reach out for seller support, buyer help, valuation queries, or partnership discussions.
          </p>
        </section>

        <section style={grid}>
          <article style={card}>
            <h2 style={cardTitle}>Seller Support</h2>
            <p style={cardText}>help@managedresale.com</p>
            <p style={cardMeta}>For submissions, offers, and resale workflow questions.</p>
          </article>

          <article style={card}>
            <h2 style={cardTitle}>Buyer Support</h2>
            <p style={cardText}>support@managedresale.com</p>
            <p style={cardMeta}>For marketplace, checkout, and order assistance.</p>
          </article>

          <article style={card}>
            <h2 style={cardTitle}>Phone</h2>
            <p style={cardText}>+977 9800000000</p>
            <p style={cardMeta}>Business hours: 10:00 AM to 6:00 PM</p>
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
  color: "#2563eb",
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
  maxWidth: "760px",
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
  color: "#111827",
  fontWeight: 800,
  fontSize: "18px",
};

const cardMeta = {
  margin: "10px 0 0",
  color: "#6b7280",
  lineHeight: 1.8,
};

export default ContactPage;
