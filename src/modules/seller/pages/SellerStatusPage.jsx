import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { API_ORIGIN } from "../../shared/config/api";
import {
  acceptSellerOffer,
  getSellerIntakes,
  rejectSellerOffer,
} from "../services/sellerApi";

function SellerStatusPage() {
  const { activeMode, switchMode } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  const fetchIntakes = async () => {
    try {
      setLoading(true);
      setError("");
      const res = await getSellerIntakes();
      setItems(res.data || []);
    } catch (err) {
      console.error(err);
      setError("Unable to load seller status right now.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeMode !== "seller") {
      switchMode("seller");
    }
  }, [activeMode, switchMode]);

  useEffect(() => {
    void Promise.resolve().then(fetchIntakes);
  }, []);

  const stats = useMemo(() => ({
    total: items.length,
    pendingOffer: items.filter((item) => item.status === "offer_sent").length,
    accepted: items.filter((item) => item.status === "seller_accepted").length,
    rejected: items.filter((item) => item.status === "seller_rejected").length,
    completed: items.filter((item) => item.status === "deal_completed").length,
  }), [items]);

  const handleDecision = async (intakeId, action) => {
    try {
      setProcessingId(intakeId);
      setError("");

      if (action === "accept") {
        await acceptSellerOffer(intakeId);
      } else {
        await rejectSellerOffer(intakeId);
      }

      await fetchIntakes();
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.detail || "Unable to update seller decision.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div style={page}>
      <div style={shell}>
        <div style={hero}>
          <div>
            <p style={eyebrow}>Seller Workspace</p>
            <h1 style={title}>My Submissions</h1>
            <p style={subtitle}>
              Track your submitted products, view offer status, and accept or reject offers from our valuation team.
            </p>
          </div>

          <div style={heroActions}>
            <Link
              to="/account/dashboard"
              style={secondaryBtn}
              onClick={() => switchMode("buyer")}
            >
              Switch to Buyer
            </Link>
            <Link to="/seller" style={secondaryBtn}>
              Submit Another Product
            </Link>
            <button onClick={fetchIntakes} style={primaryBtn} disabled={loading}>
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        <div style={statsGrid}>
          <StatCard label="Total Intakes" value={stats.total} glow="#38bdf8" />
          <StatCard label="Offers Waiting" value={stats.pendingOffer} glow="#f59e0b" />
          <StatCard label="Accepted" value={stats.accepted} glow="#22c55e" />
          <StatCard label="Rejected" value={stats.rejected} glow="#ef4444" />
          <StatCard label="Completed" value={stats.completed} glow="#8b5cf6" />
        </div>

        {error && <div style={errorBox}>{error}</div>}

        {loading ? (
          <div style={emptyState}>Loading seller intakes...</div>
        ) : items.length === 0 ? (
          <div style={emptyState}>
            No seller submissions found yet. Submit a product first to start the managed resale workflow.
          </div>
        ) : (
          <div style={cardGrid}>
            {items.map((item) => {
              const isBusy = processingId === item.id;
              return (
                <div key={item.id} style={card}>
                  {item.image ? (
                    <img
                      src={`${API_ORIGIN}/${item.image.image_path}`}
                      alt={item.product_name}
                      style={cardImage}
                    />
                  ) : (
                    <div style={imagePlaceholder}>No image uploaded</div>
                  )}

                  <div style={cardBody}>
                    <div style={cardHeader}>
                      <div>
                        <p style={cardEyebrow}>Intake #{item.id}</p>
                        <h2 style={cardTitle}>{item.product_name}</h2>
                      </div>
                      <StatusBadge status={item.status} />
                    </div>

                    <div style={detailsGrid}>
                      <Info label="Brand" value={item.brand || "Not provided"} />
                      <Info label="Category" value={item.category || "Not provided"} />
                      <Info label="Condition" value={prettyStatus(item.condition)} />
                      <Info
                        label="Expected Price"
                        value={item.expected_price ? `Rs. ${item.expected_price}` : "Not set"}
                      />
                    </div>

                    {item.offer_price ? (
                      <div style={offerBox}>
                        <p style={offerLabel}>Latest Offer</p>
                        <p style={offerValue}>Rs. {item.offer_price}</p>
                        <p style={offerNote}>
                          {item.pricing_note || "Offer prepared by the valuation team."}
                        </p>
                      </div>
                    ) : (
                      <div style={noticeBox("#64748b")}>
                        Your product has been submitted and is waiting for review.
                      </div>
                    )}

                    {item.status === "offer_sent" ? (
                      <div style={decisionRow}>
                        <button
                          onClick={() => handleDecision(item.id, "accept")}
                          style={acceptBtn}
                          disabled={isBusy}
                        >
                          {isBusy ? "Updating..." : "Accept Offer"}
                        </button>
                        <button
                          onClick={() => handleDecision(item.id, "reject")}
                          style={rejectBtn}
                          disabled={isBusy}
                        >
                          {isBusy ? "Updating..." : "Reject Offer"}
                        </button>
                      </div>
                    ) : item.status === "seller_accepted" ? (
                      <div style={noticeBox("#22c55e")}>
                        You accepted the offer. Rs. {item.offer_price} has been credited to your <strong>Frozen Wallet</strong>. Our team will now verify the product to release the funds.
                      </div>
                    ) : item.status === "seller_rejected" ? (
                      <div style={noticeBox("#ef4444")}>
                        You rejected the offer. This product will not be listed for buyers.
                      </div>
                    ) : item.status === "deal_completed" ? (
                      <div style={noticeBox("#8b5cf6")}>
                        The deal has been completed successfully.
                      </div>
                    ) : (
                      <div style={noticeBox("#38bdf8")}>
                        Your product has been submitted and is waiting for review.
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({ label, value, glow }) {
  return (
    <div style={{ ...statCard, boxShadow: `0 16px 32px ${glow}22` }}>
      <p style={statLabel}>{label}</p>
      <p style={{ ...statValue, color: glow }}>{value}</p>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div style={infoBox}>
      <p style={infoLabel}>{label}</p>
      <p style={infoValue}>{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    submitted: { bg: "#0f172a", color: "#38bdf8", label: "Submitted" },
    offer_sent: { bg: "#451a03", color: "#fbbf24", label: "Offer Sent" },
    seller_accepted: { bg: "#052e16", color: "#4ade80", label: "Accepted" },
    seller_rejected: { bg: "#450a0a", color: "#f87171", label: "Rejected" },
    deal_completed: { bg: "#2e1065", color: "#c4b5fd", label: "Completed" },
  };

  const config = map[status] || {
    bg: "#1e293b",
    color: "#e2e8f0",
    label: prettyStatus(status),
  };

  return (
    <span style={{ ...badge, background: config.bg, color: config.color }}>
      {config.label}
    </span>
  );
}

function prettyStatus(value) {
  if (!value) return "Unknown";
  return value
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const noticeBox = (accent) => ({
  padding: "14px 16px",
  borderRadius: "16px",
  background: `${accent}18`,
  border: `1px solid ${accent}55`,
  color: accent,
  fontWeight: 700,
  fontSize: "14px",
  lineHeight: 1.5,
});

const page = {
  minHeight: "100vh",
  background:
    "radial-gradient(circle at top, rgba(56, 189, 248, 0.14), transparent 28%), linear-gradient(180deg, #020617 0%, #0f172a 55%, #111827 100%)",
  padding: "42px 22px 64px",
};

const shell = {
  width: "100%",
  margin: 0,
};

const hero = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
  gap: "20px",
  flexWrap: "wrap",
  marginBottom: "28px",
};

const eyebrow = {
  margin: 0,
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.16em",
  color: "#67e8f9",
};

const title = {
  margin: "10px 0 10px",
  fontSize: "52px",
  lineHeight: 1.02,
  color: "#f8fafc",
};

const subtitle = {
  margin: 0,
  maxWidth: "740px",
  color: "#cbd5e1",
  lineHeight: 1.7,
  fontSize: "16px",
};

const heroActions = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const primaryBtn = {
  border: "none",
  borderRadius: "14px",
  padding: "12px 18px",
  background: "linear-gradient(135deg, #2563eb, #0ea5e9)",
  color: "#fff",
  fontWeight: 700,
  cursor: "pointer",
};

const secondaryBtn = {
  textDecoration: "none",
  borderRadius: "14px",
  padding: "12px 18px",
  background: "rgba(15, 23, 42, 0.78)",
  border: "1px solid rgba(148, 163, 184, 0.2)",
  color: "#e2e8f0",
  fontWeight: 700,
};

const statsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "16px",
  marginBottom: "22px",
};

const statCard = {
  background: "rgba(15, 23, 42, 0.78)",
  border: "1px solid rgba(148, 163, 184, 0.18)",
  borderRadius: "20px",
  padding: "18px",
};

const statLabel = {
  margin: 0,
  fontSize: "13px",
  color: "#94a3b8",
};

const statValue = {
  margin: "12px 0 0",
  fontSize: "34px",
  fontWeight: 800,
};

const errorBox = {
  marginBottom: "18px",
  padding: "14px 16px",
  borderRadius: "16px",
  background: "rgba(127, 29, 29, 0.45)",
  border: "1px solid rgba(248, 113, 113, 0.42)",
  color: "#fecaca",
};

const emptyState = {
  padding: "42px",
  textAlign: "center",
  borderRadius: "24px",
  background: "rgba(15, 23, 42, 0.72)",
  border: "1px solid rgba(148, 163, 184, 0.16)",
  color: "#cbd5e1",
};

const cardGrid = {
  display: "grid",
  gap: "22px",
};

const card = {
  display: "grid",
  gridTemplateColumns: "320px 1fr",
  gap: "20px",
  borderRadius: "28px",
  background: "rgba(255, 255, 255, 0.97)",
  color: "#0f172a",
  padding: "18px",
  boxShadow: "0 24px 48px rgba(2, 8, 23, 0.26)",
};

const cardImage = {
  width: "100%",
  height: "100%",
  minHeight: "260px",
  borderRadius: "20px",
  objectFit: "cover",
};

const imagePlaceholder = {
  minHeight: "260px",
  borderRadius: "20px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  background: "linear-gradient(135deg, #e2e8f0, #f8fafc)",
  border: "1px dashed #cbd5e1",
  color: "#64748b",
  fontWeight: 700,
};

const cardBody = {
  display: "flex",
  flexDirection: "column",
  gap: "16px",
};

const cardHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "14px",
  alignItems: "flex-start",
};

const cardEyebrow = {
  margin: 0,
  fontSize: "12px",
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const cardTitle = {
  margin: "6px 0 0",
  fontSize: "30px",
  lineHeight: 1.05,
};

const badge = {
  padding: "8px 12px",
  borderRadius: "999px",
  fontSize: "12px",
  fontWeight: 700,
  whiteSpace: "nowrap",
};

const detailsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
};

const infoBox = {
  borderRadius: "16px",
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  padding: "14px",
};

const infoLabel = {
  margin: 0,
  fontSize: "12px",
  color: "#64748b",
};

const infoValue = {
  margin: "8px 0 0",
  fontWeight: 700,
  fontSize: "15px",
};

const offerBox = {
  borderRadius: "20px",
  padding: "18px",
  background: "linear-gradient(135deg, #dbeafe, #eff6ff)",
  border: "1px solid #bfdbfe",
};

const offerLabel = {
  margin: 0,
  fontSize: "12px",
  color: "#1d4ed8",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  fontWeight: 700,
};

const offerValue = {
  margin: "10px 0 8px",
  fontSize: "34px",
  fontWeight: 800,
  color: "#0f172a",
};

const offerNote = {
  margin: 0,
  color: "#475569",
  lineHeight: 1.6,
};

const decisionRow = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const acceptBtn = {
  flex: "1 1 220px",
  border: "none",
  borderRadius: "14px",
  padding: "14px 18px",
  background: "linear-gradient(135deg, #16a34a, #22c55e)",
  color: "#fff",
  fontWeight: 800,
  cursor: "pointer",
};

const rejectBtn = {
  flex: "1 1 220px",
  borderRadius: "14px",
  padding: "14px 18px",
  background: "#fff1f2",
  border: "1px solid #fecdd3",
  color: "#be123c",
  fontWeight: 800,
  cursor: "pointer",
};

export default SellerStatusPage;
