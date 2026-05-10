import { useState } from "react";
import { resolveStorageUrl } from "../../shared/config/api";
import { sendOffer, completeDeal, markIntakeReceived, verifyIntake, confirmIntakeHandoverOtp, releaseIntakeSellerFunds } from "../services/adminApi";

function AdminIntakeCard({ item, refresh, isPayoutMode = false }) {
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [condition, setCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [otp, setOtp] = useState("");

  const handleAction = async (actionFn, ...args) => {
    try {
      setLoading(true);
      await actionFn(item.id, ...args); // Note: backend needs to support intake_id for these or we need order_id
      refresh();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSendOffer = async () => {
    if (!price) return alert("Enter offer price");

    try {
      setLoading(true);
      await sendOffer(item.id, Number(price));
      refresh();
    } catch (err) {
      console.error(err);
      alert("Failed to send offer");
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async () => {
    try {
      setLoading(true);
      // Pass the real product name so the listing title is always accurate
      await completeDeal(item.id, item.product_name);
      refresh();
    } catch (err) {
      console.error(err);
      alert("Failed to complete deal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={card}>
      <div style={leftSection}>
        <div style={cardHeader}>
          <div>
            <p style={idText}>Intake #{item.id}</p>
            <h2 style={title}>{item.product_name}</h2>
          </div>
          <StatusBadge status={item.status} />
        </div>

        {item.image ? (
          <img
            src={resolveStorageUrl(item.image.image_path)}
            alt={item.product_name}
            style={image}
          />
        ) : (
          <div style={imagePlaceholder}>No image uploaded</div>
        )}
      </div>

      <div style={rightSection}>
        <div style={detailsGrid}>
          <Info label="Current Status" value={item.status?.replaceAll("_", " ")} />
          <Info label="Brand" value={item.brand} />
          <Info label="Category" value={item.category} />
          <Info label="Condition" value={item.condition} />
          <Info label="Expected Value" value={`Rs. ${item.expected_price}`} />
        </div>

        {item.status === "submitted" && (
          <div style={actionPanel}>
            <div style={noticeBox("#2563eb")}>
              This product is waiting for valuation.
            </div>
            <label style={inputLabel}>Offer Price</label>
            <input
              type="number"
              placeholder="Enter valuation amount"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              style={input}
            />
            <button onClick={handleSendOffer} style={primaryBtn} disabled={loading}>
              {loading ? "Sending..." : "Send Offer"}
            </button>
          </div>
        )}

        {item.status === "offer_sent" && (
          <div style={noticeBox("#f59e0b")}>
            Offer has been sent. Waiting for seller response.
          </div>
        )}

        {item.status === "seller_accepted" && (
          <div style={actionPanel}>
            <div style={noticeBox("#16a34a")}>
              Seller accepted the offer. You can now complete the deal.
            </div>
            <button onClick={handleComplete} style={successBtn} disabled={loading}>
              {loading ? "Completing..." : "Complete Deal & Create Listing"}
            </button>
          </div>
        )}

        {item.status === "seller_rejected" && (
          <div style={noticeBox("#dc2626")}>Seller rejected the offer. This product will not be listed.</div>
        )}

        {item.status === "deal_completed" && !isPayoutMode && (
          <div style={noticeBox("#0ea5e9")}>
            Deal completed. Product is now available for buyer marketplace.
          </div>
        )}

        {isPayoutMode && (
          <div style={payoutWorkflow}>
            <h4 style={workflowTitle}>Release Funds Workflow</h4>
            
            {(item.status === "seller_accepted" || item.status === "deal_completed") && (
              <div style={actionPanel}>
                <div style={noticeBox("#2563eb")}>Mark as received to start verification.</div>
                <input 
                  style={input} 
                  placeholder="Received condition..." 
                  value={condition}
                  onChange={(e) => setCondition(e.target.value)}
                />
                <button style={primaryBtn} onClick={() => handleAction(markIntakeReceived, condition)} disabled={loading}>
                  Mark Received
                </button>
              </div>
            )}

            {item.status === "product_received" && (
              <div style={actionPanel}>
                <div style={noticeBox("#f59e0b")}>Product received. Verify physical condition.</div>
                <textarea 
                  style={input} 
                  placeholder="Verification notes..." 
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
                <div style={btnRow}>
                  <button style={successBtn} onClick={() => handleAction(verifyIntake, true, notes)} disabled={loading}>
                    Pass Verification
                  </button>
                  <button style={dangerBtn} onClick={() => handleAction(verifyIntake, false, notes)} disabled={loading}>
                    Fail
                  </button>
                </div>
              </div>
            )}

            {item.status === "product_verified" && (
              <div style={actionPanel}>
                <div style={noticeBox("#16a34a")}>Verification passed. Enter Handover OTP.</div>
                <input 
                  style={input} 
                  placeholder="Enter 6-digit OTP" 
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
                <button style={successBtn} onClick={() => handleAction(confirmIntakeHandoverOtp, otp)} disabled={loading}>
                  Verify OTP & Confirm
                </button>
              </div>
            )}

            {item.status === "handover_confirmed" && (
              <div style={actionPanel}>
                <div style={noticeBox("#14b8a6")}>Handover confirmed. Release funds to seller.</div>
                <button style={primaryBtn} onClick={() => handleAction(releaseIntakeSellerFunds)} disabled={loading}>
                  Release Funds to Seller
                </button>
              </div>
            )}

            {item.status === "seller_wallet_credited" && (
              <div style={noticeBox("#0ea5e9")}>Earnings released to seller wallet.</div>
            )}
            
            <p style={{fontSize: 11, color: '#64748b', marginTop: 10}}>
              * Handover verification & balance release logic is active.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Info({ label, value }) {
  return (
    <div style={infoBox}>
      <p style={infoLabel}>{label}</p>
      <p style={infoValue}>{value || "-"}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    submitted: { bg: "#2563eb22", color: "#60a5fa", label: "Submitted" },
    offer_sent: { bg: "#f59e0b22", color: "#fbbf24", label: "Offer Sent" },
    seller_accepted: { bg: "#16a34a22", color: "#4ade80", label: "Accepted" },
    seller_rejected: { bg: "#dc262622", color: "#f87171", label: "Rejected" },
    deal_completed: { bg: "#0ea5e922", color: "#38bdf8", label: "Completed" },
  };

  const style = map[status] || {
    bg: "#334155",
    color: "#e2e8f0",
    label: status,
  };

  return (
    <span
      style={{
        background: style.bg,
        color: style.color,
        padding: "8px 12px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      {style.label}
    </span>
  );
}

const noticeBox = (accent) => ({
  padding: "14px 16px",
  borderRadius: "14px",
  background: `${accent}18`,
  border: `1px solid ${accent}55`,
  color: accent,
  fontWeight: 700,
  fontSize: "14px",
});

const card = {
  display: "grid",
  gridTemplateColumns: "360px 1fr",
  gap: "22px",
  background: "rgba(255,255,255,0.97)",
  borderRadius: "26px",
  padding: "20px",
  color: "#0f172a",
  boxShadow: "0 24px 48px rgba(0,0,0,0.26)",
  border: "1px solid rgba(255,255,255,0.6)",
  minHeight: "360px",
};

const leftSection = {
  display: "flex",
  flexDirection: "column",
};

const rightSection = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  gap: "18px",
};

const cardHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "12px",
  marginBottom: "14px",
};

const idText = {
  margin: 0,
  fontSize: "12px",
  color: "#64748b",
  textTransform: "uppercase",
  letterSpacing: "0.08em",
};

const title = {
  margin: "6px 0 0 0",
  fontSize: "28px",
  lineHeight: 1.05,
};

const image = {
  width: "100%",
  height: "280px",
  objectFit: "cover",
  borderRadius: "18px",
  marginTop: "4px",
};

const imagePlaceholder = {
  width: "100%",
  height: "280px",
  borderRadius: "18px",
  background: "linear-gradient(135deg, #e2e8f0, #f8fafc)",
  border: "1px dashed #cbd5e1",
  color: "#64748b",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontWeight: 700,
  marginTop: "4px",
};

const detailsGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
};

const infoBox = {
  background: "#f8fafc",
  border: "1px solid #e2e8f0",
  borderRadius: "16px",
  padding: "14px",
};

const infoLabel = {
  margin: 0,
  fontSize: "12px",
  color: "#64748b",
};

const infoValue = {
  margin: "8px 0 0 0",
  fontWeight: 700,
  fontSize: "15px",
};

const actionPanel = {
  display: "flex",
  flexDirection: "column",
  gap: "12px",
};

const inputLabel = {
  display: "block",
  fontSize: "13px",
  fontWeight: 700,
  color: "#334155",
};

const input = {
  width: "100%",
  padding: "13px 14px",
  borderRadius: "14px",
  border: "1px solid #cbd5e1",
  outline: "none",
  fontSize: "14px",
  boxSizing: "border-box",
};

const primaryBtn = {
  width: "100%",
  padding: "13px 16px",
  background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
  color: "white",
  border: "none",
  borderRadius: "14px",
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 10px 24px rgba(37,99,235,0.24)",
};

const dangerBtn = {
  width: "100%",
  padding: "13px 16px",
  background: "linear-gradient(135deg, #dc2626, #b91c1c)",
  color: "white",
  border: "none",
  borderRadius: "14px",
  fontWeight: 700,
  cursor: "pointer",
};

const btnRow = {
  display: "flex",
  gap: "10px",
};

const successBtn = {
  width: "100%",
  padding: "13px 16px",
  background: "linear-gradient(135deg, #16a34a, #15803d)",
  color: "white",
  border: "none",
  borderRadius: "14px",
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 10px 24px rgba(22,163,74,0.22)",
};

const payoutWorkflow = {
  marginTop: "20px",
  paddingTop: "20px",
  borderTop: "1px dashed #cbd5e1",
};

const workflowTitle = {
  margin: "0 0 12px 0",
  fontSize: "14px",
  fontWeight: 900,
  color: "#334155",
  textTransform: "uppercase",
};

export default AdminIntakeCard;
