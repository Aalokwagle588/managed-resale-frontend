import { useEffect, useMemo, useState } from "react";
import { createIntake } from "../services/sellerApi";
import ImageUpload from "./ImageUpload";
import { MARKETPLACE_CATEGORIES } from "../../shared/constants/marketplaceCategories";

const conditionOptions = [
  { value: "new", label: "New", hint: "Unused or still sealed" },
  { value: "like_new", label: "Like New", hint: "Very light signs of use" },
  { value: "good", label: "Good", hint: "Normal wear, fully working" },
  { value: "fair", label: "Fair", hint: "Visible wear, still functional" },
  { value: "poor", label: "Poor", hint: "Heavy wear or repair risk" },
];

function getViewportMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 880) return "mobile";
  if (window.innerWidth < 1220) return "tablet";
  return "desktop";
}

function formatCurrency(amount) {
  return `Rs. ${Number(amount || 0).toLocaleString()}`;
}

function SellerIntakeForm({ onSubmitted }) {
  const [viewportMode, setViewportMode] = useState(getViewportMode);
  const [formData, setFormData] = useState({
    product_name: "",
    category: "",
    brand: "",
    condition: "",
    expected_price: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [intakeId, setIntakeId] = useState(null);

  const isMobile = viewportMode === "mobile";
  const hasSingleColumn = viewportMode !== "desktop";

  useEffect(() => {
    const handleResize = () => setViewportMode(getViewportMode());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const completion = useMemo(() => {
    const requiredKeys = ["product_name", "category", "brand", "condition", "expected_price"];
    const completedFields = requiredKeys.filter((key) => Boolean(formData[key])).length;
    return Math.round((completedFields / requiredKeys.length) * 100);
  }, [formData]);

  const formattedPrice = formData.expected_price
    ? formatCurrency(formData.expected_price)
    : "Set an expected resale value";

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");
    setIntakeId(null);

    try {
      const payload = {
        product_name: formData.product_name,
        category: formData.category,
        brand: formData.brand,
        condition: formData.condition,
        expected_price: Number(formData.expected_price),
      };

      const res = await createIntake(payload);

      setIntakeId(res.data.id);
      setMessage("Your product has been submitted successfully. Continue with photo upload so the valuation team can review it faster.");
      setFormData({
        product_name: "",
        category: "",
        brand: "",
        condition: "",
        expected_price: "",
        description: "",
      });
      onSubmitted?.(res.data.id);
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.detail || "Submission failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={wrapper}>
      <form onSubmit={handleSubmit} style={formCard}>
        <div style={header}>
          <div style={headerCopy}>
            <p style={eyebrow}>Seller Intake</p>
            <h2 style={title}>Submit a product for valuation</h2>
            <p style={subtitle}>
              Share clean product details first, then add clear photos right after submission to speed up internal review.
            </p>
          </div>

          <div style={headerMetaCard}>
            <span style={headerMetaLabel}>Form completion</span>
            <strong style={headerMetaValue}>{completion}%</strong>
            <span style={headerMetaHelp}>Accurate details help our team prepare a fair offer faster.</span>
          </div>
        </div>

        <div style={progressTrack}>
          <div style={{ ...progressFill, width: `${completion}%` }} />
        </div>

        <section style={sectionCard}>
          <div style={sectionHeader}>
            <div>
              <h3 style={sectionTitle}>Product details</h3>
              <p style={sectionText}>
                Use the exact model name, brand, and a realistic expected price so the submission starts with strong context.
              </p>
            </div>
            <div style={metaBadge}>{formattedPrice}</div>
          </div>

          <div
            style={{
              ...fieldGrid,
              gridTemplateColumns: hasSingleColumn ? "1fr" : "repeat(2, minmax(0, 1fr))",
            }}
          >
            <Field label="Product Name" helper="Use the full product model or variant name.">
              <input
                name="product_name"
                placeholder="Example: iPhone 12 Pro 128GB"
                value={formData.product_name}
                onChange={handleChange}
                required
                style={input}
              />
            </Field>

            <Field label="Brand" helper="Add the original brand whenever possible.">
              <input
                name="brand"
                placeholder="Apple, Samsung, Sony..."
                value={formData.brand}
                onChange={handleChange}
                required
                style={input}
              />
            </Field>

            <Field label="Category" helper="Choose the closest match for faster routing.">
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                style={input}
              >
                <option value="">Select category</option>
                {MARKETPLACE_CATEGORIES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Expected Price" helper="A realistic range helps valuations feel smoother.">
              <div style={priceWrap}>
                <span style={pricePrefix}>Rs.</span>
                <input
                  type="number"
                  name="expected_price"
                  placeholder="50000"
                  value={formData.expected_price}
                  onChange={handleChange}
                  required
                  style={priceInput}
                />
              </div>
            </Field>

            <Field
              label="Product Description"
              helper="Optional preparation notes for your own submission context. Core review currently relies on the structured details and photos."
              fullWidth
            >
              <textarea
                name="description"
                placeholder="Add any extra context like storage size, included accessories, cosmetic wear, or repair history."
                value={formData.description}
                onChange={handleChange}
                rows={isMobile ? 4 : 5}
                style={textarea}
              />
            </Field>
          </div>
        </section>

        <section style={sectionCard}>
          <div style={sectionHeader}>
            <div>
              <h3 style={sectionTitle}>Condition</h3>
              <p style={sectionText}>
                Choose the closest condition honestly. Clean condition reporting keeps the managed resale process transparent.
              </p>
            </div>
          </div>

          <div
            style={{
              ...conditionGrid,
              gridTemplateColumns: isMobile ? "repeat(2, minmax(0, 1fr))" : "repeat(5, minmax(0, 1fr))",
            }}
          >
            {conditionOptions.map((option) => {
              const active = formData.condition === option.value;

              return (
                <label
                  key={option.value}
                  style={{
                    ...conditionCard,
                    ...(active ? conditionCardActive : null),
                  }}
                >
                  <input
                    type="radio"
                    name="condition"
                    value={option.value}
                    checked={active}
                    onChange={handleChange}
                    style={radioInput}
                  />
                  <span style={{ ...conditionLabel, color: active ? "#FFFFFF" : "#0F172A" }}>
                    {option.label}
                  </span>
                  <span style={{ ...conditionHint, color: active ? "rgba(255,255,255,0.82)" : "#64748B" }}>
                    {option.hint}
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        <section style={photoPrepCard}>
          <div style={photoPrepHeader}>
            <div>
              <h3 style={sectionTitle}>Photo upload guidance</h3>
              <p style={sectionText}>
                You will upload images right after the intake is created. Clear photos from multiple angles improve valuation quality and review speed.
              </p>
            </div>
            <span style={photoPrepBadge}>Photos unlock after submit</span>
          </div>

          <div
            style={{
              ...prepGrid,
              gridTemplateColumns: hasSingleColumn ? "1fr" : "repeat(3, minmax(0, 1fr))",
            }}
          >
            <PrepCard title="Front & back" body="Show the overall product condition clearly." />
            <PrepCard title="Close details" body="Capture ports, corners, screen, or other wear areas." />
            <PrepCard title="Accessories" body="Include chargers, boxes, or included extras when relevant." />
          </div>
        </section>

        <div style={footer}>
          <div style={messageWrap}>
            {message ? (
              <div
                style={{
                  ...messageBox,
                  ...(intakeId ? successBox : errorBox),
                }}
              >
                {message}
              </div>
            ) : (
              <p style={footerHint}>
                Your product remains private until our team reviews it and the managed resale workflow moves forward.
              </p>
            )}
          </div>

          <button type="submit" style={submitButton} disabled={loading}>
            {loading ? "Submitting..." : "Submit for Valuation"}
          </button>
        </div>
      </form>

      {intakeId && (
        <section style={uploadShell}>
          <div style={uploadShellHeader}>
            <div>
              <p style={eyebrow}>Next Step</p>
              <h3 style={uploadTitle}>Upload product photos</h3>
              <p style={uploadSubtitle}>
                Add clear product images now so the valuation team has enough visual context to continue review.
              </p>
            </div>
            <div style={intakeBadge}>Submission #{intakeId}</div>
          </div>

          <ImageUpload intakeId={intakeId} />
        </section>
      )}
    </div>
  );
}

function Field({ children, fullWidth = false, helper, label }) {
  return (
    <label style={{ ...field, ...(fullWidth ? fieldFullWidth : null) }}>
      <span style={fieldLabel}>{label}</span>
      {children}
      {helper && <span style={fieldHelper}>{helper}</span>}
    </label>
  );
}

function PrepCard({ body, title }) {
  return (
    <div style={prepCard}>
      <strong style={prepTitle}>{title}</strong>
      <p style={prepText}>{body}</p>
    </div>
  );
}

const wrapper = {
  display: "grid",
  gap: "22px",
};

const formCard = {
  background: "#FFFFFF",
  borderRadius: "30px",
  border: "1px solid #E8EAF2",
  boxShadow: "0 24px 48px rgba(15, 23, 42, 0.06)",
  padding: "30px",
  display: "grid",
  gap: "24px",
};

const header = {
  display: "flex",
  justifyContent: "space-between",
  gap: "18px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const headerCopy = {
  flex: "1 1 620px",
  minWidth: 0,
};

const eyebrow = {
  margin: 0,
  color: "#635BFF",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const title = {
  margin: "12px 0 10px",
  color: "#0F172A",
  fontSize: "26px",
  lineHeight: 1.12,
  letterSpacing: "-0.03em",
  fontWeight: 800,
};

const subtitle = {
  margin: 0,
  color: "#64748B",
  fontSize: "13px",
  lineHeight: 1.5,
  maxWidth: "760px",
};

const headerMetaCard = {
  minWidth: "180px",
  padding: "18px",
  borderRadius: "22px",
  background: "linear-gradient(135deg, #F8FAFF 0%, #EEF2FF 100%)",
  border: "1px solid #E2E8F0",
  display: "grid",
  gap: "6px",
};

const headerMetaLabel = {
  color: "#64748B",
  fontSize: "10px",
  fontWeight: 800,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
};

const headerMetaValue = {
  color: "#0F172A",
  fontSize: "24px",
  fontWeight: 900,
  letterSpacing: "-0.04em",
};

const headerMetaHelp = {
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const progressTrack = {
  width: "100%",
  height: "10px",
  borderRadius: "999px",
  background: "#EEF2F7",
  overflow: "hidden",
};

const progressFill = {
  height: "100%",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF 0%, #14B8A6 100%)",
};

const sectionCard = {
  borderRadius: "24px",
  background: "#FBFCFE",
  border: "1px solid #E8EDF5",
  padding: "22px",
  display: "grid",
  gap: "18px",
};

const sectionHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const sectionTitle = {
  margin: 0,
  color: "#0F172A",
  fontSize: "14px",
  lineHeight: 1.12,
  letterSpacing: "-0.01em",
  fontWeight: 800,
};

const sectionText = {
  margin: "8px 0 0",
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
  maxWidth: "700px",
};

const metaBadge = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "38px",
  padding: "0 14px",
  borderRadius: "999px",
  background: "#FFFFFF",
  border: "1px solid #E2E8F0",
  color: "#0F172A",
  fontWeight: 800,
  fontSize: "12px",
};

const fieldGrid = {
  display: "grid",
  gap: "18px",
};

const field = {
  display: "grid",
  gap: "8px",
};

const fieldFullWidth = {
  gridColumn: "1 / -1",
};

const fieldLabel = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 700,
};

const fieldHelper = {
  color: "#64748B",
  fontSize: "11.5px",
  lineHeight: 1.45,
};

const input = {
  width: "100%",
  boxSizing: "border-box",
  minHeight: "42px",
  borderRadius: "16px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
  padding: "0 14px",
  fontSize: "13px",
  outline: "none",
};

const textarea = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: "16px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  color: "#0F172A",
  padding: "12px 14px",
  fontSize: "13px",
  outline: "none",
  resize: "vertical",
  fontFamily: "inherit",
  lineHeight: 1.55,
};

const priceWrap = {
  minHeight: "42px",
  borderRadius: "16px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  display: "grid",
  gridTemplateColumns: "auto minmax(0, 1fr)",
  alignItems: "center",
  overflow: "hidden",
};

const pricePrefix = {
  paddingLeft: "16px",
  color: "#64748B",
  fontWeight: 800,
};

const priceInput = {
  border: "none",
  background: "transparent",
  minHeight: "42px",
  padding: "0 14px 0 12px",
  fontSize: "13px",
  color: "#0F172A",
  outline: "none",
};

const conditionGrid = {
  display: "grid",
  gap: "12px",
};

const conditionCard = {
  position: "relative",
  minHeight: "116px",
  borderRadius: "18px",
  padding: "16px",
  border: "1px solid #DCE4F3",
  background: "#FFFFFF",
  display: "grid",
  alignContent: "start",
  gap: "8px",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const conditionCardActive = {
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  border: "1px solid transparent",
  boxShadow: "0 16px 30px rgba(99, 91, 255, 0.18)",
};

const radioInput = {
  position: "absolute",
  opacity: 0,
  pointerEvents: "none",
};

const conditionLabel = {
  fontWeight: 800,
  fontSize: "14px",
};

const conditionHint = {
  fontSize: "12px",
  lineHeight: 1.45,
};

const photoPrepCard = {
  borderRadius: "24px",
  background: "linear-gradient(135deg, rgba(99, 91, 255, 0.05) 0%, rgba(20, 184, 166, 0.04) 100%)",
  border: "1px solid #E2E8F0",
  padding: "22px",
  display: "grid",
  gap: "18px",
};

const photoPrepHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const photoPrepBadge = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "36px",
  padding: "0 14px",
  borderRadius: "999px",
  background: "#FFFFFF",
  border: "1px solid #E2E8F0",
  color: "#0F172A",
  fontWeight: 800,
  fontSize: "10px",
  letterSpacing: "0.02em",
  textTransform: "uppercase",
};

const prepGrid = {
  display: "grid",
  gap: "12px",
};

const prepCard = {
  borderRadius: "18px",
  background: "#FFFFFF",
  border: "1px solid #E8EDF5",
  padding: "16px",
  display: "grid",
  gap: "8px",
};

const prepTitle = {
  color: "#0F172A",
  fontSize: "14px",
};

const prepText = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
};

const footer = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "center",
  flexWrap: "wrap",
};

const messageWrap = {
  flex: "1 1 420px",
  minWidth: 0,
};

const messageBox = {
  padding: "14px 16px",
  borderRadius: "18px",
  fontWeight: 700,
  fontSize: "12px",
  lineHeight: 1.45,
};

const successBox = {
  background: "rgba(20, 184, 166, 0.12)",
  border: "1px solid rgba(20, 184, 166, 0.18)",
  color: "#0F766E",
};

const errorBox = {
  background: "rgba(248, 113, 113, 0.12)",
  border: "1px solid rgba(248, 113, 113, 0.18)",
  color: "#B91C1C",
};

const footerHint = {
  margin: 0,
  color: "#64748B",
  fontSize: "11.5px",
  lineHeight: 1.45,
};

const submitButton = {
  minHeight: "40px",
  padding: "0 20px",
  border: "none",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
  boxShadow: "0 18px 30px rgba(99, 91, 255, 0.2)",
};

const uploadShell = {
  background: "#FFFFFF",
  borderRadius: "30px",
  border: "1px solid #E8EAF2",
  boxShadow: "0 24px 48px rgba(15, 23, 42, 0.06)",
  padding: "28px",
  display: "grid",
  gap: "18px",
};

const uploadShellHeader = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  alignItems: "flex-start",
  flexWrap: "wrap",
};

const uploadTitle = {
  margin: "10px 0 8px",
  color: "#0F172A",
  fontSize: "14px",
  lineHeight: 1.2,
  letterSpacing: "-0.01em",
  fontWeight: 800,
};

const uploadSubtitle = {
  margin: 0,
  color: "#64748B",
  fontSize: "12px",
  lineHeight: 1.45,
  maxWidth: "720px",
};

const intakeBadge = {
  display: "inline-flex",
  alignItems: "center",
  minHeight: "38px",
  padding: "0 14px",
  borderRadius: "999px",
  background: "#EEF2FF",
  color: "#4338CA",
  border: "1px solid #DDE4FF",
  fontWeight: 800,
  fontSize: "10px",
};

export default SellerIntakeForm;
