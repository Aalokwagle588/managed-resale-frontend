import { useState } from "react";
import { markProductReceived, verifyProduct, confirmHandoverOtp, releaseSellerFunds } from "../services/adminApi";

function AdminOrderCard({ order, refresh }) {
  const [loading, setLoading] = useState(false);
  const [condition, setCondition] = useState("");
  const [notes, setNotes] = useState("");
  const [otp, setOtp] = useState("");

  const handleAction = async (actionFn, ...args) => {
    try {
      setLoading(true);
      await actionFn(order.id, ...args);
      refresh();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.detail || "Action failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={card}>
      <div style={cardHeader}>
        <div>
          <p style={idText}>Order #{order.order_number}</p>
          <h2 style={title}>Order Details</h2>
        </div>
        <StatusBadge status={order.order_status} />
      </div>

      <div style={detailsGrid}>
        <Info label="Total Amount" value={`Rs. ${order.total_amount}`} />
        <Info label="Seller Earnings" value={`Rs. ${order.seller_earning_amount}`} />
        <Info label="Payment Status" value={order.payment_status} />
        <Info label="Handover OTP" value={order.otp_verified ? "Verified" : "Pending"} />
      </div>

      {order.order_status === "paid" && (
        <div style={actionPanel}>
          <div style={noticeBox("#2563eb")}>Product is paid. Mark as received when it arrives.</div>
          <input 
            style={input} 
            placeholder="Received condition (e.g. Good, as described)" 
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
          />
          <button style={primaryBtn} onClick={() => handleAction(markProductReceived, condition)} disabled={loading}>
            Mark Received
          </button>
        </div>
      )}

      {order.order_status === "product_received" && (
        <div style={actionPanel}>
          <div style={noticeBox("#f59e0b")}>Product received. Verify physical condition.</div>
          <textarea 
            style={input} 
            placeholder="Verification notes..." 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <div style={btnRow}>
            <button style={successBtn} onClick={() => handleAction(verifyProduct, true, notes)} disabled={loading}>
              Pass Verification
            </button>
            <button style={dangerBtn} onClick={() => handleAction(verifyProduct, false, notes)} disabled={loading}>
              Fail Verification
            </button>
          </div>
        </div>
      )}

      {order.order_status === "product_verified" && (
        <div style={actionPanel}>
          <div style={noticeBox("#16a34a")}>Verification passed. Enter Seller's Handover OTP.</div>
          <input 
            style={input} 
            placeholder="Enter 6-digit OTP" 
            value={otp}
            onChange={(e) => setOtp(e.target.value)}
          />
          <button style={successBtn} onClick={() => handleAction(confirmHandoverOtp, otp)} disabled={loading}>
            Verify OTP & Confirm Handover
          </button>
        </div>
      )}

      {order.order_status === "handover_confirmed" && (
        <div style={actionPanel}>
          <div style={noticeBox("#14b8a6")}>Handover confirmed. Release funds to seller wallet.</div>
          <button style={primaryBtn} onClick={() => handleAction(releaseSellerFunds)} disabled={loading}>
            Release Funds to Seller
          </button>
        </div>
      )}

      {order.order_status === "seller_wallet_credited" && (
        <div style={noticeBox("#0ea5e9")}>Deal Finalized. Seller wallet has been credited.</div>
      )}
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
    paid: { bg: "#2563eb22", color: "#60a5fa", label: "Paid" },
    product_received: { bg: "#f59e0b22", color: "#fbbf24", label: "Received" },
    product_verified: { bg: "#16a34a22", color: "#4ade80", label: "Verified" },
    handover_confirmed: { bg: "#14b8a622", color: "#2dd4bf", label: "Handover OK" },
    seller_wallet_credited: { bg: "#0ea5e922", color: "#38bdf8", label: "Finalized" },
  };

  const style = map[status] || { bg: "#334155", color: "#e2e8f0", label: status };

  return (
    <span style={{ background: style.bg, color: style.color, padding: "6px 12px", borderRadius: "99px", fontSize: "12px", fontWeight: 700 }}>
      {style.label}
    </span>
  );
}

const noticeBox = (accent) => ({
  padding: "12px",
  borderRadius: "12px",
  background: `${accent}15`,
  color: accent,
  fontWeight: 700,
  fontSize: "13px",
  marginBottom: "10px",
});

const card = {
  background: "#FFFFFF",
  borderRadius: "24px",
  padding: "24px",
  border: "1px solid #E2E8F0",
  boxShadow: "0 10px 25px rgba(0,0,0,0.05)",
  display: "flex",
  flexDirection: "column",
  gap: "20px",
};

const cardHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
};

const idText = { margin: 0, fontSize: "11px", color: "#64748B", textTransform: "uppercase" };
const title = { margin: "4px 0 0", fontSize: "20px", fontWeight: 800 };

const detailsGrid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" };
const infoBox = { background: "#F8FAFC", padding: "12px", borderRadius: "12px", border: "1px solid #F1F5F9" };
const infoLabel = { margin: 0, fontSize: "11px", color: "#64748B" };
const infoValue = { margin: "4px 0 0", fontSize: "14px", fontWeight: 700 };

const actionPanel = { display: "flex", flexDirection: "column", gap: "10px", padding: "16px", background: "#F8FAFC", borderRadius: "16px", border: "1px solid #F1F5F9" };
const input = { width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #CBD5E1", fontSize: "14px", boxSizing: "border-box" };

const btnRow = { display: "flex", gap: "10px" };
const primaryBtn = { width: "100%", padding: "12px", background: "#2563EB", color: "white", border: "none", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };
const successBtn = { width: "100%", padding: "12px", background: "#16A34A", color: "white", border: "none", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };
const dangerBtn = { width: "100%", padding: "12px", background: "#DC2626", color: "white", border: "none", borderRadius: "10px", fontWeight: 700, cursor: "pointer" };

export default AdminOrderCard;
