import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { useBuyerAccount } from "../context/BuyerAccountContext";

function SettingsPage() {
  const { activeMode, switchMode, user } = useAuth();
  const { addresses, paymentMethods } = useBuyerAccount();

  const defaultPayment = useMemo(
    () => paymentMethods.find((item) => item.isDefault) || null,
    [paymentMethods],
  );

  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <div>
            <p style={eyebrow}>Settings</p>
            <h1 style={title}>Manage how your marketplace account works.</h1>
            <p style={subtitle}>
              Review your current mode, default payment setup, and account access preferences from one clean settings page.
            </p>
          </div>
        </section>

        <div style={grid}>
          <article style={card}>
            <p style={cardEyebrow}>Account Mode</p>
            <h2 style={cardTitle}>Buyer and seller access</h2>
            <p style={cardText}>
              Your account can switch between buyer and seller dashboards at any time without creating a second login.
            </p>
            <div style={modeRow}>
              <button
                type="button"
                style={{
                  ...modeButton,
                  ...(activeMode === "buyer" ? modeButtonActive : null),
                }}
                onClick={() => switchMode("buyer")}
              >
                Buyer Mode
              </button>
              <button
                type="button"
                style={{
                  ...modeButton,
                  ...(activeMode === "seller" ? modeButtonActive : null),
                }}
                onClick={() => switchMode("seller")}
              >
                Seller Mode
              </button>
            </div>
          </article>

          <article style={card}>
            <p style={cardEyebrow}>Payments</p>
            <h2 style={cardTitle}>Default payment preference</h2>
            <div style={infoBlock}>
              <span style={infoLabel}>Default Method</span>
              <strong style={infoValue}>{defaultPayment?.label || "eSewa Wallet"}</strong>
            </div>
            <p style={cardText}>
              Payment gateway selection still happens during checkout, but your default preference appears here for convenience.
            </p>
          </article>

          <article style={card}>
            <p style={cardEyebrow}>Addresses</p>
            <h2 style={cardTitle}>Delivery information</h2>
            <div style={infoBlock}>
              <span style={infoLabel}>Saved Addresses</span>
              <strong style={infoValue}>{addresses.length}</strong>
            </div>
            <p style={cardText}>
              Add and update delivery details during checkout whenever you need to place an order.
            </p>
          </article>

          <article style={card}>
            <p style={cardEyebrow}>Identity</p>
            <h2 style={cardTitle}>Account overview</h2>
            <div style={infoBlock}>
              <span style={infoLabel}>Signed in as</span>
              <strong style={infoValue}>{user?.fullName || user?.email || "Marketplace User"}</strong>
            </div>
            <p style={cardText}>
              Use the profile menu in the header anytime to open your profile, dashboard, settings, or logout.
            </p>
          </article>
        </div>

        <section style={footerCard}>
          <div>
            <p style={cardEyebrow}>Need something else?</p>
            <h2 style={cardTitle}>Jump to the right account area.</h2>
          </div>
          <div style={footerActions}>
            <Link to="/account/profile" style={ghostButton}>
              My Profile
            </Link>
            <Link to="/account/dashboard" style={ghostButton}>
              Account
            </Link>
            <Link to="/contact" style={primaryButton}>
              Contact Support
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

const page = {
  minHeight: "calc(100vh - 78px)",
  background: "#F5F7FB",
  padding: "34px 0 60px",
};

const shell = {
  width: "min(1280px, calc(100% - 32px))",
  margin: "0 auto",
  display: "grid",
  gap: "24px",
};

const heroCard = {
  background: "#FFFFFF",
  borderRadius: "28px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.06)",
  padding: "32px",
};

const eyebrow = {
  margin: 0,
  color: "#6366F1",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
};

const title = {
  margin: "12px 0 10px",
  color: "#111827",
  fontSize: "clamp(2.2rem, 4vw, 3.2rem)",
  lineHeight: 1.05,
  letterSpacing: "-0.04em",
};

const subtitle = {
  margin: 0,
  color: "#6B7280",
  fontSize: "16px",
  lineHeight: 1.75,
  maxWidth: "780px",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
  gap: "24px",
};

const card = {
  background: "#FFFFFF",
  borderRadius: "24px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "16px",
};

const cardEyebrow = {
  margin: 0,
  color: "#6366F1",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
};

const cardTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "28px",
  lineHeight: 1.15,
  letterSpacing: "-0.03em",
};

const cardText = {
  margin: 0,
  color: "#6B7280",
  fontSize: "15px",
  lineHeight: 1.75,
};

const modeRow = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const modeButton = {
  minHeight: "46px",
  padding: "0 18px",
  borderRadius: "999px",
  border: "1px solid #D9E2EE",
  background: "#FFFFFF",
  color: "#111827",
  fontWeight: 800,
  cursor: "pointer",
};

const modeButtonActive = {
  background: "linear-gradient(135deg, #635BFF, #3B82F6)",
  color: "#FFFFFF",
  borderColor: "transparent",
  boxShadow: "0 14px 28px rgba(99, 91, 255, 0.18)",
};

const infoBlock = {
  display: "grid",
  gap: "6px",
  padding: "16px",
  borderRadius: "18px",
  background: "#F8FAFC",
  border: "1px solid #E5E7EB",
};

const infoLabel = {
  color: "#64748B",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const infoValue = {
  color: "#111827",
  fontSize: "18px",
  fontWeight: 900,
  letterSpacing: "-0.02em",
};

const footerCard = {
  background: "#FFFFFF",
  borderRadius: "24px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "20px",
  flexWrap: "wrap",
};

const footerActions = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const ghostButton = {
  textDecoration: "none",
  minHeight: "46px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "999px",
  background: "#FFFFFF",
  border: "1px solid #D9E2EE",
  color: "#111827",
  fontWeight: 800,
};

const primaryButton = {
  textDecoration: "none",
  minHeight: "46px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF, #3B82F6)",
  color: "#FFFFFF",
  fontWeight: 800,
  boxShadow: "0 14px 28px rgba(99, 91, 255, 0.18)",
};

export default SettingsPage;
