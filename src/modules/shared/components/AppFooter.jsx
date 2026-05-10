import { Link } from "react-router-dom";
import { BRAND, PALETTE } from "../brand";

const footerColumns = [
  {
    title: "Home",
    links: [
      { label: "Browse Products", to: "/" },
      { label: "Categories", to: "/" },
      { label: "Featured Deals", to: "/" },
      { label: "New Arrivals", to: "/" },
    ],
  },
  {
    title: "Sell With Us",
    links: [
      { label: "Sell a Product", to: "/seller" },
      { label: "How It Works", to: "/about" },
      { label: "Seller Dashboard", to: "/seller" },
      { label: "Pricing & Fees", to: "/contact" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Careers", to: "/contact" },
      { label: "Blog", to: "/contact" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", to: "/contact" },
      { label: "Terms & Conditions", to: "/contact" },
      { label: "Privacy Policy", to: "/contact" },
      { label: "Refund Policy", to: "/contact" },
    ],
  },
];

const trustItems = [
  { icon: "✓", label: "Verified" },
  { icon: "◌", label: "Secure" },
  { icon: "◆", label: "Trusted" },
];

const socialLinks = [
  { label: "Facebook", short: "f" },
  { label: "Instagram", short: "i" },
  { label: "Twitter", short: "x" },
  { label: "LinkedIn", short: "in" },
];

function AppFooter() {
  return (
    <footer style={footer}>
      <div style={shell}>
        <section style={topSection}>
          <div style={brandBlock}>
            <h2 style={brandTitle}>{BRAND.name}</h2>
            <p style={brandTagline}>{BRAND.tagline}</p>
            <p style={brandText}>
              A managed resale platform where sellers get fair offers and buyers shop verified products.
            </p>
          </div>

          <div style={newsletterCard}>
            <label style={newsletterLabel}>Stay in the loop</label>
            <div style={newsletterRow}>
              <input
                type="email"
                placeholder="Enter your email"
                style={newsletterInput}
              />
              <button type="button" style={subscribeButton}>
                Subscribe
              </button>
            </div>
          </div>
        </section>

        <section style={linkGrid}>
          {footerColumns.map((column) => (
            <div key={column.title} style={columnWrap}>
              <h3 style={columnTitle}>{column.title}</h3>
              <div style={linkList}>
                {column.links.map((link) => (
                  <Link key={link.label} to={link.to} style={footerLink}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </section>

        <section style={trustBar}>
          <p style={trustText}>
            All products are verified through our internal valuation process.
          </p>
          <div style={trustList}>
            {trustItems.map((item) => (
              <span key={item.label} style={trustItem}>
                <span style={trustIcon}>{item.icon}</span>
                {item.label}
              </span>
            ))}
          </div>
        </section>

        <section style={bottomBar}>
          <p style={copyright}>© 2026 ManagedResale. All rights reserved.</p>
          <div style={socialRow}>
            {socialLinks.map((item) => (
              <button key={item.label} type="button" style={socialButton} aria-label={item.label}>
                {item.short}
              </button>
            ))}
          </div>
        </section>
      </div>
    </footer>
  );
}

const footer = {
  background: PALETTE.primaryDark,
  color: PALETTE.textWhite,
  borderTop: `1px solid ${"#1f2937"}`,
  marginTop: "80px",
};

const shell = {
  width: "min(1400px, calc(100% - 40px))",
  margin: "0 auto",
  padding: "88px 0 28px",
  display: "grid",
  gap: "56px",
};

const topSection = {
  display: "grid",
  gridTemplateColumns: "minmax(280px, 1.1fr) minmax(320px, 0.9fr)",
  gap: "32px",
  alignItems: "start",
};

const brandBlock = {
  maxWidth: "620px",
};

const brandTitle = {
  margin: 0,
  fontSize: "34px",
  lineHeight: 1.05,
  letterSpacing: "-0.04em",
};

const brandTagline = {
  margin: "14px 0 0",
  color: PALETTE.textWhite,
  fontWeight: 800,
  fontSize: "15px",
};

const brandText = {
  margin: "14px 0 0",
  color: PALETTE.textMuted,
  lineHeight: 1.8,
  fontSize: "15px",
};

const newsletterCard = {
  justifySelf: "end",
  width: "100%",
  maxWidth: "480px",
  padding: "24px",
  borderRadius: "24px",
  background: PALETTE.secondaryDark,
  border: `1px solid ${"#1f2937"}`,
};

const newsletterLabel = {
  display: "block",
  color: PALETTE.textWhite,
  fontWeight: 800,
  fontSize: "14px",
  marginBottom: "14px",
};

const newsletterRow = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  gap: "12px",
};

const newsletterInput = {
  width: "100%",
  minHeight: "50px",
  boxSizing: "border-box",
  borderRadius: "999px",
  border: `1px solid ${"#1f2937"}`,
  background: "rgba(255,255,255,0.02)",
  color: PALETTE.textWhite,
  padding: "0 18px",
  fontSize: "14px",
  outline: "none",
};

const subscribeButton = {
  minHeight: "50px",
  padding: "0 20px",
  border: "none",
  borderRadius: "999px",
  background: PALETTE.primaryButton,
  color: PALETTE.textWhite,
  fontWeight: 800,
  cursor: "pointer",
  boxShadow: "0 14px 26px rgba(37, 99, 235, 0.18)",
};

const linkGrid = {
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(160px, 1fr))",
  gap: "28px",
};

const columnWrap = {
  display: "grid",
  gap: "18px",
};

const columnTitle = {
  margin: 0,
  color: PALETTE.textWhite,
  fontSize: "15px",
  fontWeight: 800,
};

const linkList = {
  display: "grid",
  gap: "14px",
};

const footerLink = {
  color: PALETTE.textMuted,
  textDecoration: "none",
  fontSize: "14px",
  transition: "color 0.2s ease",
};

const trustBar = {
  display: "flex",
  justifyContent: "space-between",
  gap: "18px",
  flexWrap: "wrap",
  alignItems: "center",
  padding: "22px 0",
  borderTop: `1px solid ${"#1f2937"}`,
  borderBottom: `1px solid ${"#1f2937"}`,
};

const trustText = {
  margin: 0,
  color: PALETTE.textWhite,
  fontWeight: 700,
  lineHeight: 1.7,
};

const trustList = {
  display: "flex",
  gap: "14px",
  flexWrap: "wrap",
};

const trustItem = {
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  padding: "10px 14px",
  borderRadius: "999px",
  background: PALETTE.secondaryDark,
  color: PALETTE.textMuted,
  fontWeight: 700,
  fontSize: "13px",
  border: `1px solid ${"#1f2937"}`,
};

const trustIcon = {
  color: PALETTE.textWhite,
  fontWeight: 900,
};

const bottomBar = {
  display: "flex",
  justifyContent: "space-between",
  gap: "16px",
  flexWrap: "wrap",
  alignItems: "center",
};

const copyright = {
  margin: 0,
  color: PALETTE.textMuted,
  fontSize: "14px",
};

const socialRow = {
  display: "flex",
  gap: "10px",
  flexWrap: "wrap",
};

const socialButton = {
  width: "40px",
  height: "40px",
  borderRadius: "999px",
  border: `1px solid ${"#1f2937"}`,
  background: PALETTE.secondaryDark,
  color: PALETTE.textWhite,
  fontWeight: 800,
  textTransform: "lowercase",
  cursor: "pointer",
};

export default AppFooter;
