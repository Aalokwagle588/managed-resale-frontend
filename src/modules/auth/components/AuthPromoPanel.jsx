import { BRAND } from "../../shared/brand";

function AuthPromoPanel({ compact = false }) {
  return (
    <div
      style={{
        ...panel,
        minHeight: compact ? "420px" : panel.minHeight,
        padding: compact ? "24px 22px" : panel.padding,
      }}
    >
      <div style={shapeOne} />
      <div style={shapeTwo} />
      <div style={shapeThree} />

      <div style={supportRow}>
        <span style={supportIcon}>MR</span>
        <span style={supportText}>Managed resale workflow</span>
      </div>

      <div style={promoWrap}>
        <div style={statWidget}>
          <span style={statLabel}>Review target</span>
          <span style={statValue}>24h</span>
        </div>

        <div style={promoCard}>
          <p style={promoEyebrow}>{BRAND.tagline}</p>
          <h3 style={promoTitle}>One account for buying trusted products and managing seller activity.</h3>
          <p style={promoText}>
            Sign in to track product submissions, review valuation offers, monitor wallet updates, and browse verified
            marketplace inventory from one clean workspace.
          </p>

          <div style={journeyCard}>
            <div style={journeyTop}>
              <span style={chip} />
              <span style={journeyLabel}>Marketplace journey</span>
            </div>
            <div style={journeyValue}>Seller {"->"} Review {"->"} Verified listing</div>
            <div style={journeyBottom}>
              <span>Offers and order progress stay visible</span>
              <span>Tracked end to end</span>
            </div>
          </div>
        </div>
      </div>

      <div style={headlineBlock}>
        <h2 style={headline}>Built for a resale process that feels clear, secure, and professional.</h2>
        <p style={headlineText}>
          Sellers submit products for valuation, admins manage offers and verification, and buyers see only controlled
          listings that are ready for the marketplace.
        </p>
      </div>

      <div style={dotRow}>
        <span style={{ ...dot, ...dotActive }} />
        <span style={dot} />
        <span style={dot} />
      </div>
    </div>
  );
}

const panel = {
  position: "relative",
  overflow: "hidden",
  minHeight: "700px",
  borderRadius: "32px",
  padding: "28px 30px",
  background: "linear-gradient(180deg, #081225 0%, #0F172A 56%, #111C33 100%)",
  color: "#F8FAFC",
  boxShadow: "0 28px 64px rgba(15, 23, 42, 0.18)",
  display: "flex",
  flexDirection: "column",
};

const shapeOne = {
  position: "absolute",
  width: "340px",
  height: "340px",
  borderRadius: "50%",
  background: "rgba(99, 91, 255, 0.16)",
  top: "-120px",
  right: "-60px",
};

const shapeTwo = {
  position: "absolute",
  width: "240px",
  height: "240px",
  borderRadius: "50%",
  background: "rgba(59, 130, 246, 0.12)",
  bottom: "110px",
  right: "-50px",
};

const shapeThree = {
  position: "absolute",
  width: "180px",
  height: "180px",
  borderRadius: "50%",
  background: "rgba(255,255,255,0.06)",
  bottom: "-30px",
  left: "-20px",
};

const supportRow = {
  position: "relative",
  zIndex: 1,
  display: "flex",
  justifyContent: "flex-end",
  gap: "10px",
  alignItems: "center",
};

const supportIcon = {
  width: "28px",
  height: "28px",
  borderRadius: "999px",
  display: "grid",
  placeItems: "center",
  background: "rgba(255,255,255,0.12)",
  color: "#FFFFFF",
  fontSize: "11px",
  fontWeight: 900,
  letterSpacing: "0.08em",
};

const supportText = {
  color: "rgba(255,255,255,0.84)",
  fontWeight: 700,
  fontSize: "12px",
};

const promoWrap = {
  position: "relative",
  zIndex: 1,
  marginTop: "44px",
  display: "flex",
  justifyContent: "center",
};

const statWidget = {
  position: "absolute",
  top: "-16px",
  right: "26px",
  zIndex: 2,
  display: "grid",
  gap: "4px",
  padding: "12px 14px",
  borderRadius: "18px",
  background: "#FFFFFF",
  color: "#0F172A",
  boxShadow: "0 14px 26px rgba(0,0,0,0.12)",
};

const statLabel = {
  color: "#64748B",
  fontWeight: 700,
  fontSize: "10px",
  textTransform: "uppercase",
};

const statValue = {
  fontWeight: 900,
  fontSize: "14px",
};

const promoCard = {
  width: "100%",
  maxWidth: "420px",
  borderRadius: "28px",
  padding: "28px",
  background: "linear-gradient(180deg, rgba(255,255,255,0.14), rgba(255,255,255,0.08))",
  border: "1px solid rgba(255,255,255,0.12)",
  backdropFilter: "blur(8px)",
};

const promoEyebrow = {
  margin: 0,
  color: "#C7D2FE",
  fontSize: "10px",
  textTransform: "uppercase",
  letterSpacing: "0.14em",
  fontWeight: 800,
};

const promoTitle = {
  margin: "14px 0 10px",
  fontSize: "24px",
  lineHeight: 1.12,
  fontWeight: 800,
  color: "#FFFFFF",
};

const promoText = {
  margin: 0,
  color: "rgba(226, 232, 240, 0.9)",
  fontSize: "13px",
  lineHeight: 1.55,
};

const journeyCard = {
  marginTop: "28px",
  borderRadius: "24px",
  padding: "20px",
  background: "linear-gradient(135deg, rgba(99, 91, 255, 0.32), rgba(59, 130, 246, 0.22))",
  display: "grid",
  gap: "18px",
  boxShadow: "0 16px 28px rgba(0,0,0,0.16)",
  border: "1px solid rgba(255,255,255,0.1)",
};

const journeyTop = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const chip = {
  width: "36px",
  height: "26px",
  borderRadius: "10px",
  background: "linear-gradient(135deg, #FFFFFF, #C7D2FE)",
};

const journeyLabel = {
  color: "#E0E7FF",
  fontWeight: 800,
  fontSize: "10px",
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const journeyValue = {
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: 800,
  lineHeight: 1.3,
};

const journeyBottom = {
  display: "flex",
  justifyContent: "space-between",
  color: "rgba(224, 231, 255, 0.84)",
  fontSize: "12px",
  fontWeight: 700,
  gap: "12px",
  flexWrap: "wrap",
};

const headlineBlock = {
  position: "relative",
  zIndex: 1,
  marginTop: "auto",
  paddingTop: "40px",
};

const headline = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "24px",
  lineHeight: 1.12,
  fontWeight: 800,
};

const headlineText = {
  marginTop: "14px",
  color: "rgba(226, 232, 240, 0.82)",
  fontSize: "13px",
  lineHeight: 1.55,
  maxWidth: "420px",
};

const dotRow = {
  position: "relative",
  zIndex: 1,
  marginTop: "26px",
  display: "flex",
  gap: "10px",
};

const dot = {
  width: "10px",
  height: "10px",
  borderRadius: "999px",
  background: "rgba(255,255,255,0.2)",
};

const dotActive = {
  width: "28px",
  background: "#C7D2FE",
};

export default AuthPromoPanel;
