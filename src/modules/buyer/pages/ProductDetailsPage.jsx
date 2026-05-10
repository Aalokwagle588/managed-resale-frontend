import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { resolveStorageUrl } from "../../shared/config/api";
import { getListingDisplayName } from "../../shared/utils/listingDisplay";
import { useBuyerAccount } from "../context/BuyerAccountContext";
import { getListings, getProductDetail } from "../services/buyerApi";

function getViewportMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 760) return "mobile";
  if (window.innerWidth < 1120) return "tablet";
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
  if (!imagePath) return "https://placehold.co/1200x900/f8fafc/0f172a?text=ManagedResale";
  if (imagePath.startsWith("http")) return imagePath;
  return resolveStorageUrl(imagePath);
}

function ProductDetailsPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { listingId } = useParams();
  const { user } = useAuth();
  const { addToCart, isInCart, isSaved, setCheckoutItem, toggleSavedItem } = useBuyerAccount();
  const [viewportMode, setViewportMode] = useState(getViewportMode);
  const [listing, setListing] = useState(() => {
    const stateProduct = location.state?.product;
    return stateProduct && String(stateProduct.id) === String(listingId) ? stateProduct : null;
  });
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [toast, setToast] = useState(null);
  const toastTimeoutRef = useRef(null);

  const isMobile = viewportMode === "mobile";
  const isTablet = viewportMode === "tablet";

  useEffect(() => {
    const handleResize = () => setViewportMode(getViewportMode());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimeoutRef.current) {
        window.clearTimeout(toastTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      setLoading(true);
      setError(null);

      try {
        let activeListing = location.state?.product;

        if (!activeListing || String(activeListing.id) !== String(listingId)) {
          const res = await getListings();
          const items = Array.isArray(res) ? res : res.data;
          activeListing = items.find((item) => String(item.id) === String(listingId));
        }

        if (!activeListing) {
          throw new Error("Product not found");
        }

        const detailRes = await getProductDetail(activeListing.intake_id);
        const detailData = detailRes?.data ?? detailRes;

        if (cancelled) {
          return;
        }

        setListing(activeListing);
        setDetail(detailData);
        setSelectedImageIndex(0);
      } catch (err) {
        if (cancelled) {
          return;
        }

        console.error("Failed to load product details:", err);
        setError("Unable to load this product right now. Please return to the marketplace and try again.");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void loadProduct();

    return () => {
      cancelled = true;
    };
  }, [listingId, location.state]);

  const galleryImages = detail?.images?.length
    ? detail.images.map((image) => ({
        id: image.id,
        src: getImageUrl(image.image_path),
      }))
    : listing?.image?.image_path
      ? [
          {
            id: listing.image.id || "cover",
            src: getImageUrl(listing.image.image_path),
          },
        ]
      : [
          {
            id: "placeholder",
            src: getImageUrl(null),
          },
        ];

  const activeImage = galleryImages[Math.min(selectedImageIndex, galleryImages.length - 1)] || galleryImages[0];
  const productName = listing ? getListingDisplayName(listing) : "ManagedResale Product";
  const inCart = listing ? isInCart(listing.id) : false;
  const saved = listing ? isSaved(listing.id) : false;
  const sellerExpectedPrice = detail?.expected_price;
  const detailSummary = !listing
    ? []
    : [
        {
          label: "Managed resale price",
          value: formatCurrency(listing.listing_price || 0),
          helper: "Current marketplace price",
        },
        {
          label: "Seller expected value",
          value: sellerExpectedPrice ? formatCurrency(sellerExpectedPrice) : "Not shared",
          helper: "Submitted during intake",
        },
        {
          label: "Condition",
          value: formatLabel(listing.condition || detail?.condition),
          helper: "Based on submitted listing data",
        },
        {
          label: "Category",
          value: formatLabel(listing.category || detail?.category),
          helper: "Marketplace classification",
        },
      ];

  const detailParagraphs = !listing
    ? []
    : [
        `${productName} is part of the ManagedResale marketplace and is currently presented as a ${formatLabel(
          listing.condition || detail?.condition,
        ).toLowerCase()} ${formatLabel(listing.category || detail?.category).toLowerCase()} listing.`,
        listing.brand
          ? `The listing is associated with ${listing.brand} and includes the seller-submitted product images available in the gallery above.`
          : "The listing includes the seller-submitted product images available in the gallery above.",
        "Review the images, pricing, and listing details here before moving to Buy Now or adding the item to your cart.",
      ];

  const trustPoints = [
    "This listing was prepared through the managed resale workflow before appearing in the marketplace.",
    `The current marketplace price is shown as ${formatCurrency(listing?.listing_price || 0)} for clear buying decisions.`,
    `${galleryImages.length} product photo${galleryImages.length === 1 ? "" : "s"} are available for visual review on this page.`,
    ...(listing?.brand ? [`Brand information is listed as ${listing.brand} in the active marketplace record.`] : []),
  ];

  const showToast = (message) => {
    setToast(message);
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
    }
    toastTimeoutRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2200);
  };

  const handleAddToCart = () => {
    if (!listing) {
      return;
    }

    if (!user || user.role === "admin") {
      navigate("/login", {
        state: {
          from: `/products/${listing.id}`,
          requiredRole: "buyer",
          reason: "Please login with your marketplace account to add products to cart.",
        },
      });
      return;
    }

    if (isInCart(listing.id)) {
      navigate("/cart");
      return;
    }

    addToCart(listing);
    showToast(`${productName} added to your cart`);
  };

  const handleBuyNow = () => {
    if (!listing) {
      return;
    }

    setCheckoutItem(listing);

    if (!user || user.role !== "buyer") {
      navigate("/login", {
        state: {
          from: `/products/${listing.id}`,
          requiredRole: "buyer",
          reason: "Please login as a buyer to continue to checkout.",
        },
      });
      return;
    }

    navigate("/checkout");
  };

  const handleToggleSaved = () => {
    if (!listing) {
      return;
    }

    toggleSavedItem(listing);
    showToast(saved ? `${productName} removed from saved items` : `${productName} saved`);
  };

  if (loading) {
    return (
      <div style={page}>
        <div style={container}>
          <section style={loadingCard}>
            <p style={eyebrow}>Marketplace</p>
            <h1 style={title}>Loading product details...</h1>
            <p style={subtitle}>We are gathering product images, pricing, and listing information for this page.</p>
          </section>
        </div>
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div style={page}>
        <div style={container}>
          <section style={loadingCard}>
            <p style={eyebrow}>Marketplace</p>
            <h1 style={title}>Product details unavailable</h1>
            <p style={subtitle}>{error || "We could not find this listing anymore."}</p>
            <div style={stackedActions}>
              <Link to="/" style={secondaryButton}>
                Back to marketplace
              </Link>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div style={page}>
      <div style={container}>
        <div style={crumbRow}>
          <Link to="/" style={crumbLink}>
            Home
          </Link>
          <span style={crumbDivider}>/</span>
          <span style={crumbText}>Product details</span>
        </div>

        <section
          style={{
            ...heroCard,
            gridTemplateColumns: isMobile ? "1fr" : "minmax(0, 1.08fr) minmax(320px, 0.92fr)",
          }}
        >
          <div style={galleryColumn}>
            <div
              style={{
                ...galleryShell,
                minHeight: isMobile ? "320px" : "480px",
              }}
            >
              <img
                src={activeImage?.src}
                alt={productName}
                style={galleryImage}
                onError={(event) => {
                  event.target.src = "https://placehold.co/1200x900/f8fafc/0f172a?text=ManagedResale";
                }}
              />
              <div style={galleryTopBar}>
                <span style={verifiedBadge}>Verified resale</span>
                <span style={statusBadge}>{formatLabel(listing.status || detail?.status || "active")}</span>
              </div>
            </div>

            <div
              style={{
                ...thumbnailRail,
                gridTemplateColumns: isMobile ? "repeat(3, minmax(0, 1fr))" : `repeat(${Math.min(galleryImages.length, 4)}, minmax(0, 1fr))`,
              }}
            >
              {galleryImages.map((image, index) => {
                const active = index === selectedImageIndex;

                return (
                  <button
                    key={image.id ?? index}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    style={{
                      ...thumbnailButton,
                      ...(active ? thumbnailButtonActive : null),
                    }}
                  >
                    <img
                      src={image.src}
                      alt={`${productName} thumbnail ${index + 1}`}
                      style={thumbnailImage}
                      onError={(event) => {
                        event.target.src = "https://placehold.co/400x300/f8fafc/0f172a?text=ManagedResale";
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div style={detailColumn}>
            <div style={headerBlock}>
              <div style={pillRow}>
                <span style={categoryPill}>{formatLabel(listing.category)}</span>
                <span style={conditionPill}>{formatLabel(listing.condition)}</span>
              </div>
              <h1
                style={{
                  ...title,
                  fontSize: isMobile ? "28px" : "34px",
                }}
              >
                {productName}
              </h1>
              <p style={subtitle}>
                {[listing.brand || "ManagedResale inventory", formatLabel(listing.category), `${galleryImages.length} photo${galleryImages.length === 1 ? "" : "s"}`].join(" • ")}
              </p>
            </div>

            <div style={priceWrap}>
              <strong style={priceValue}>{formatCurrency(listing.listing_price || 0)}</strong>
              <span style={priceHint}>Verified resale price prepared for the live marketplace</span>
            </div>

            <div
              style={{
                ...actionRow,
                gridTemplateColumns: isMobile ? "1fr" : "repeat(3, minmax(0, auto))",
              }}
            >
              <button type="button" style={primaryButton} onClick={handleBuyNow}>
                Buy Now
              </button>
              <button
                type="button"
                style={{
                  ...secondaryButton,
                  borderColor: inCart ? "#C7D2FE" : "#D8DEEA",
                  color: inCart ? "#4F46E5" : "#0F172A",
                }}
                onClick={handleAddToCart}
              >
                {inCart ? "Go to Cart" : "Add to Cart"}
              </button>
              <button type="button" style={saveButton} onClick={handleToggleSaved}>
                {saved ? "Saved" : "Save item"}
              </button>
            </div>

            <div
              style={{
                ...summaryGrid,
                gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(2, minmax(0, 1fr))",
              }}
            >
              {detailSummary.map((item) => (
                <article key={item.label} style={summaryCard}>
                  <span style={summaryLabel}>{item.label}</span>
                  <strong style={summaryValue}>{item.value}</strong>
                  <p style={summaryHelper}>{item.helper}</p>
                </article>
              ))}
            </div>

            <div style={infoCard}>
              <h2 style={sectionTitle}>Listing overview</h2>
              <div style={paragraphStack}>
                {detailParagraphs.map((paragraph) => (
                  <p key={paragraph} style={bodyText}>
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section
          style={{
            ...lowerGrid,
            gridTemplateColumns: isMobile ? "1fr" : isTablet ? "1fr" : "minmax(0, 1.12fr) minmax(320px, 0.88fr)",
          }}
        >
          <article style={contentCard}>
            <p style={eyebrow}>Product details</p>
            <h2 style={sectionHeading}>What to review before checkout</h2>
            <div style={detailList}>
              <DetailRow label="Product name" value={productName} />
              <DetailRow label="Brand" value={listing.brand || "Not specified"} />
              <DetailRow label="Category" value={formatLabel(listing.category)} />
              <DetailRow label="Condition" value={formatLabel(listing.condition)} />
              <DetailRow label="Managed resale price" value={formatCurrency(listing.listing_price || 0)} />
              <DetailRow
                label="Seller expected value"
                value={sellerExpectedPrice ? formatCurrency(sellerExpectedPrice) : "Not shared"}
              />
            </div>
          </article>

          <article style={contentCard}>
            <p style={eyebrow}>Buyer confidence</p>
            <h2 style={sectionHeading}>Why this page exists</h2>
            <div style={bulletStack}>
              {trustPoints.map((point) => (
                <div key={point} style={bulletItem}>
                  <span style={bulletDot} />
                  <p style={bodyText}>{point}</p>
                </div>
              ))}
            </div>
          </article>
        </section>
      </div>

      {toast && <div style={toastNotice}>{toast}</div>}
    </div>
  );
}

function DetailRow({ label, value }) {
  return (
    <div style={detailRow}>
      <span style={detailRowLabel}>{label}</span>
      <strong style={detailRowValue}>{value}</strong>
    </div>
  );
}

const page = {
  minHeight: "100vh",
  background: "#F5F7FB",
  padding: "24px 0 80px",
};

const container = {
  width: "min(1240px, calc(100% - 48px))",
  margin: "0 auto",
  display: "grid",
  gap: "18px",
};

const crumbRow = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  color: "#64748B",
  fontSize: "12px",
  fontWeight: 700,
};

const crumbLink = {
  color: "#4F46E5",
  textDecoration: "none",
};

const crumbDivider = {
  color: "#94A3B8",
};

const crumbText = {
  color: "#64748B",
};

const heroCard = {
  display: "grid",
  gap: "24px",
  background: "#FFFFFF",
  border: "1px solid #E6EAF2",
  borderRadius: "30px",
  padding: "26px",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)",
};

const galleryColumn = {
  display: "grid",
  gap: "14px",
  minWidth: 0,
};

const galleryShell = {
  position: "relative",
  minHeight: "480px",
  background: "linear-gradient(180deg, #F8FAFC 0%, #EEF2F7 100%)",
  border: "1px solid #E6EAF2",
  borderRadius: "26px",
  overflow: "hidden",
  display: "grid",
  placeItems: "center",
  padding: "20px",
};

const galleryImage = {
  width: "100%",
  height: "100%",
  objectFit: "contain",
  objectPosition: "center",
  display: "block",
};

const galleryTopBar = {
  position: "absolute",
  top: "16px",
  left: "16px",
  right: "16px",
  display: "flex",
  justifyContent: "space-between",
  gap: "10px",
  flexWrap: "wrap",
};

const verifiedBadge = {
  padding: "8px 12px",
  borderRadius: "999px",
  background: "#DFF7EA",
  color: "#1F8F63",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const statusBadge = {
  padding: "8px 12px",
  borderRadius: "999px",
  background: "#EEF2FF",
  color: "#5B4BFF",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const thumbnailRail = {
  display: "grid",
  gap: "12px",
};

const thumbnailButton = {
  height: "92px",
  padding: "8px",
  borderRadius: "18px",
  border: "1px solid #E6EAF2",
  background: "#FFFFFF",
  cursor: "pointer",
  overflow: "hidden",
};

const thumbnailButtonActive = {
  borderColor: "#635BFF",
  boxShadow: "0 10px 26px rgba(99, 91, 255, 0.16)",
};

const thumbnailImage = {
  width: "100%",
  height: "100%",
  objectFit: "cover",
  borderRadius: "12px",
  display: "block",
};

const detailColumn = {
  display: "grid",
  gap: "18px",
  alignContent: "start",
};

const headerBlock = {
  display: "grid",
  gap: "12px",
};

const pillRow = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
};

const categoryPill = {
  padding: "7px 12px",
  borderRadius: "999px",
  background: "#EEF2FF",
  color: "#5B4BFF",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const conditionPill = {
  padding: "7px 12px",
  borderRadius: "999px",
  background: "#F1F5F9",
  color: "#475569",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
};

const eyebrow = {
  margin: 0,
  color: "#5B4BFF",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.12em",
  textTransform: "uppercase",
};

const title = {
  margin: 0,
  color: "#0F172A",
  fontSize: "34px",
  lineHeight: 1.08,
  fontWeight: 800,
  letterSpacing: "-0.04em",
};

const subtitle = {
  margin: 0,
  color: "#475569",
  fontSize: "14px",
  lineHeight: 1.6,
};

const priceWrap = {
  display: "grid",
  gap: "6px",
  padding: "18px 20px",
  borderRadius: "22px",
  background: "linear-gradient(180deg, #FFFFFF 0%, #F8FBFF 100%)",
  border: "1px solid #E6EAF2",
};

const priceValue = {
  color: "#111827",
  fontSize: "32px",
  fontWeight: 800,
  lineHeight: 1,
};

const priceHint = {
  color: "#667085",
  fontSize: "12px",
  lineHeight: 1.5,
};

const actionRow = {
  display: "grid",
  gap: "10px",
};

const primaryButton = {
  minHeight: "46px",
  border: "none",
  borderRadius: "14px",
  padding: "0 20px",
  background: "linear-gradient(135deg, #6A5CFF 0%, #4F46E5 100%)",
  color: "#FFFFFF",
  fontSize: "13px",
  fontWeight: 800,
  cursor: "pointer",
  boxShadow: "0 16px 30px rgba(99, 91, 255, 0.18)",
};

const secondaryButton = {
  minHeight: "46px",
  borderRadius: "14px",
  border: "1px solid #D8DEEA",
  background: "#FFFFFF",
  color: "#0F172A",
  fontSize: "13px",
  fontWeight: 800,
  padding: "0 18px",
  cursor: "pointer",
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
};

const saveButton = {
  minHeight: "46px",
  borderRadius: "14px",
  border: "1px solid #E6EAF2",
  background: "#F8FAFC",
  color: "#475569",
  fontSize: "13px",
  fontWeight: 700,
  padding: "0 18px",
  cursor: "pointer",
};

const summaryGrid = {
  display: "grid",
  gap: "12px",
};

const summaryCard = {
  padding: "16px",
  borderRadius: "20px",
  background: "#FFFFFF",
  border: "1px solid #E6EAF2",
  boxShadow: "0 10px 24px rgba(15, 23, 42, 0.04)",
  display: "grid",
  gap: "6px",
};

const summaryLabel = {
  color: "#94A3B8",
  fontSize: "11px",
  fontWeight: 800,
  letterSpacing: "0.1em",
  textTransform: "uppercase",
};

const summaryValue = {
  color: "#0F172A",
  fontSize: "16px",
  fontWeight: 800,
  lineHeight: 1.35,
};

const summaryHelper = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.5,
};

const infoCard = {
  padding: "18px 20px",
  borderRadius: "22px",
  background: "#F8FAFC",
  border: "1px solid #E6EAF2",
  display: "grid",
  gap: "12px",
};

const sectionTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "16px",
  fontWeight: 800,
};

const paragraphStack = {
  display: "grid",
  gap: "10px",
};

const bodyText = {
  margin: 0,
  color: "#475569",
  fontSize: "13px",
  lineHeight: 1.65,
};

const lowerGrid = {
  display: "grid",
  gap: "18px",
};

const contentCard = {
  background: "#FFFFFF",
  borderRadius: "28px",
  border: "1px solid #E6EAF2",
  padding: "24px",
  boxShadow: "0 14px 32px rgba(15, 23, 42, 0.05)",
  display: "grid",
  gap: "16px",
};

const sectionHeading = {
  margin: 0,
  color: "#0F172A",
  fontSize: "24px",
  fontWeight: 800,
  letterSpacing: "-0.03em",
  lineHeight: 1.1,
};

const detailList = {
  display: "grid",
  gap: "12px",
};

const detailRow = {
  display: "flex",
  justifyContent: "space-between",
  gap: "18px",
  alignItems: "flex-start",
  paddingBottom: "12px",
  borderBottom: "1px solid #EEF2F7",
};

const detailRowLabel = {
  color: "#64748B",
  fontSize: "12px",
  fontWeight: 700,
};

const detailRowValue = {
  color: "#0F172A",
  fontSize: "13px",
  fontWeight: 800,
  textAlign: "right",
};

const bulletStack = {
  display: "grid",
  gap: "12px",
};

const bulletItem = {
  display: "grid",
  gridTemplateColumns: "12px minmax(0, 1fr)",
  gap: "10px",
  alignItems: "start",
};

const bulletDot = {
  width: "8px",
  height: "8px",
  marginTop: "6px",
  borderRadius: "999px",
  background: "#635BFF",
  display: "inline-block",
};

const loadingCard = {
  background: "#FFFFFF",
  borderRadius: "28px",
  border: "1px solid #E6EAF2",
  padding: "34px",
  boxShadow: "0 18px 40px rgba(15, 23, 42, 0.06)",
  display: "grid",
  gap: "12px",
};

const stackedActions = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
};

const toastNotice = {
  position: "fixed",
  right: "20px",
  bottom: "20px",
  background: "#0F172A",
  color: "#FFFFFF",
  padding: "14px 18px",
  borderRadius: "16px",
  boxShadow: "0 18px 32px rgba(15, 23, 42, 0.18)",
  fontSize: "13px",
  fontWeight: 700,
  zIndex: 20,
};

export default ProductDetailsPage;
