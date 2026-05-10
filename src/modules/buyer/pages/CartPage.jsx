import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { resolveStorageUrl } from "../../shared/config/api";
import { getListingDisplayName } from "../../shared/utils/listingDisplay";
import { useBuyerAccount } from "../context/BuyerAccountContext";

function getViewportMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 820) return "mobile";
  if (window.innerWidth < 1180) return "tablet";
  return "desktop";
}

function getImageUrl(imagePath) {
  if (!imagePath) {
    return "https://placehold.co/500x420/f8fafc/0f172a?text=ManagedResale";
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return resolveStorageUrl(imagePath);
}

function CartPage() {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, setCheckoutItems } = useBuyerAccount();
  const [viewportMode, setViewportMode] = useState(getViewportMode);

  useEffect(() => {
    const handleResize = () => setViewportMode(getViewportMode());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = viewportMode === "mobile";
  const isTablet = viewportMode === "tablet";

  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.listing_price || item.buy_price || 0),
    0,
  );
  const serviceFee = subtotal ? Math.round(subtotal * 0.03) : 0;
  const delivery = cartItems.length ? 250 : 0;
  const total = subtotal + serviceFee + delivery;

  const handleCheckout = () => {
    if (!cartItems.length) {
      return;
    }

    setCheckoutItems(cartItems);
    navigate("/checkout");
  };

  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <div>
            <p style={eyebrow}>My Cart</p>
            <h1 style={title}>Review your selected verified products.</h1>
            <p style={subtitle}>
              Remove anything you do not want, then continue to checkout when you are ready to place the order.
            </p>
          </div>
          <Link to="/" style={browseButton}>
            Continue Shopping
          </Link>
        </section>

        {!cartItems.length ? (
          <section style={emptyCard}>
            <p style={eyebrow}>Your Cart</p>
            <h2 style={emptyTitle}>Your cart is empty.</h2>
            <p style={emptyText}>
              Explore verified products in the marketplace and add items here before checkout.
            </p>
            <Link to="/" style={primaryButton}>
              Browse Products
            </Link>
          </section>
        ) : (
          <div
            style={{
              ...contentGrid,
              gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr" : "minmax(0, 1.4fr) minmax(320px, 0.7fr)",
            }}
          >
            <section style={cartCard}>
              <div style={sectionHeader}>
                <div>
                  <p style={sectionEyebrow}>Selected Products</p>
                  <h2 style={sectionTitle}>{cartItems.length} item{cartItems.length === 1 ? "" : "s"} in cart</h2>
                </div>
              </div>

              <div style={cartList}>
                {cartItems.map((item) => {
                  const price = Number(item.listing_price || item.buy_price || 0);
                  const imagePath = item.image?.image_path || item.images?.[0]?.image_path || null;
                  const imageUrl = getImageUrl(imagePath);

                  return (
                    <article
                      key={item.id}
                      style={{
                        ...itemCard,
                        gridTemplateColumns: isMobile ? "1fr" : "140px minmax(0, 1fr)",
                      }}
                    >
                      <img src={imageUrl} alt={getListingDisplayName(item)} style={itemImage} />
                      <div style={itemBody}>
                        <div style={itemTopRow}>
                          <div>
                            <h3 style={itemTitle}>{getListingDisplayName(item)}</h3>
                            <p style={itemMeta}>
                              {[item.brand, item.category, item.condition].filter(Boolean).join(" • ")}
                            </p>
                          </div>
                          <p style={itemPrice}>Rs. {price.toLocaleString()}</p>
                        </div>
                        <p style={itemSupport}>
                          This item is part of our managed resale inventory and will continue to checkout with trust-focused order processing.
                        </p>
                        <div style={itemActions}>
                          <button type="button" style={removeButton} onClick={() => removeFromCart(item.id)}>
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>

            <aside
              style={{
                ...summaryCard,
                position: isMobile || isTablet ? "static" : "sticky",
                top: isMobile || isTablet ? "auto" : "108px",
              }}
            >
              <p style={sectionEyebrow}>Order Summary</p>
              <h2 style={summaryTitle}>Ready for checkout</h2>
              <div style={summaryRows}>
                <SummaryRow label="Items subtotal" value={`Rs. ${subtotal.toLocaleString()}`} />
                <SummaryRow label="Managed service fee" value={`Rs. ${serviceFee.toLocaleString()}`} />
                <SummaryRow label="Delivery" value={`Rs. ${delivery.toLocaleString()}`} />
                <SummaryRow label="Total" value={`Rs. ${total.toLocaleString()}`} strong />
              </div>
              <p style={summaryNote}>
                You can remove products from the cart at any time before moving to checkout.
              </p>
              <button type="button" style={primaryButton} onClick={handleCheckout}>
                Proceed to Checkout
              </button>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value, strong = false }) {
  return (
    <div style={summaryRow}>
      <span style={strong ? summaryLabelStrong : summaryLabel}>{label}</span>
      <span style={strong ? summaryValueStrong : summaryValue}>{value}</span>
    </div>
  );
}

const page = {
  background: "#F5F7FB",
  minHeight: "calc(100vh - 78px)",
  padding: "32px 0 72px",
};

const shell = {
  width: "min(1320px, calc(100% - 32px))",
  margin: "0 auto",
  display: "grid",
  gap: "28px",
};

const heroCard = {
  background: "linear-gradient(135deg, #0B1020 0%, #18203A 100%)",
  borderRadius: "28px",
  color: "#FFFFFF",
  padding: "32px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
  gap: "20px",
  flexWrap: "wrap",
  boxShadow: "0 24px 48px rgba(11, 16, 32, 0.18)",
};

const eyebrow = {
  margin: "0 0 10px",
  color: "#A5B4FC",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
};

const title = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "40px",
  lineHeight: 1.1,
  letterSpacing: "-0.04em",
};

const subtitle = {
  margin: "14px 0 0",
  maxWidth: "700px",
  color: "#CBD5E1",
  fontSize: "16px",
  lineHeight: 1.7,
};

const browseButton = {
  textDecoration: "none",
  minHeight: "48px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  borderRadius: "999px",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#FFFFFF",
  fontWeight: 800,
  background: "rgba(255,255,255,0.05)",
};

const contentGrid = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1.4fr) minmax(320px, 0.7fr)",
  gap: "24px",
  alignItems: "start",
};

const cartCard = {
  background: "#FFFFFF",
  borderRadius: "28px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 20px 40px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "24px",
};

const sectionHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
};

const sectionEyebrow = {
  margin: "0 0 8px",
  color: "#6366F1",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
};

const sectionTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "26px",
  lineHeight: 1.2,
  letterSpacing: "-0.03em",
};

const cartList = {
  display: "grid",
  gap: "18px",
};

const itemCard = {
  display: "grid",
  gridTemplateColumns: "140px minmax(0, 1fr)",
  gap: "20px",
  padding: "18px",
  borderRadius: "24px",
  background: "#F8FAFC",
  border: "1px solid #E5E7EB",
};

const itemImage = {
  width: "100%",
  height: "140px",
  objectFit: "cover",
  borderRadius: "18px",
  background: "#E2E8F0",
};

const itemBody = {
  display: "grid",
  gap: "12px",
};

const itemTopRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const itemTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "22px",
  lineHeight: 1.2,
  letterSpacing: "-0.03em",
};

const itemMeta = {
  margin: "8px 0 0",
  color: "#6B7280",
  fontSize: "14px",
  lineHeight: 1.6,
};

const itemPrice = {
  margin: 0,
  color: "#111827",
  fontSize: "22px",
  fontWeight: 900,
  letterSpacing: "-0.03em",
};

const itemSupport = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  lineHeight: 1.7,
};

const itemActions = {
  display: "flex",
  justifyContent: "flex-start",
};

const removeButton = {
  minHeight: "42px",
  padding: "0 18px",
  borderRadius: "999px",
  border: "1px solid #E5E7EB",
  background: "#FFFFFF",
  color: "#DC2626",
  fontWeight: 800,
  cursor: "pointer",
};

const summaryCard = {
  background: "#FFFFFF",
  borderRadius: "28px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 20px 40px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "18px",
  position: "sticky",
  top: "108px",
};

const summaryTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "28px",
  lineHeight: 1.15,
  letterSpacing: "-0.04em",
};

const summaryRows = {
  display: "grid",
  gap: "12px",
};

const summaryRow = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
};

const summaryLabel = {
  color: "#6B7280",
  fontSize: "14px",
};

const summaryLabelStrong = {
  color: "#111827",
  fontSize: "15px",
  fontWeight: 800,
};

const summaryValue = {
  color: "#111827",
  fontSize: "15px",
  fontWeight: 700,
};

const summaryValueStrong = {
  color: "#111827",
  fontSize: "18px",
  fontWeight: 900,
};

const summaryNote = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  lineHeight: 1.7,
};

const primaryButton = {
  minHeight: "50px",
  padding: "0 20px",
  border: "none",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF, #3B82F6)",
  color: "#FFFFFF",
  fontWeight: 900,
  cursor: "pointer",
  boxShadow: "0 16px 30px rgba(99, 91, 255, 0.2)",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

const emptyCard = {
  background: "#FFFFFF",
  borderRadius: "28px",
  border: "1px solid #E5E7EB",
  boxShadow: "0 20px 40px rgba(15, 23, 42, 0.06)",
  padding: "42px",
  display: "grid",
  gap: "14px",
  justifyItems: "start",
};

const emptyTitle = {
  margin: 0,
  color: "#111827",
  fontSize: "32px",
  lineHeight: 1.1,
  letterSpacing: "-0.04em",
};

const emptyText = {
  margin: 0,
  color: "#6B7280",
  fontSize: "16px",
  lineHeight: 1.7,
  maxWidth: "640px",
};

export default CartPage;
