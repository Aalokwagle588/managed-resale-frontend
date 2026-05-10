import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { resolveStorageUrl } from "../../shared/config/api";
import { getListingDisplayName } from "../../shared/utils/listingDisplay";
import { useBuyerAccount } from "../context/BuyerAccountContext";

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function formatLabel(value, fallback = "Not available") {
  if (!value) {
    return fallback;
  }

  return value
    .toString()
    .replaceAll("-", " ")
    .replaceAll("_", " ")
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function formatDateTime(value) {
  const parsed = value ? new Date(value) : null;

  if (!parsed || Number.isNaN(parsed.getTime())) {
    return "Recently updated";
  }

  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getImageUrl(imagePath) {
  if (!imagePath) {
    return "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
  }

  if (imagePath.startsWith("http")) {
    return imagePath;
  }

  return resolveStorageUrl(imagePath);
}

function getOrderAmount(order) {
  const orderItems =
    Array.isArray(order?.items) && order.items.length ? order.items : order?.item ? [order.item] : [];

  return orderItems.reduce(
    (total, item) => total + Number(item?.listing_price || item?.buy_price || 0),
    0,
  );
}

function getMemberSinceLabel(user) {
  const candidateDate = user?.created_at || user?.createdAt;
  const parsedDate = candidateDate ? new Date(candidateDate) : null;

  if (!parsedDate || Number.isNaN(parsedDate.getTime())) {
    return "Recently joined";
  }

  return parsedDate.toLocaleDateString(undefined, {
    month: "short",
    year: "numeric",
  });
}

function getVerificationStatus(user) {
  if (user?.email_verified || user?.phone_verified || user?.google_sub) {
    return "Verified account";
  }

  return "Standard access";
}

function getPhoneNumber(user) {
  return user?.phoneNumber || user?.phone_number || "Add a phone number";
}

function getStatusTone(status) {
  const normalizedStatus = status?.toLowerCase().replaceAll(" ", "_") || "confirmed";

  if (normalizedStatus === "delivered") {
    return {
      background: "rgba(20, 184, 166, 0.12)",
      borderColor: "rgba(20, 184, 166, 0.18)",
      color: "#0F766E",
    };
  }

  if (normalizedStatus === "processing") {
    return {
      background: "rgba(59, 130, 246, 0.12)",
      borderColor: "rgba(59, 130, 246, 0.18)",
      color: "#2563EB",
    };
  }

  if (normalizedStatus === "awaiting_payment") {
    return {
      background: "rgba(249, 115, 22, 0.12)",
      borderColor: "rgba(249, 115, 22, 0.18)",
      color: "#C2410C",
    };
  }

  return {
    background: "rgba(99, 91, 255, 0.12)",
    borderColor: "rgba(99, 91, 255, 0.18)",
    color: "#4F46E5",
  };
}

function BuyerDashboardPage() {
  const { activeMode, switchMode, user, walletBalance } = useAuth();
  const { addresses, cartItems, paymentMethods, orders, savedItems } = useBuyerAccount();

  useEffect(() => {
    if (activeMode !== "buyer") {
      switchMode("buyer");
    }
  }, [activeMode, switchMode]);

  const displayName = useMemo(() => {
    if (user?.fullName) {
      return user.fullName.split(" ")[0];
    }

    return "Aalok";
  }, [user]);

  const defaultPayment = useMemo(
    () => paymentMethods.find((item) => item.isDefault) || paymentMethods[0] || null,
    [paymentMethods],
  );

  const activeOrderCount = useMemo(
    () =>
      orders.filter((order) => {
        const normalizedStatus = order?.status?.toLowerCase();
        return normalizedStatus !== "delivered" && normalizedStatus !== "cancelled";
      }).length,
    [orders],
  );

  const heroMetrics = useMemo(
    () => [
      {
        label: "Saved shortlist",
        value: `${savedItems.length} items`,
      },
      {
        label: "Cart ready",
        value: `${cartItems.length} products`,
      },
      {
        label: "Preferred payment",
        value: defaultPayment?.label || "Not configured",
      },
    ],
    [cartItems.length, defaultPayment, savedItems.length],
  );

  const summaryCards = useMemo(
    () => [
      {
        icon: "orders",
        tone: "indigo",
        label: "Orders",
        value: activeOrderCount,
        helper:
          activeOrderCount > 0
            ? `${orders.length} total orders currently tracked`
            : "No active orders in progress right now",
      },
      {
        icon: "saved",
        tone: "teal",
        label: "Saved Items",
        value: savedItems.length,
        helper:
          savedItems.length > 0
            ? "Your shortlist is ready whenever you want to revisit it"
            : "Bookmark products to build a trusted shortlist",
      },
      {
        icon: "wallet",
        tone: "blue",
        label: "Wallet Balance",
        value: formatCurrency(walletBalance?.available || 0),
        helper:
          walletBalance?.pending > 0
            ? `${formatCurrency(walletBalance.pending)} pending release`
            : "Available balance is ready for marketplace activity",
      },
      {
        icon: "mode",
        tone: "coral",
        label: "Account Mode",
        value: activeMode === "seller" ? "Seller" : "Buyer",
        helper:
          activeMode === "seller"
            ? "Seller mode is active for intake and valuation"
            : "Buyer mode is active for shopping and order tracking",
      },
    ],
    [activeMode, activeOrderCount, orders.length, savedItems.length, walletBalance],
  );

  const recentOrders = orders.slice(0, 5);
  const savedPreviewItems = savedItems.slice(0, 3);
  const memberSince = getMemberSinceLabel(user);
  const verificationStatus = getVerificationStatus(user);

  return (
    <div style={page}>
      <div style={shell}>
        <section style={heroCard}>
          <div style={heroContent}>
            <div style={heroEyebrowRow}>
              <p style={heroEyebrow}>Account Overview</p>
              <span style={heroStatusBadge}>{verificationStatus}</span>
            </div>

            <h1 style={heroTitle}>Welcome back, {displayName}</h1>
            <p style={heroText}>
              Manage your purchases, saved items, wallet balance, and resale activity in one place.
            </p>

            <div style={heroMetricGrid}>
              {heroMetrics.map((item) => (
                <div key={item.label} style={heroMetricCard}>
                  <span style={heroMetricLabel}>{item.label}</span>
                  <strong style={heroMetricValue}>{item.value}</strong>
                </div>
              ))}
            </div>
          </div>

          <div style={heroActionCard}>
            <div style={heroActionHeader}>
              <p style={heroActionEyebrow}>Quick Actions</p>
              <p style={heroActionText}>Stay on top of orders, saved items, and resale activity.</p>
            </div>

            <div style={heroActionStack}>
              <Link to="/" style={heroGhostButton}>
                Continue Shopping
              </Link>
              <button
                type="button"
                style={heroDarkButton}
                onClick={() => {
                  document.getElementById("recent-orders")?.scrollIntoView({
                    behavior: "smooth",
                    block: "start",
                  });
                }}
              >
                View Orders
              </button>
              <Link
                to="/seller"
                style={heroAccentButton}
                onClick={() => switchMode("seller")}
              >
                Sell a Product
              </Link>
            </div>
          </div>
        </section>

        <section style={summaryGrid}>
          {summaryCards.map((card) => (
            <SummaryCard key={card.label} {...card} />
          ))}
        </section>

        <section style={dashboardGrid}>
          <div style={mainColumn}>
            <article id="recent-orders" style={contentCard}>
              <div style={sectionHeader}>
                <div>
                  <p style={sectionEyebrow}>Recent Orders</p>
                  <h2 style={sectionTitle}>Orders & activity</h2>
                  <p style={sectionText}>
                    Follow recent purchases, payment methods, timestamps, and delivery progress in one place.
                  </p>
                </div>
                <span style={sectionCountPill}>{orders.length} tracked</span>
              </div>

              {recentOrders.length === 0 ? (
                <EmptyState
                  icon="orders"
                  title="No recent purchases yet."
                  body="When you place your first marketplace order, it will appear here with payment details and progress updates."
                  actionLabel="Browse Products"
                  actionTo="/"
                />
              ) : (
                <div style={orderList}>
                  {recentOrders.map((order) => {
                    const item = order.item || order.items?.[0] || null;
                    const imagePath = item?.image?.image_path || item?.images?.[0]?.image_path || null;

                    return (
                      <article key={order.id} style={orderRow}>
                        <div style={orderLead}>
                          <img
                            src={getImageUrl(imagePath)}
                            alt={getListingDisplayName(item)}
                            style={orderImage}
                            onError={(event) => {
                              event.target.src =
                                "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
                            }}
                          />

                          <div style={orderCopy}>
                            <h3 style={orderTitle}>{getListingDisplayName(item)}</h3>
                            <p style={orderMeta}>
                              {order.paymentMethod?.label || "Payment method pending"} • {formatDateTime(order.createdAt)}
                            </p>

                            <div style={orderTagRow}>
                              <span style={softTag}>{formatLabel(item?.condition, "Verified")}</span>
                              <span style={softTagMuted}>{formatLabel(item?.category, "Marketplace")}</span>
                            </div>
                          </div>
                        </div>

                        <div style={orderAside}>
                          <p style={orderAmount}>{formatCurrency(getOrderAmount(order))}</p>
                          <span style={{ ...statusBadge, ...getStatusTone(order.status) }}>
                            {formatLabel(order.status, "Confirmed")}
                          </span>
                          <Link to="/" style={inlineActionLink}>
                            View listing
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </article>

            <article style={contentCard}>
              <div style={sectionHeader}>
                <div>
                  <p style={sectionEyebrow}>Saved Items</p>
                  <h2 style={sectionTitle}>Saved items preview</h2>
                  <p style={sectionText}>
                    Keep an eye on verified listings you want to compare, revisit, or move into checkout later.
                  </p>
                </div>
                <span style={sectionCountPill}>{savedItems.length} saved</span>
              </div>

              {savedPreviewItems.length === 0 ? (
                <EmptyState
                  icon="saved"
                  title="Your shortlist is empty."
                  body="Save products from the marketplace to compare pricing, condition, and listing quality from this dashboard."
                  actionLabel="Browse Verified Products"
                  actionTo="/"
                />
              ) : (
                <div style={savedGrid}>
                  {savedPreviewItems.map((item) => {
                    const imagePath = item.image?.image_path || item.images?.[0]?.image_path || null;

                    return (
                      <article key={item.id} style={savedCard}>
                        <img
                          src={getImageUrl(imagePath)}
                          alt={getListingDisplayName(item)}
                          style={savedImage}
                          onError={(event) => {
                            event.target.src =
                              "https://placehold.co/640x480/f8fafc/0f172a?text=ManagedResale";
                          }}
                        />

                        <div style={savedBody}>
                          <div style={savedTop}>
                            <div style={savedTagRow}>
                              <span style={softTag}>{formatLabel(item.condition, "Verified")}</span>
                              <span style={softTagMuted}>{formatLabel(item.category, "Marketplace")}</span>
                            </div>
                            <h3 style={savedTitle}>{getListingDisplayName(item)}</h3>
                            <p style={savedMeta}>{item.brand || "ManagedResale inventory"}</p>
                          </div>

                          <div style={savedFooter}>
                            <strong style={savedPrice}>
                              {formatCurrency(item.listing_price || item.buy_price || 0)}
                            </strong>
                            <Link to="/" style={savedAction}>
                              Open listing
                            </Link>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </article>
          </div>

          <aside style={sideColumn}>
            <article style={sideCard}>
              <div style={sectionHeaderCompact}>
                <div>
                  <p style={sectionEyebrow}>Account Summary</p>
                  <h2 style={sectionTitleCompact}>Profile & identity</h2>
                </div>
              </div>

              <div style={profileHero}>
                <div style={profileAvatar}>
                  {(user?.fullName || user?.email || "U").slice(0, 1).toUpperCase()}
                </div>

                <div style={profileMeta}>
                  <h3 style={profileName}>{user?.fullName || "ManagedResale buyer"}</h3>
                  <p style={profileEmail}>{user?.email || "No email available"}</p>
                  <span style={profileModePill}>{activeMode === "seller" ? "Seller mode" : "Buyer mode"}</span>
                </div>
              </div>

              <div style={detailGrid}>
                <DetailRow label="Phone number" value={getPhoneNumber(user)} />
                <DetailRow label="Member since" value={memberSince} />
                <DetailRow label="Default payment" value={defaultPayment?.label || "Not configured"} />
                <DetailRow label="Verification" value={verificationStatus} />
                <DetailRow label="Saved addresses" value={`${addresses.length} on file`} />
              </div>

              <div style={sideActionRow}>
                <Link to="/account/profile" style={secondaryActionButton}>
                  Edit Profile
                </Link>
                <Link to="/account/settings" style={primaryActionButton}>
                  Settings
                </Link>
              </div>
            </article>

            <article style={sideCard}>
              <div style={sectionHeaderCompact}>
                <div>
                  <p style={sectionEyebrow}>Wallet & Payments</p>
                  <h2 style={sectionTitleCompact}>Balance overview</h2>
                </div>
              </div>

              <div style={walletHero}>
                <span style={walletLabel}>Available balance</span>
                <strong style={walletBalanceValue}>{formatCurrency(walletBalance?.available || 0)}</strong>
                <p style={walletSupport}>
                  Use your wallet visibility here to monitor payouts, releases, and preferred payment setup.
                </p>
              </div>

              <div style={walletGrid}>
                <WalletMetric label="Pending balance" value={formatCurrency(walletBalance?.pending || 0)} />
                <WalletMetric label="Held funds" value={formatCurrency(walletBalance?.held || 0)} />
                <WalletMetric label="Preferred method" value={defaultPayment?.label || "Not configured"} />
                <WalletMetric label="Cart ready" value={`${cartItems.length} items`} />
              </div>

              <div style={walletActionGrid}>
                <button type="button" style={disabledActionButton} disabled>
                  Add Funds
                </button>
                <button type="button" style={disabledActionButton} disabled>
                  Withdraw
                </button>
                <Link to="/account/settings" style={walletPrimaryAction}>
                  Manage Payments
                </Link>
              </div>

              <p style={walletNote}>
                Wallet top-ups and withdrawals will appear here once payout setup is enabled for your account.
              </p>
            </article>
          </aside>
        </section>

        <section style={sellerCta}>
          <div style={sellerCopy}>
            <p style={sellerEyebrow}>Seller Journey</p>
            <h2 style={sellerTitle}>Start selling with ManagedResale</h2>
            <p style={sellerText}>
              Submit a product for valuation and turn unused items into verified resale listings managed by our team.
            </p>

            <div style={sellerActionRow}>
              <Link
                to="/seller"
                style={sellerPrimaryButton}
                onClick={() => switchMode("seller")}
              >
                Sell a Product
              </Link>
              <Link to="/about" style={sellerSecondaryButton}>
                Learn How It Works
              </Link>
            </div>
          </div>

          <div style={sellerVisual}>
            <div style={sellerVisualPanel}>
              <div style={sellerMetricStrip}>
                <VisualMetric label="Review target" value="24h" />
                <VisualMetric label="Listing flow" value="Managed" />
                <VisualMetric label="Seller support" value="Guided" />
              </div>

              <div style={sellerStepList}>
                <SellerStep
                  title="Submit your product"
                  body="Share product details and photos for a faster valuation review."
                />
                <SellerStep
                  title="Receive a structured offer"
                  body="Our resale team evaluates condition, demand, and listing readiness."
                />
                <SellerStep
                  title="Go live as verified inventory"
                  body="Accepted products move into managed resale inventory for buyers."
                />
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function SummaryCard({ icon, tone, label, value, helper }) {
  return (
    <article style={summaryCard}>
      <div style={{ ...summaryAccent, ...toneAccentMap[tone] }} />
      <div style={summaryCardTop}>
        <div>
          <p style={summaryLabel}>{label}</p>
          <p style={summaryValue}>{value}</p>
        </div>
        <IconBadge icon={icon} tone={tone} />
      </div>
      <p style={summaryHelper}>{helper}</p>
    </article>
  );
}

function EmptyState({ actionLabel, actionTo, body, icon, title }) {
  return (
    <div style={emptyState}>
      <IconBadge icon={icon} tone="indigo" />
      <div style={emptyStateCopy}>
        <p style={emptyStateTitle}>{title}</p>
        <p style={emptyStateText}>{body}</p>
      </div>
      <Link to={actionTo} style={emptyStateAction}>
        {actionLabel}
      </Link>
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

function WalletMetric({ label, value }) {
  return (
    <div style={walletMetric}>
      <span style={walletMetricLabel}>{label}</span>
      <strong style={walletMetricValue}>{value}</strong>
    </div>
  );
}

function VisualMetric({ label, value }) {
  return (
    <div style={visualMetricCard}>
      <span style={visualMetricLabel}>{label}</span>
      <strong style={visualMetricValue}>{value}</strong>
    </div>
  );
}

function SellerStep({ body, title }) {
  return (
    <div style={sellerStep}>
      <span style={sellerStepDot} />
      <div>
        <p style={sellerStepTitle}>{title}</p>
        <p style={sellerStepText}>{body}</p>
      </div>
    </div>
  );
}

function IconBadge({ icon, tone }) {
  const toneStyle = toneIconMap[tone] || toneIconMap.indigo;

  return (
    <span
      style={{
        ...iconBadge,
        background: toneStyle.background,
        color: toneStyle.color,
        boxShadow: toneStyle.shadow,
      }}
    >
      <DashboardGlyph icon={icon} />
    </span>
  );
}

function DashboardGlyph({ icon }) {
  switch (icon) {
    case "saved":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 20s-6.5-4.1-8.4-7.2A4.8 4.8 0 0 1 12 6a4.8 4.8 0 0 1 8.4 6.8C18.5 15.9 12 20 12 20Z" />
        </svg>
      );
    case "wallet":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 16.5V7.5Z" />
          <path d="M16 13h4" />
          <circle cx="16" cy="13" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "mode":
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7 7h10v10H7z" />
          <path d="M4 12h3M17 12h3M12 4v3M12 17v3" />
        </svg>
      );
    case "orders":
    default:
      return (
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M7 4h10l3 4v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8l2-4Z" />
          <path d="M5 8h14" />
          <path d="M9 12h6M9 16h6" />
        </svg>
      );
  }
}

const toneAccentMap = {
  indigo: {
    background: "linear-gradient(90deg, #635BFF 0%, #8B82FF 100%)",
  },
  teal: {
    background: "linear-gradient(90deg, #14B8A6 0%, #38D7C1 100%)",
  },
  blue: {
    background: "linear-gradient(90deg, #3B82F6 0%, #60A5FA 100%)",
  },
  coral: {
    background: "linear-gradient(90deg, #F97363 0%, #FB7185 100%)",
  },
};

const toneIconMap = {
  indigo: {
    background: "rgba(99, 91, 255, 0.12)",
    color: "#4F46E5",
    shadow: "0 12px 24px rgba(99, 91, 255, 0.12)",
  },
  teal: {
    background: "rgba(20, 184, 166, 0.14)",
    color: "#0F766E",
    shadow: "0 12px 24px rgba(20, 184, 166, 0.12)",
  },
  blue: {
    background: "rgba(59, 130, 246, 0.14)",
    color: "#2563EB",
    shadow: "0 12px 24px rgba(59, 130, 246, 0.12)",
  },
  coral: {
    background: "rgba(249, 115, 99, 0.14)",
    color: "#E11D48",
    shadow: "0 12px 24px rgba(249, 115, 99, 0.12)",
  },
};

const page = {
  minHeight: "calc(100vh - 78px)",
  background: "#F6F3EE",
  padding: "32px 0 64px",
};

const shell = {
  width: "min(1440px, calc(100% - 40px))",
  margin: "0 auto",
  display: "grid",
  gap: "24px",
};

const heroCard = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "stretch",
  gap: "24px",
  flexWrap: "wrap",
  padding: "32px",
  borderRadius: "32px",
  background: "linear-gradient(135deg, #081225 0%, #132345 52%, #1E2F5A 100%)",
  boxShadow: "0 28px 60px rgba(8, 18, 37, 0.18)",
  border: "1px solid rgba(255, 255, 255, 0.04)",
};

const heroContent = {
  flex: "1 1 700px",
  minWidth: 0,
  display: "grid",
  gap: "22px",
  alignContent: "start",
};

const heroEyebrowRow = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  flexWrap: "wrap",
};

const heroEyebrow = {
  margin: 0,
  color: "#A5B4FC",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
};

const heroStatusBadge = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "30px",
  padding: "0 12px",
  borderRadius: "999px",
  background: "rgba(20, 184, 166, 0.16)",
  color: "#D1FAF5",
  border: "1px solid rgba(20, 184, 166, 0.18)",
  fontSize: "12px",
  fontWeight: 800,
};

const heroTitle = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "clamp(2.3rem, 4vw, 3.6rem)",
  lineHeight: 1.02,
  letterSpacing: "-0.05em",
  maxWidth: "760px",
};

const heroText = {
  margin: 0,
  color: "#CBD5E1",
  fontSize: "16px",
  lineHeight: 1.75,
  maxWidth: "760px",
};

const heroMetricGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
  gap: "12px",
};

const heroMetricCard = {
  padding: "16px 18px",
  borderRadius: "20px",
  background: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  backdropFilter: "blur(10px)",
  display: "grid",
  gap: "6px",
};

const heroMetricLabel = {
  color: "#91A7CC",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const heroMetricValue = {
  color: "#FFFFFF",
  fontSize: "15px",
  fontWeight: 800,
  lineHeight: 1.45,
};

const heroActionCard = {
  flex: "0 1 330px",
  minWidth: "300px",
  padding: "22px",
  borderRadius: "24px",
  background: "linear-gradient(180deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.06) 100%)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  display: "grid",
  gap: "18px",
  alignContent: "start",
};

const heroActionHeader = {
  display: "grid",
  gap: "8px",
};

const heroActionEyebrow = {
  margin: 0,
  color: "#D9E4FF",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const heroActionText = {
  margin: 0,
  color: "#B4C3DA",
  lineHeight: 1.65,
  fontSize: "14px",
};

const heroActionStack = {
  display: "grid",
  gap: "12px",
};

const heroButtonBase = {
  minHeight: "48px",
  borderRadius: "999px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  textDecoration: "none",
  fontWeight: 800,
  fontSize: "14px",
  cursor: "pointer",
};

const heroGhostButton = {
  ...heroButtonBase,
  border: "1px solid rgba(255, 255, 255, 0.14)",
  background: "rgba(255, 255, 255, 0.08)",
  color: "#FFFFFF",
};

const heroDarkButton = {
  ...heroButtonBase,
  border: "1px solid rgba(255, 255, 255, 0.08)",
  background: "#FFFFFF",
  color: "#0F172A",
};

const heroAccentButton = {
  ...heroButtonBase,
  border: "none",
  background: "linear-gradient(135deg, #F97363 0%, #FB7185 100%)",
  color: "#FFFFFF",
  boxShadow: "0 18px 30px rgba(249, 115, 99, 0.22)",
};

const summaryGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "16px",
};

const summaryCard = {
  position: "relative",
  overflow: "hidden",
  borderRadius: "24px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "22px",
  display: "grid",
  gap: "14px",
};

const summaryAccent = {
  position: "absolute",
  left: "0",
  right: "0",
  top: "0",
  height: "4px",
};

const summaryCardTop = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
};

const summaryLabel = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const summaryValue = {
  margin: "12px 0 0",
  color: "#0F172A",
  fontSize: "clamp(1.8rem, 2.6vw, 2.4rem)",
  fontWeight: 900,
  lineHeight: 1.04,
  letterSpacing: "-0.04em",
};

const summaryHelper = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.65,
};

const iconBadge = {
  width: "48px",
  height: "48px",
  borderRadius: "16px",
  display: "grid",
  placeItems: "center",
  flexShrink: 0,
};

const dashboardGrid = {
  display: "flex",
  gap: "24px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const mainColumn = {
  flex: "1 1 760px",
  minWidth: 0,
  display: "grid",
  gap: "24px",
};

const sideColumn = {
  flex: "0 1 360px",
  minWidth: "320px",
  display: "grid",
  gap: "24px",
};

const contentCard = {
  borderRadius: "28px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "22px",
};

const sideCard = {
  borderRadius: "28px",
  background: "#FFFFFF",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "22px",
};

const sectionHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const sectionHeaderCompact = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
};

const sectionEyebrow = {
  margin: 0,
  color: "#635BFF",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const sectionTitle = {
  margin: "10px 0 8px",
  color: "#0F172A",
  fontSize: "32px",
  lineHeight: 1.08,
  letterSpacing: "-0.04em",
};

const sectionTitleCompact = {
  margin: "10px 0 0",
  color: "#0F172A",
  fontSize: "28px",
  lineHeight: 1.08,
  letterSpacing: "-0.04em",
};

const sectionText = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  lineHeight: 1.75,
  maxWidth: "640px",
};

const sectionCountPill = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "36px",
  padding: "0 14px",
  borderRadius: "999px",
  background: "#F1F5F9",
  color: "#334155",
  border: "1px solid #E2E8F0",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const orderList = {
  display: "grid",
  gap: "14px",
};

const orderRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "18px",
  alignItems: "center",
  flexWrap: "wrap",
  padding: "18px",
  borderRadius: "22px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
};

const orderLead = {
  flex: "1 1 460px",
  minWidth: 0,
  display: "flex",
  gap: "16px",
  alignItems: "center",
};

const orderImage = {
  width: "84px",
  height: "84px",
  borderRadius: "18px",
  objectFit: "cover",
  background: "#F8FAFC",
  flexShrink: 0,
};

const orderCopy = {
  minWidth: 0,
  display: "grid",
  gap: "8px",
};

const orderTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "18px",
  fontWeight: 800,
  lineHeight: 1.35,
  overflowWrap: "anywhere",
};

const orderMeta = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  lineHeight: 1.65,
};

const orderTagRow = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const softTag = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "30px",
  padding: "0 10px",
  borderRadius: "999px",
  background: "rgba(20, 184, 166, 0.12)",
  color: "#0F766E",
  fontSize: "12px",
  fontWeight: 800,
};

const softTagMuted = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "30px",
  padding: "0 10px",
  borderRadius: "999px",
  background: "#EEF2FF",
  color: "#4F46E5",
  fontSize: "12px",
  fontWeight: 800,
};

const orderAside = {
  flex: "0 1 180px",
  display: "grid",
  gap: "10px",
  justifyItems: "end",
  minWidth: "160px",
};

const orderAmount = {
  margin: 0,
  color: "#0F172A",
  fontSize: "22px",
  fontWeight: 900,
  letterSpacing: "-0.03em",
};

const statusBadge = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: "32px",
  padding: "0 12px",
  borderRadius: "999px",
  border: "1px solid",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
};

const inlineActionLink = {
  color: "#635BFF",
  textDecoration: "none",
  fontWeight: 800,
  fontSize: "14px",
};

const savedGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
  gap: "16px",
};

const savedCard = {
  borderRadius: "24px",
  overflow: "hidden",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
  display: "grid",
  minWidth: 0,
};

const savedImage = {
  width: "100%",
  height: "190px",
  objectFit: "cover",
  display: "block",
  background: "#F8FAFC",
};

const savedBody = {
  padding: "18px",
  display: "grid",
  gap: "16px",
};

const savedTop = {
  display: "grid",
  gap: "10px",
  minWidth: 0,
};

const savedTagRow = {
  display: "flex",
  gap: "8px",
  flexWrap: "wrap",
};

const savedTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "18px",
  lineHeight: 1.4,
  fontWeight: 800,
  display: "-webkit-box",
  WebkitBoxOrient: "vertical",
  WebkitLineClamp: 2,
  overflow: "hidden",
};

const savedMeta = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  lineHeight: 1.65,
};

const savedFooter = {
  display: "flex",
  justifyContent: "space-between",
  gap: "12px",
  alignItems: "center",
  flexWrap: "wrap",
};

const savedPrice = {
  color: "#0F172A",
  fontSize: "20px",
  fontWeight: 900,
  letterSpacing: "-0.03em",
};

const savedAction = {
  minHeight: "40px",
  padding: "0 14px",
  borderRadius: "999px",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#EEF2FF",
  color: "#4F46E5",
  fontWeight: 800,
  fontSize: "13px",
};

const emptyState = {
  minHeight: "240px",
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px dashed #D8E1EE",
  padding: "24px",
  display: "grid",
  alignContent: "center",
  justifyItems: "start",
  gap: "16px",
};

const emptyStateCopy = {
  display: "grid",
  gap: "8px",
};

const emptyStateTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "22px",
  fontWeight: 800,
};

const emptyStateText = {
  margin: 0,
  color: "#64748B",
  fontSize: "15px",
  lineHeight: 1.75,
  maxWidth: "540px",
};

const emptyStateAction = {
  minHeight: "44px",
  padding: "0 16px",
  borderRadius: "999px",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  background: "#0F172A",
  color: "#FFFFFF",
  fontWeight: 800,
};

const profileHero = {
  display: "flex",
  gap: "16px",
  alignItems: "center",
  padding: "18px",
  borderRadius: "22px",
  background: "linear-gradient(135deg, #F8FAFF 0%, #EEF4FF 100%)",
  border: "1px solid #E6ECFA",
};

const profileAvatar = {
  width: "74px",
  height: "74px",
  borderRadius: "24px",
  display: "grid",
  placeItems: "center",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontSize: "28px",
  fontWeight: 900,
  boxShadow: "0 18px 34px rgba(99, 91, 255, 0.18)",
  flexShrink: 0,
};

const profileMeta = {
  minWidth: 0,
  display: "grid",
  gap: "6px",
};

const profileName = {
  margin: 0,
  color: "#0F172A",
  fontSize: "22px",
  fontWeight: 900,
  letterSpacing: "-0.03em",
};

const profileEmail = {
  margin: 0,
  color: "#64748B",
  fontSize: "14px",
  overflowWrap: "anywhere",
};

const profileModePill = {
  display: "inline-flex",
  alignItems: "center",
  width: "fit-content",
  minHeight: "30px",
  padding: "0 10px",
  borderRadius: "999px",
  background: "#FFFFFF",
  color: "#4F46E5",
  border: "1px solid #DDE4FF",
  fontSize: "12px",
  fontWeight: 800,
};

const detailGrid = {
  display: "grid",
  gap: "12px",
};

const detailRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  paddingBottom: "12px",
  borderBottom: "1px solid #EDF2F7",
};

const detailLabel = {
  color: "#64748B",
  fontSize: "14px",
  fontWeight: 700,
};

const detailValue = {
  color: "#0F172A",
  fontSize: "14px",
  fontWeight: 800,
  textAlign: "right",
  overflowWrap: "anywhere",
};

const sideActionRow = {
  display: "grid",
  gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
  gap: "12px",
};

const actionButtonBase = {
  minHeight: "44px",
  borderRadius: "999px",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "0 16px",
  fontWeight: 800,
  fontSize: "14px",
};

const secondaryActionButton = {
  ...actionButtonBase,
  background: "#F8FAFC",
  color: "#0F172A",
  border: "1px solid #E2E8F0",
};

const primaryActionButton = {
  ...actionButtonBase,
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  boxShadow: "0 16px 28px rgba(99, 91, 255, 0.18)",
};

const walletHero = {
  display: "grid",
  gap: "8px",
  padding: "20px",
  borderRadius: "22px",
  background: "linear-gradient(135deg, #0F172A 0%, #172554 100%)",
  color: "#FFFFFF",
  boxShadow: "0 18px 38px rgba(15, 23, 42, 0.16)",
};

const walletLabel = {
  color: "#A5B4FC",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const walletBalanceValue = {
  color: "#FFFFFF",
  fontSize: "36px",
  fontWeight: 900,
  letterSpacing: "-0.04em",
  lineHeight: 1.02,
};

const walletSupport = {
  margin: 0,
  color: "#CBD5E1",
  fontSize: "14px",
  lineHeight: 1.75,
};

const walletGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: "12px",
};

const walletMetric = {
  borderRadius: "18px",
  background: "#FBFCFE",
  border: "1px solid #EDF2F7",
  padding: "14px",
  display: "grid",
  gap: "6px",
};

const walletMetricLabel = {
  color: "#64748B",
  fontSize: "12px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const walletMetricValue = {
  color: "#0F172A",
  fontSize: "15px",
  fontWeight: 800,
  lineHeight: 1.5,
};

const walletActionGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
  gap: "12px",
};

const disabledActionButton = {
  minHeight: "44px",
  borderRadius: "999px",
  border: "1px solid #E2E8F0",
  background: "#F8FAFC",
  color: "#94A3B8",
  fontWeight: 800,
  cursor: "not-allowed",
};

const walletPrimaryAction = {
  ...actionButtonBase,
  background: "#0F172A",
  color: "#FFFFFF",
};

const walletNote = {
  margin: 0,
  color: "#64748B",
  fontSize: "13px",
  lineHeight: 1.7,
};

const sellerCta = {
  display: "flex",
  justifyContent: "space-between",
  gap: "24px",
  alignItems: "stretch",
  flexWrap: "wrap",
  padding: "30px",
  borderRadius: "32px",
  background: "linear-gradient(135deg, #FFFFFF 0%, #FBFAFF 100%)",
  border: "1px solid #E8EAF2",
  boxShadow: "0 20px 42px rgba(15, 23, 42, 0.06)",
};

const sellerCopy = {
  flex: "1 1 520px",
  minWidth: 0,
  display: "grid",
  gap: "14px",
  alignContent: "center",
};

const sellerEyebrow = {
  margin: 0,
  color: "#E11D48",
  fontSize: "12px",
  fontWeight: 900,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const sellerTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "clamp(2rem, 3vw, 2.8rem)",
  lineHeight: 1.06,
  letterSpacing: "-0.04em",
  maxWidth: "560px",
};

const sellerText = {
  margin: 0,
  color: "#64748B",
  fontSize: "15px",
  lineHeight: 1.75,
  maxWidth: "620px",
};

const sellerActionRow = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginTop: "4px",
};

const sellerPrimaryButton = {
  ...actionButtonBase,
  background: "linear-gradient(135deg, #F97363 0%, #FB7185 100%)",
  color: "#FFFFFF",
  boxShadow: "0 18px 30px rgba(249, 115, 99, 0.2)",
};

const sellerSecondaryButton = {
  ...actionButtonBase,
  background: "#F8FAFC",
  color: "#0F172A",
  border: "1px solid #E2E8F0",
};

const sellerVisual = {
  flex: "0 1 420px",
  minWidth: "320px",
};

const sellerVisualPanel = {
  height: "100%",
  borderRadius: "28px",
  padding: "20px",
  background: "linear-gradient(160deg, #081225 0%, #172554 100%)",
  color: "#FFFFFF",
  display: "grid",
  gap: "18px",
  boxShadow: "0 22px 42px rgba(8, 18, 37, 0.16)",
};

const sellerMetricStrip = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(108px, 1fr))",
  gap: "10px",
};

const visualMetricCard = {
  padding: "14px 12px",
  borderRadius: "18px",
  background: "rgba(255, 255, 255, 0.08)",
  border: "1px solid rgba(255, 255, 255, 0.08)",
  display: "grid",
  gap: "6px",
};

const visualMetricLabel = {
  color: "#AFC5E8",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const visualMetricValue = {
  color: "#FFFFFF",
  fontSize: "15px",
  fontWeight: 800,
};

const sellerStepList = {
  display: "grid",
  gap: "14px",
};

const sellerStep = {
  display: "grid",
  gridTemplateColumns: "12px minmax(0, 1fr)",
  gap: "12px",
  alignItems: "start",
};

const sellerStepDot = {
  width: "12px",
  height: "12px",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #14B8A6 0%, #38D7C1 100%)",
  marginTop: "6px",
  boxShadow: "0 0 0 6px rgba(20, 184, 166, 0.12)",
};

const sellerStepTitle = {
  margin: 0,
  color: "#FFFFFF",
  fontSize: "16px",
  fontWeight: 800,
};

const sellerStepText = {
  margin: "6px 0 0",
  color: "#CBD5E1",
  fontSize: "14px",
  lineHeight: 1.7,
};

export default BuyerDashboardPage;
