import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { useBuyerAccount } from "../context/BuyerAccountContext";

function ProfilePage() {
  const { activeMode, user, walletBalance } = useAuth();
  const { cartItems, orders, savedItems } = useBuyerAccount();

  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <div style={heroContent}>
            <p style={eyebrow}>My Profile</p>
            <h1 style={title}>{user?.fullName || "Marketplace Account"}</h1>
            <p style={subtitle}>
              Your single ManagedResale account works across buyer and seller journeys, while keeping one trusted identity.
            </p>
          </div>
          <div style={avatarCard}>
            <div style={avatar}>{(user?.fullName || user?.email || "U").slice(0, 1).toUpperCase()}</div>
            <div>
              <p style={avatarName}>{user?.fullName || "Marketplace User"}</p>
              <p style={avatarMeta}>{user?.email || "No email available"}</p>
            </div>
          </div>
        </section>

        <section style={grid}>
          <article style={card}>
            <p style={cardEyebrow}>Identity</p>
            <h2 style={cardTitle}>Account details</h2>
            <div style={detailList}>
              <DetailRow label="Full name" value={user?.fullName || "Not set"} />
              <DetailRow label="Email" value={user?.email || "Not available"} />
              <DetailRow label="Phone" value={user?.phoneNumber || user?.phone_number || "Not available"} />
              <DetailRow label="Current mode" value={activeMode === "seller" ? "Seller" : "Buyer"} />
            </div>
          </article>

          <article style={card}>
            <p style={cardEyebrow}>Activity</p>
            <h2 style={cardTitle}>Account snapshot</h2>
            <div style={statGrid}>
              <StatCard label="Saved Items" value={savedItems.length} />
              <StatCard label="Cart Items" value={cartItems.length} />
              <StatCard label="Orders" value={orders.length} />
              <StatCard label="Available Balance" value={`Rs. ${Number(walletBalance?.available || 0).toLocaleString()}`} />
              <StatCard label="Frozen Balance" value={`Rs. ${Number(walletBalance?.pending || 0).toLocaleString()}`} />
              <StatCard label="Account Type" value="Marketplace" text />
            </div>
          </article>
        </section>

        <section style={footerCard}>
          <div>
            <p style={cardEyebrow}>Quick Access</p>
            <h2 style={cardTitle}>Move through your account faster</h2>
            <p style={footerText}>
              Go to your dashboard, manage cart items, or adjust settings from one place.
            </p>
          </div>
          <div style={footerActions}>
            <Link to="/account/dashboard" style={ghostButton}>
              Account
            </Link>
            <Link to="/cart" style={ghostButton}>
              My Cart
            </Link>
            <Link to="/account/settings" style={primaryButton}>
              Settings
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={detailRow}>
      <span style={detailLabel}>{label}</span>
      <span style={detailValue}>{value}</span>
    </div>
  );
}

function StatCard({ label, value, text = false }) {
  return (
    <div style={statCard}>
      <span style={statLabel}>{label}</span>
      <strong style={{ ...statValue, ...(text ? statValueText : null) }}>{value}</strong>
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
  display: "flex",
  justifyContent: "space-between",
  gap: "20px",
  alignItems: "center",
  flexWrap: "wrap",
  padding: "32px",
  borderRadius: "28px",
  background: "linear-gradient(135deg, #0B1020 0%, #1B2440 100%)",
  boxShadow: "0 24px 48px rgba(11, 16, 32, 0.18)",
};

const heroContent = {
  maxWidth: "760px",
};

const eyebrow = {
  margin: 0,
  color: "#A5B4FC",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const title = {
  margin: "12px 0 10px",
  color: "#FFFFFF",
  fontSize: "26px",
  lineHeight: 1.12,
  letterSpacing: "-0.03em",
  fontWeight: 800,
};

const subtitle = {
  margin: 0,
  color: "#CBD5E1",
  fontSize: "13px",
  lineHeight: 1.5,
};

const avatarCard = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
  padding: "18px 20px",
  borderRadius: "22px",
  background: "rgba(255,255,255,0.08)",
  border: "1px solid rgba(255,255,255,0.08)",
};

const avatar = {
  width: "64px",
  height: "64px",
  borderRadius: "999px",
  display: "grid",
  placeItems: "center",
  background: "linear-gradient(135deg, #635BFF, #14B8A6)",
  color: "#FFFFFF",
  fontSize: "24px",
  fontWeight: 900,
};

const avatarName = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: 800,
};

const avatarMeta = {
  margin: "6px 0 0",
  color: "#CBD5E1",
  fontSize: "12px",
};

const grid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
  gap: "24px",
};

const card = {
  background: "#FFFFFF",
  borderRadius: "24px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 18px 36px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "18px",
};

const cardEyebrow = {
  margin: 0,
  color: "#6366F1",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const cardTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "14px",
  lineHeight: 1.2,
  letterSpacing: "-0.01em",
  fontWeight: 800,
};

const detailList = {
  display: "grid",
  gap: "12px",
};

const detailRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  padding: "14px 0",
  borderBottom: "1px solid #EEF2F7",
};

const detailLabel = {
  color: "#6B7280",
  fontSize: "12px",
  fontWeight: 700,
};

const detailValue = {
  color: "#111827",
  fontSize: "12px",
  fontWeight: 800,
  textAlign: "right",
};

const statGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "14px",
};

const statCard = {
  borderRadius: "20px",
  padding: "18px",
  background: "#F8FAFC",
  border: "1px solid #E5E7EB",
  display: "grid",
  gap: "8px",
};

const statLabel = {
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const statValue = {
  color: "#111827",
  fontSize: "16px",
  fontWeight: 800,
  letterSpacing: "-0.01em",
};

const statValueText = {
  fontSize: "12px",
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

const footerText = {
  margin: "10px 0 0",
  color: "#6B7280",
  fontSize: "12px",
  lineHeight: 1.45,
  maxWidth: "720px",
};

const footerActions = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const ghostButton = {
  textDecoration: "none",
  minHeight: "40px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "999px",
  background: "#FFFFFF",
  border: "1px solid #D9E2EE",
  color: "#111827",
  fontWeight: 800,
  fontSize: "12px",
};

const primaryButton = {
  textDecoration: "none",
  minHeight: "40px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF, #3B82F6)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  boxShadow: "0 14px 28px rgba(99, 91, 255, 0.18)",
};

export default ProfilePage;
