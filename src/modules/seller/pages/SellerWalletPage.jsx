import { useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";

function SellerWalletPage() {
  const { walletBalance } = useAuth();
  const [loading, setLoading] = useState(false);
  const [bankDetails, setBankDetails] = useState({ accountName: "", accountNumber: "", bankName: "" });

  const handleWithdraw = async () => {
    if (!bankDetails.accountNumber) return alert("Please enter bank details");
    alert("Withdrawal request submitted! Our team will process it within 24-48 hours.");
  };

  return (
    <div style={page}>
      <div style={shell}>
        <div style={header}>
          <div>
            <p style={eyebrow}>Financial Overview</p>
            <h1 style={title}>My Wallet</h1>
            <p style={subtitle}>Manage your earnings, view frozen funds, and request payouts to your bank account.</p>
          </div>
        </div>

        <div style={statsGrid}>
          <div style={mainStat}>
            <p style={statLabel}>Available Balance</p>
            <h2 style={statValue}>Rs. {Number(walletBalance?.available || 0).toLocaleString()}</h2>
            <p style={statMeta}>Funds ready for withdrawal or marketplace purchase.</p>
          </div>
          <div style={subStat}>
            <p style={statLabel}>Frozen Balance</p>
            <h2 style={statValueSmall}>Rs. {Number(walletBalance?.pending || 0).toLocaleString()}</h2>
            <p style={statMeta}>Funds locked until product handover & verification is complete.</p>
          </div>
        </div>

        <div style={payoutGrid}>
          <section style={card}>
            <h3 style={cardTitle}>Withdraw Funds</h3>
            <p style={cardSubtitle}>Transfer your available balance to your bank account.</p>
            
            <div style={inputGroup}>
              <label style={label}>Account Holder Name</label>
              <input 
                style={input} 
                placeholder="Full name as per bank record"
                value={bankDetails.accountName}
                onChange={(e) => setBankDetails({...bankDetails, accountName: e.target.value})}
              />
            </div>

            <div style={inputGroup}>
              <label style={label}>Bank Name</label>
              <input 
                style={input} 
                placeholder="e.g. Nabil Bank, Global IME"
                value={bankDetails.bankName}
                onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
              />
            </div>

            <div style={inputGroup}>
              <label style={label}>Account Number</label>
              <input 
                style={input} 
                placeholder="Enter your bank account number"
                value={bankDetails.accountNumber}
                onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
              />
            </div>

            <button 
              style={primaryBtn} 
              disabled={walletBalance?.available <= 0}
              onClick={handleWithdraw}
            >
              Request Payout
            </button>
            {walletBalance?.available <= 0 && <p style={warning}>Minimum withdrawal amount is Rs. 500</p>}
          </section>

          <section style={card}>
            <h3 style={cardTitle}>Recent Activity</h3>
            <p style={cardSubtitle}>Your latest wallet transactions.</p>
            <div style={emptyActivity}>
              No recent transactions found.
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

const page = { minHeight: "100vh", background: "#F8FAFC", padding: "60px 0" };
const shell = { width: "min(1100px, calc(100% - 40px))", margin: "0 auto" };
const header = { marginBottom: "40px" };
const eyebrow = { margin: 0, fontSize: "12px", fontWeight: 900, color: "#6366F1", textTransform: "uppercase", letterSpacing: "0.1em" };
const title = { margin: "8px 0 0", fontSize: "42px", fontWeight: 900, color: "#0F172A" };
const subtitle = { margin: "12px 0 0", fontSize: "17px", color: "#64748B", maxWidth: "600px" };

const statsGrid = { display: "grid", gridTemplateColumns: "1.5fr 1fr", gap: "24px", marginBottom: "40px" };
const mainStat = { background: "linear-gradient(135deg, #0F172A 0%, #1E293B 100%)", padding: "32px", borderRadius: "28px", color: "white" };
const subStat = { background: "white", padding: "32px", borderRadius: "28px", border: "1px solid #E2E8F0" };
const statLabel = { margin: 0, fontSize: "14px", fontWeight: 700, color: "#94A3B8", textTransform: "uppercase" };
const statValue = { margin: "12px 0", fontSize: "48px", fontWeight: 900 };
const statValueSmall = { margin: "12px 0", fontSize: "32px", fontWeight: 900, color: "#0F172A" };
const statMeta = { margin: 0, fontSize: "14px", color: "#64748B", lineHeight: 1.5 };

const payoutGrid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" };
const card = { background: "white", padding: "32px", borderRadius: "28px", border: "1px solid #E2E8F0" };
const cardTitle = { margin: 0, fontSize: "22px", fontWeight: 800 };
const cardSubtitle = { margin: "8px 0 24px", fontSize: "14px", color: "#64748B" };

const inputGroup = { marginBottom: "18px" };
const label = { display: "block", fontSize: "13px", fontWeight: 700, color: "#334155", marginBottom: "8px" };
const input = { width: "100%", padding: "14px", borderRadius: "14px", border: "1px solid #CBD5E1", fontSize: "15px", boxSizing: "border-box" };

const primaryBtn = { width: "100%", padding: "16px", background: "#6366F1", color: "white", border: "none", borderRadius: "14px", fontWeight: 800, fontSize: "16px", cursor: "pointer", marginTop: "10px" };
const warning = { margin: "12px 0 0", fontSize: "12px", color: "#EF4444", textAlign: "center", fontWeight: 700 };
const emptyActivity = { textAlign: "center", padding: "60px 0", color: "#94A3B8", fontSize: "14px", border: "1px dashed #E2E8F0", borderRadius: "20px", marginTop: "20px" };

export default SellerWalletPage;
