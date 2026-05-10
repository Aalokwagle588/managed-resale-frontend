import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { resolveStorageUrl } from "../../shared/config/api";
import { getListingDisplayName } from "../../shared/utils/listingDisplay";
import { useBuyerAccount } from "../context/BuyerAccountContext";

function getViewportMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 760) return "mobile";
  if (window.innerWidth < 1080) return "tablet";
  return "desktop";
}

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function formatLabel(value) {
  if (!value) return "Not specified";

  return value
    .toString()
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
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

function getPaymentVisual(methodId) {
  switch (methodId) {
    case "esewa":
      return { icon: "eS", accent: "#16A34A", soft: "#ECFDF3" };
    case "khalti":
      return { icon: "Kh", accent: "#7C3AED", soft: "#F5F3FF" };
    default:
      return { icon: "COD", accent: "#F59E0B", soft: "#FFF7ED" };
  }
}

function getAddressBadge(address) {
  if (address?.type) {
    return formatLabel(address.type);
  }

  return address?.isDefault ? "Default" : "Saved";
}

function CheckoutPage() {
  const navigate = useNavigate();
  const {
    addresses,
    cartItems,
    paymentMethods,
    checkoutItem,
    checkoutItems,
    addAddress,
    setDefaultAddress,
    setDefaultPaymentMethod,
    placeOrder,
  } = useBuyerAccount();
  const [viewportMode, setViewportMode] = useState(getViewportMode);
  const [showAddressForm, setShowAddressForm] = useState(addresses.length === 0);
  const [success, setSuccess] = useState(null);
  const [orderNotes, setOrderNotes] = useState("");

  const defaultAddress = addresses.find((item) => item.isDefault) || null;
  const defaultPayment = paymentMethods.find((item) => item.isDefault) || null;
  const [selectedAddressId, setSelectedAddressId] = useState(defaultAddress?.id || "");
  const [selectedPaymentId, setSelectedPaymentId] = useState(defaultPayment?.id || "");
  const [addressForm, setAddressForm] = useState({
    fullName: "",
    phone: "",
    city: "Kathmandu",
    area: "",
    landmark: "",
    type: "home",
  });

  useEffect(() => {
    const handleResize = () => setViewportMode(getViewportMode());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = viewportMode === "mobile";
  const isTablet = viewportMode === "tablet";
  const isStacked = isMobile || isTablet;

  const activeItems = useMemo(() => {
    if (checkoutItems.length) {
      return checkoutItems;
    }

    if (checkoutItem) {
      return [checkoutItem];
    }

    return cartItems.length ? cartItems : [];
  }, [cartItems, checkoutItem, checkoutItems]);

  const totals = useMemo(() => {
    const subtotal = activeItems.reduce(
      (sum, item) => sum + Number(item?.listing_price || item?.buy_price || 0),
      0,
    );
    const serviceFee = subtotal ? Math.round(subtotal * 0.03) : 0;
    const delivery = activeItems.length ? 250 : 0;

    return {
      subtotal,
      serviceFee,
      delivery,
      total: subtotal + serviceFee + delivery,
    };
  }, [activeItems]);

  const selectedAddress = addresses.find((item) => item.id === selectedAddressId) || null;
  const selectedPayment = paymentMethods.find((item) => item.id === selectedPaymentId) || null;
  const primaryItem = activeItems[0] || null;
  const primaryItemImage = primaryItem
    ? getImageUrl(primaryItem.image?.image_path || primaryItem.images?.[0]?.image_path || null)
    : getImageUrl(null);
  const extraItemCount = Math.max(activeItems.length - 1, 0);

  const handleAddressChange = (event) => {
    const { name, value } = event.target;
    setAddressForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleAddAddress = (event) => {
    event.preventDefault();
    const nextAddress = addAddress({
      ...addressForm,
      isDefault: true,
    });

    setSelectedAddressId(nextAddress.id);
    setShowAddressForm(false);
    setDefaultAddress(nextAddress.id);
    setAddressForm({
      fullName: "",
      phone: "",
      city: "Kathmandu",
      area: "",
      landmark: "",
      type: "home",
    });
  };

  const handleConfirmOrder = () => {
    if (!activeItems.length || !selectedAddressId || !selectedPaymentId) {
      return;
    }

    setDefaultAddress(selectedAddressId);
    setDefaultPaymentMethod(selectedPaymentId);
    const order = placeOrder({
      addressId: selectedAddressId,
      paymentMethodId: selectedPaymentId,
      checkoutItem: activeItems[0],
      checkoutItems: activeItems,
    });
    setSuccess({
      ...order,
      note: orderNotes.trim(),
    });
  };

  if (!activeItems.length && !success) {
    return (
      <div style={page}>
        <div style={shell}>
          <section style={messageCard}>
            <p style={pageLabel}>SECURE CHECKOUT</p>
            <h1 style={pageTitle}>No product selected for checkout yet.</h1>
            <p style={pageSubtitle}>
              Open the marketplace, review a product, and continue here once you are ready to confirm delivery and payment.
            </p>
            <div style={messageActions}>
              <Link to="/" style={primaryAction}>
                Browse products
              </Link>
              <Link to="/account/dashboard" style={secondaryAction}>
                Open dashboard
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div style={page}>
        <div style={shell}>
          <section style={messageCard}>
            <p style={pageLabel}>ORDER CONFIRMED</p>
            <h1 style={pageTitle}>Your order has been placed.</h1>
            <p style={pageSubtitle}>
              {success.items?.length || 1} item{(success.items?.length || 1) === 1 ? "" : "s"} confirmed with{" "}
              {success.paymentMethod?.label}. Delivery is set for {success.address?.city}, {success.address?.area}.
            </p>
            {success.note && (
              <div style={miniSummaryCard}>
                <p style={miniSummaryLabel}>Saved note</p>
                <p style={miniSummaryValue}>{success.note}</p>
              </div>
            )}
            <div style={messageActions}>
              <Link to="/account/dashboard" style={primaryAction}>
                View account dashboard
              </Link>
              <button type="button" style={secondaryButton} onClick={() => navigate("/")}>
                Continue shopping
              </button>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div style={page}>
      <div style={shell}>
        <section style={checkoutHeader}>
          <div style={headerCopy}>
            <p style={pageLabel}>SECURE CHECKOUT</p>
            <h1 style={pageTitle}>Complete your order</h1>
            <p style={pageSubtitle}>
              Choose delivery address, payment method, and review your order before confirming.
            </p>
          </div>

          <div style={trustPillRow}>
            <TrustPill label="Secure payment" />
            <TrustPill label="OTP verified transactions" />
            <TrustPill label="eSewa / Khalti / COD supported" />
          </div>
        </section>

        <div
          style={{
            ...contentGrid,
            gridTemplateColumns: isStacked ? "1fr" : "minmax(0, 1.6fr) minmax(340px, 0.9fr)",
          }}
        >
          <div style={mainColumn}>
            <section style={panelCard}>
              <div style={panelHeader}>
                <div>
                  <h2 style={panelTitle}>Delivery address</h2>
                  <p style={panelSubtitle}>Select an existing address or add a new one.</p>
                </div>
                <button
                  type="button"
                  style={panelActionButton}
                  onClick={() => setShowAddressForm((prev) => !prev)}
                >
                  + Add address
                </button>
              </div>

              {addresses.length > 0 && (
                <div style={stack}>
                  {addresses.map((address) => {
                    const selected = selectedAddressId === address.id;

                    return (
                      <button
                        key={address.id}
                        type="button"
                        onClick={() => setSelectedAddressId(address.id)}
                        style={{
                          ...addressCard,
                          ...(selected ? addressCardActive : null),
                        }}
                      >
                        <div style={addressCardBody}>
                          <div style={addressTopRow}>
                            <div style={addressIdentity}>
                              <p style={addressName}>{address.fullName}</p>
                              <span style={addressTypeBadge}>{getAddressBadge(address)}</span>
                            </div>
                            {selected && <span style={selectedPill}>Selected</span>}
                          </div>
                          <p style={addressMeta}>
                            {address.city}, {address.area} • {address.phone}
                          </p>
                          {address.landmark && <p style={addressMeta}>Landmark: {address.landmark}</p>}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {showAddressForm && (
                <form style={addressFormShell} onSubmit={handleAddAddress}>
                  <div
                    style={{
                      ...formGrid,
                      gridTemplateColumns: isMobile ? "1fr" : "repeat(2, minmax(0, 1fr))",
                    }}
                  >
                    <Field label="Full name">
                      <input
                        name="fullName"
                        value={addressForm.fullName}
                        onChange={handleAddressChange}
                        style={input}
                        placeholder="Receiver name"
                        required
                      />
                    </Field>
                    <Field label="Phone number">
                      <input
                        name="phone"
                        value={addressForm.phone}
                        onChange={handleAddressChange}
                        style={input}
                        placeholder="+977 98XXXXXXXX"
                        required
                      />
                    </Field>
                    <Field label="City">
                      <input
                        name="city"
                        value={addressForm.city}
                        onChange={handleAddressChange}
                        style={input}
                        placeholder="Kathmandu"
                        required
                      />
                    </Field>
                    <Field label="Area">
                      <input
                        name="area"
                        value={addressForm.area}
                        onChange={handleAddressChange}
                        style={input}
                        placeholder="Baneshwor"
                        required
                      />
                    </Field>
                    <Field label="Landmark">
                      <input
                        name="landmark"
                        value={addressForm.landmark}
                        onChange={handleAddressChange}
                        style={input}
                        placeholder="Nearby landmark"
                      />
                    </Field>
                    <Field label="Address type">
                      <select
                        name="type"
                        value={addressForm.type}
                        onChange={handleAddressChange}
                        style={input}
                      >
                        <option value="home">Home</option>
                        <option value="office">Office</option>
                        <option value="other">Other</option>
                      </select>
                    </Field>
                  </div>
                  <button type="submit" style={secondaryPrimaryButton}>
                    Save address
                  </button>
                </form>
              )}
            </section>

            <section style={panelCard}>
              <div style={panelHeader}>
                <div>
                  <h2 style={panelTitle}>Payment method</h2>
                  <p style={panelSubtitle}>Choose how you want to pay for this order.</p>
                </div>
              </div>

              <div style={stack}>
                {paymentMethods.map((method) => {
                  const selected = selectedPaymentId === method.id;
                  const visual = getPaymentVisual(method.id);

                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setSelectedPaymentId(method.id)}
                      style={{
                        ...paymentCard,
                        ...(selected ? paymentCardActive : null),
                      }}
                    >
                      <div style={paymentCardLeft}>
                        <div
                          style={{
                            ...paymentIconBox,
                            background: visual.soft,
                            color: visual.accent,
                          }}
                        >
                          {visual.icon}
                        </div>
                        <div style={paymentCopy}>
                          <p style={paymentTitle}>{method.label}</p>
                          <p style={paymentDescription}>{method.detail}</p>
                        </div>
                      </div>

                      <div style={paymentSelectionWrap}>
                        <span style={paymentSelectText}>{selected ? "Selected" : "Choose"}</span>
                        <span
                          style={{
                            ...paymentRadio,
                            ...(selected ? paymentRadioActive : null),
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            <section style={panelCard}>
              <div style={panelHeaderCompact}>
                <div>
                  <h2 style={panelTitle}>Confirmation help</h2>
                  <p style={panelSubtitle}>Optional delivery note and trust details before you confirm.</p>
                </div>
              </div>

              <Field label="Order note">
                <textarea
                  value={orderNotes}
                  onChange={(event) => setOrderNotes(event.target.value)}
                  rows={isMobile ? 4 : 3}
                  style={textarea}
                  placeholder="Optional note for apartment access, landmark guidance, or delivery timing."
                />
              </Field>

              <div style={trustStrip}>
                <span style={trustBadge}>OTP-ready</span>
                <span style={trustBadge}>Wallet support</span>
                <span style={trustBadge}>Secure checkout</span>
                <span style={trustBadge}>Verified order flow</span>
              </div>

              <p style={supportText}>
                Notes stay in this checkout review for now while full order-note sync is being prepared for the managed resale flow.
              </p>
            </section>
          </div>

          <aside
            style={{
              ...summaryCard,
              position: isStacked ? "static" : "sticky",
              top: isStacked ? "auto" : "98px",
            }}
          >
            <p style={summaryLabelEyebrow}>ORDER SUMMARY</p>

            {primaryItem && (
              <div style={productSummaryCard}>
                <img
                  src={primaryItemImage}
                  alt={getListingDisplayName(primaryItem)}
                  style={productSummaryImage}
                  onError={(event) => {
                    event.target.src = "https://placehold.co/500x420/f8fafc/0f172a?text=ManagedResale";
                  }}
                />
                <div style={productSummaryBody}>
                  <div style={productSummaryTop}>
                    <div>
                      <h2 style={productSummaryTitle}>{getListingDisplayName(primaryItem)}</h2>
                      <p style={productSummaryMeta}>
                        {[primaryItem.brand || "ManagedResale", primaryItem.category, primaryItem.condition]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    {extraItemCount > 0 && <span style={extraCountPill}>+{extraItemCount}</span>}
                  </div>
                  <p style={productSummaryQuantity}>
                    Quantity: {activeItems.length} item{activeItems.length === 1 ? "" : "s"}
                  </p>
                </div>
              </div>
            )}

            <div style={summaryRows}>
              <SummaryRow label="Items subtotal" value={formatCurrency(totals.subtotal)} />
              <SummaryRow label="Service fee" value={formatCurrency(totals.serviceFee)} />
              <SummaryRow label="Delivery" value={formatCurrency(totals.delivery)} />
            </div>

            <div style={summaryDivider} />

            <SummaryRow label="Total" value={formatCurrency(totals.total)} strong />

            <div style={miniSummaryStack}>
              <div style={miniSummaryCard}>
                <p style={miniSummaryLabel}>Selected address</p>
                <p style={miniSummaryValue}>
                  {selectedAddress
                    ? `${selectedAddress.fullName} • ${selectedAddress.city}, ${selectedAddress.area}`
                    : "No address selected"}
                </p>
              </div>
              <div style={miniSummaryCard}>
                <p style={miniSummaryLabel}>Selected payment method</p>
                <p style={miniSummaryValue}>
                  {selectedPayment ? selectedPayment.label : "No payment method selected"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleConfirmOrder}
              style={{
                ...confirmButton,
                ...(!selectedAddressId || !selectedPaymentId ? confirmButtonDisabled : null),
              }}
              disabled={!selectedAddressId || !selectedPaymentId}
            >
              Pay and confirm order
            </button>

            <Link to="/" style={summaryLink}>
              Back to marketplace
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={field}>
      <span style={fieldLabel}>{label}</span>
      {children}
    </label>
  );
}

function SummaryRow({ label, value, strong = false }) {
  return (
    <div style={summaryRow}>
      <span style={strong ? summaryRowLabelStrong : summaryRowLabel}>{label}</span>
      <span style={strong ? summaryRowValueStrong : summaryRowValue}>{value}</span>
    </div>
  );
}

function TrustPill({ label }) {
  return <span style={headerTrustPill}>{label}</span>;
}

const page = {
  minHeight: "calc(100vh - 78px)",
  background: "#F6F7FB",
  padding: "24px 0 40px",
};

const shell = {
  width: "min(1200px, calc(100% - 48px))",
  margin: "0 auto",
  display: "grid",
  gap: "20px",
};

const checkoutHeader = {
  minHeight: "150px",
  background: "linear-gradient(180deg, #FFFFFF 0%, #F9FBFF 100%)",
  borderRadius: "24px",
  border: "1px solid #E8EBF3",
  padding: "24px 28px",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.05)",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-end",
  gap: "16px",
  flexWrap: "wrap",
};

const headerCopy = {
  display: "grid",
  gap: "8px",
  maxWidth: "720px",
};

const pageLabel = {
  margin: 0,
  fontSize: "11px",
  letterSpacing: "0.14em",
  fontWeight: 800,
  textTransform: "uppercase",
  color: "#6A5CFF",
};

const pageTitle = {
  margin: 0,
  color: "#121826",
  fontSize: "32px",
  lineHeight: 1.08,
  fontWeight: 700,
  letterSpacing: "-0.03em",
};

const pageSubtitle = {
  margin: 0,
  color: "#667085",
  fontSize: "14px",
  lineHeight: 1.6,
};

const trustPillRow = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
  alignItems: "center",
};

const headerTrustPill = {
  padding: "8px 12px",
  borderRadius: "999px",
  background: "#F7F5FF",
  border: "1px solid #E7EAF2",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 700,
};

const contentGrid = {
  display: "grid",
  gap: "24px",
  alignItems: "start",
};

const mainColumn = {
  display: "grid",
  gap: "20px",
};

const panelCard = {
  background: "#FFFFFF",
  border: "1px solid #E7EAF2",
  borderRadius: "20px",
  padding: "20px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
  display: "grid",
  gap: "18px",
};

const panelHeader = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "12px",
  flexWrap: "wrap",
};

const panelHeaderCompact = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "flex-start",
  gap: "12px",
  flexWrap: "wrap",
};

const panelTitle = {
  margin: 0,
  color: "#121826",
  fontSize: "20px",
  fontWeight: 700,
};

const panelSubtitle = {
  margin: "6px 0 0",
  color: "#667085",
  fontSize: "13px",
  lineHeight: 1.55,
};

const panelActionButton = {
  minHeight: "38px",
  padding: "0 14px",
  borderRadius: "999px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  color: "#5B4BFF",
  fontSize: "13px",
  fontWeight: 700,
  cursor: "pointer",
};

const stack = {
  display: "grid",
  gap: "12px",
};

const addressCard = {
  minHeight: "88px",
  borderRadius: "16px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  padding: "14px 16px",
  cursor: "pointer",
  textAlign: "left",
};

const addressCardActive = {
  borderColor: "#6A5CFF",
  background: "#F7F5FF",
  boxShadow: "0 10px 22px rgba(106, 92, 255, 0.08)",
};

const addressCardBody = {
  display: "grid",
  gap: "8px",
};

const addressTopRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const addressIdentity = {
  display: "flex",
  gap: "8px",
  alignItems: "center",
  flexWrap: "wrap",
};

const addressName = {
  margin: 0,
  fontSize: "14px",
  fontWeight: 600,
  color: "#121826",
};

const addressTypeBadge = {
  padding: "4px 8px",
  borderRadius: "999px",
  background: "#F1F5F9",
  color: "#64748B",
  fontSize: "11px",
  fontWeight: 700,
};

const selectedPill = {
  padding: "5px 9px",
  borderRadius: "999px",
  background: "#6A5CFF",
  color: "#FFFFFF",
  fontSize: "11px",
  fontWeight: 800,
};

const addressMeta = {
  margin: 0,
  fontSize: "12px",
  lineHeight: 1.5,
  color: "#667085",
};

const addressFormShell = {
  borderTop: "1px solid #EEF2F7",
  paddingTop: "18px",
  display: "grid",
  gap: "16px",
};

const formGrid = {
  display: "grid",
  gap: "14px",
};

const field = {
  display: "grid",
  gap: "6px",
};

const fieldLabel = {
  color: "#121826",
  fontSize: "12px",
  fontWeight: 700,
};

const input = {
  width: "100%",
  boxSizing: "border-box",
  minHeight: "42px",
  borderRadius: "14px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  padding: "0 14px",
  color: "#121826",
  fontSize: "13px",
  outline: "none",
};

const textarea = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: "14px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  padding: "12px 14px",
  color: "#121826",
  fontSize: "13px",
  lineHeight: 1.55,
  outline: "none",
  resize: "vertical",
};

const secondaryPrimaryButton = {
  minHeight: "40px",
  borderRadius: "12px",
  border: "none",
  padding: "0 18px",
  background: "linear-gradient(135deg, #6A5CFF, #4F46E5)",
  color: "#FFFFFF",
  fontSize: "13px",
  fontWeight: 700,
  cursor: "pointer",
  justifySelf: "start",
};

const paymentCard = {
  minHeight: "64px",
  borderRadius: "14px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  padding: "14px 16px",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: "12px",
  cursor: "pointer",
  textAlign: "left",
};

const paymentCardActive = {
  borderColor: "#6A5CFF",
  background: "#F7F5FF",
  boxShadow: "0 10px 22px rgba(106, 92, 255, 0.08)",
};

const paymentCardLeft = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  minWidth: 0,
};

const paymentIconBox = {
  width: "38px",
  height: "38px",
  borderRadius: "12px",
  display: "grid",
  placeItems: "center",
  fontSize: "12px",
  fontWeight: 800,
  flexShrink: 0,
};

const paymentCopy = {
  display: "grid",
  gap: "4px",
  minWidth: 0,
};

const paymentTitle = {
  margin: 0,
  color: "#121826",
  fontSize: "14px",
  fontWeight: 600,
};

const paymentDescription = {
  margin: 0,
  color: "#667085",
  fontSize: "12px",
  lineHeight: 1.45,
};

const paymentSelectionWrap = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexShrink: 0,
};

const paymentSelectText = {
  color: "#667085",
  fontSize: "12px",
  fontWeight: 700,
};

const paymentRadio = {
  width: "18px",
  height: "18px",
  borderRadius: "999px",
  border: "1px solid #CBD5E1",
  background: "#FFFFFF",
  boxSizing: "border-box",
};

const paymentRadioActive = {
  border: "5px solid #6A5CFF",
};

const trustStrip = {
  background: "#F8FAFC",
  border: "1px solid #E7EAF2",
  borderRadius: "14px",
  padding: "14px 16px",
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
};

const trustBadge = {
  padding: "6px 10px",
  borderRadius: "999px",
  background: "#FFFFFF",
  border: "1px solid #E7EAF2",
  color: "#475569",
  fontSize: "12px",
  fontWeight: 700,
};

const supportText = {
  margin: 0,
  color: "#667085",
  fontSize: "12px",
  lineHeight: 1.55,
};

const summaryCard = {
  background: "#FFFFFF",
  borderRadius: "20px",
  border: "1px solid #E7EAF2",
  padding: "20px",
  boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
  display: "grid",
  gap: "18px",
};

const summaryLabelEyebrow = {
  margin: 0,
  color: "#6A5CFF",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const productSummaryCard = {
  display: "grid",
  gridTemplateColumns: "72px minmax(0, 1fr)",
  gap: "14px",
  alignItems: "center",
};

const productSummaryImage = {
  width: "72px",
  height: "72px",
  borderRadius: "14px",
  objectFit: "cover",
  display: "block",
  background: "#F8FAFC",
};

const productSummaryBody = {
  display: "grid",
  gap: "6px",
  minWidth: 0,
};

const productSummaryTop = {
  display: "flex",
  justifyContent: "space-between",
  gap: "10px",
  alignItems: "flex-start",
};

const productSummaryTitle = {
  margin: 0,
  color: "#121826",
  fontSize: "18px",
  lineHeight: 1.2,
  fontWeight: 700,
};

const productSummaryMeta = {
  margin: "4px 0 0",
  color: "#667085",
  fontSize: "12px",
  lineHeight: 1.45,
};

const extraCountPill = {
  padding: "5px 8px",
  borderRadius: "999px",
  background: "#F1F5F9",
  color: "#475569",
  fontSize: "11px",
  fontWeight: 800,
  flexShrink: 0,
};

const productSummaryQuantity = {
  margin: 0,
  color: "#98A2B3",
  fontSize: "12px",
  lineHeight: 1.4,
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

const summaryRowLabel = {
  color: "#667085",
  fontSize: "13px",
  lineHeight: 1.4,
};

const summaryRowValue = {
  color: "#121826",
  fontSize: "13px",
  fontWeight: 700,
};

const summaryRowLabelStrong = {
  color: "#121826",
  fontSize: "15px",
  fontWeight: 700,
};

const summaryRowValueStrong = {
  color: "#121826",
  fontSize: "18px",
  fontWeight: 800,
};

const summaryDivider = {
  height: "1px",
  background: "#E7EAF2",
};

const miniSummaryStack = {
  display: "grid",
  gap: "12px",
};

const miniSummaryCard = {
  background: "#FAFBFD",
  border: "1px solid #E7EAF2",
  borderRadius: "14px",
  padding: "12px 14px",
};

const miniSummaryLabel = {
  margin: 0,
  color: "#98A2B3",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const miniSummaryValue = {
  margin: "6px 0 0",
  color: "#121826",
  fontSize: "13px",
  lineHeight: 1.5,
  fontWeight: 600,
};

const confirmButton = {
  width: "100%",
  minHeight: "48px",
  borderRadius: "14px",
  border: "none",
  background: "linear-gradient(135deg, #6A5CFF, #4F46E5)",
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: 600,
  cursor: "pointer",
  boxShadow: "0 10px 20px rgba(90, 76, 255, 0.25)",
  transition: "transform 0.2s ease, box-shadow 0.2s ease",
};

const confirmButtonDisabled = {
  background: "#C7CFDD",
  boxShadow: "none",
  cursor: "not-allowed",
};

const summaryLink = {
  color: "#6A5CFF",
  textDecoration: "none",
  fontSize: "13px",
  fontWeight: 700,
  textAlign: "center",
};

const messageCard = {
  maxWidth: "820px",
  margin: "0 auto",
  background: "#FFFFFF",
  borderRadius: "24px",
  border: "1px solid #E8EBF3",
  padding: "28px",
  boxShadow: "0 10px 30px rgba(15, 23, 42, 0.05)",
  display: "grid",
  gap: "14px",
};

const messageActions = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginTop: "8px",
};

const primaryAction = {
  minHeight: "44px",
  padding: "0 18px",
  borderRadius: "14px",
  border: "none",
  background: "linear-gradient(135deg, #6A5CFF, #4F46E5)",
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: 700,
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  boxShadow: "0 10px 20px rgba(90, 76, 255, 0.18)",
};

const secondaryAction = {
  minHeight: "44px",
  padding: "0 18px",
  borderRadius: "14px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  color: "#121826",
  fontSize: "14px",
  fontWeight: 700,
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

const secondaryButton = {
  minHeight: "44px",
  padding: "0 18px",
  borderRadius: "14px",
  border: "1px solid #E7EAF2",
  background: "#FFFFFF",
  color: "#121826",
  fontSize: "14px",
  fontWeight: 700,
  cursor: "pointer",
};

export default CheckoutPage;
