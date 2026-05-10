import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function SellerProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={page}>
        <div style={card}>
          <p style={eyebrow}>Authenticating</p>
          <h1 style={title}>Checking seller access...</h1>
          <p style={subtitle}>
            We are validating your session before opening the sell product dashboard.
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          requiredRole: "seller",
          reason: "Please login as a seller to access the sell product dashboard.",
        }}
      />
    );
  }

  if (user.role === "admin") {
    return (
      <div style={page}>
        <div style={card}>
          <p style={eyebrow}>Seller Access Restricted</p>
          <h1 style={title}>Admin accounts do not use the seller dashboard.</h1>
          <p style={subtitle}>
            Your marketplace account can buy and sell from the same login, but admin access stays separate.
            Sign in with a non-admin marketplace account to submit products and manage seller offers.
          </p>

          <div style={actions}>
            <Link
              to="/login"
              state={{
                from: location.pathname,
                requiredRole: "seller",
                reason: "Login with your marketplace account to continue.",
              }}
              style={primaryLink}
            >
              Login Again
            </Link>
            <Link to="/signup" style={secondaryLink}>
              Create Marketplace Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

const page = {
  minHeight: "100vh",
  display: "grid",
  placeItems: "center",
  padding: "24px",
  background:
    "radial-gradient(circle at top, rgba(14, 165, 233, 0.14), transparent 28%), linear-gradient(180deg, #0f172a 0%, #111827 100%)",
};

const card = {
  maxWidth: "680px",
  borderRadius: "32px",
  padding: "36px",
  background: "rgba(255,255,255,0.96)",
  boxShadow: "0 28px 56px rgba(15, 23, 42, 0.18)",
};

const eyebrow = {
  margin: 0,
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.16em",
  color: "#0f766e",
  fontWeight: 800,
};

const title = {
  margin: "16px 0 14px",
  fontSize: "42px",
  lineHeight: 1.02,
  color: "#0f172a",
};

const subtitle = {
  color: "#475569",
  lineHeight: 1.8,
  fontSize: "17px",
};

const actions = {
  display: "flex",
  gap: "12px",
  flexWrap: "wrap",
  marginTop: "26px",
};

const primaryLink = {
  textDecoration: "none",
  padding: "12px 18px",
  borderRadius: "16px",
  background: "linear-gradient(135deg, #0f766e, #0284c7)",
  color: "#ffffff",
  fontWeight: 800,
};

const secondaryLink = {
  textDecoration: "none",
  padding: "12px 18px",
  borderRadius: "16px",
  border: "1px solid #cbd5e1",
  color: "#0f172a",
  fontWeight: 700,
  background: "#ffffff",
};

export default SellerProtectedRoute;
