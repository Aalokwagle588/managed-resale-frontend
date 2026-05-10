import { useEffect, useState } from "react";
import { getAllOrders } from "../services/adminApi";
import AdminOrderCard from "../components/AdminOrderCard";

function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await getAllOrders();
      setOrders(res.data.items);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div style={page}>
      <div style={shell}>
        <div style={header}>
          <div>
            <p style={eyebrow}>Post-Sale Management</p>
            <h1 style={title}>Order & Fund Release</h1>
            <p style={subtitle}>Track physical reception, verify products, and release payments to sellers.</p>
          </div>
          <button onClick={fetchOrders} style={refreshBtn}>Refresh</button>
        </div>

        {loading ? (
          <div style={empty}>Loading orders...</div>
        ) : orders.length === 0 ? (
          <div style={empty}>No orders found in the system.</div>
        ) : (
          <div style={grid}>
            {orders.map(order => (
              <AdminOrderCard key={order.id} order={order} refresh={fetchOrders} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const page = { minHeight: "100vh", background: "#F1F5F9", padding: "40px 0" };
const shell = { width: "min(1200px, calc(100% - 40px))", margin: "0 auto" };
const header = { display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "40px" };
const eyebrow = { margin: 0, fontSize: "12px", fontWeight: 900, color: "#6366F1", textTransform: "uppercase", letterSpacing: "0.1em" };
const title = { margin: "8px 0 0", fontSize: "36px", fontWeight: 900, color: "#0F172A" };
const subtitle = { margin: "8px 0 0", fontSize: "16px", color: "#64748B" };

const refreshBtn = { padding: "10px 20px", borderRadius: "10px", border: "1px solid #CBD5E1", background: "white", fontWeight: 700, cursor: "pointer" };
const grid = { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(400px, 1fr))", gap: "24px" };
const empty = { textAlign: "center", padding: "100px 0", color: "#64748B", fontWeight: 700 };

export default AdminOrdersPage;
