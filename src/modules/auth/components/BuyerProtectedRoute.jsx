import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function BuyerProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={page}>
        <div style={card}>
          <p style={eyebrow}>Authenticating</p>
          <h1 style={title}>Checking buyer access...</h1>
          <p style={subtitle}>
            We are validating your session before opening your buyer account.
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
          requiredRole: "buyer",
          reason: "Please login to access your buyer dashboard and checkout.",
        }}
      />
    );
  }

  if (user.role === "admin") {
    return (
      <div style={page}>
        <div style={card}>
          <p style={eyebrow}>Buyer Access Restricted</p>
          <h1 style={title}>Admin accounts do not use the buyer dashboard.</h1>
          <p style={subtitle}>
            Your marketplace account can buy and sell from the same login, but admin access stays separate.
            Sign in with a non-admin marketplace account to manage saved items, addresses, orders, and checkout.
          </p>

          <div style={actions}>
            <Link
              to="/login"
              state={{
                from: location.pathname,
                requiredRole: "buyer",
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
  minHeight: "calc(100vh - 78px)",
  display: "grid",
  placeItems: "center",
  padding: "24px",
  background:
    "radial-gradient(circle at top, rgba(245, 164, 0, 0.12), transparent 28%), linear-gradient(180deg, #fffaf5 0%, #fffdf8 100%)",
};

const card = {
  maxWidth: "680px",
  borderRadius: "32px",
  padding: "36px",
  background: "rgba(255,255,255,0.98)",
  boxShadow: "0 28px 56px rgba(42, 23, 18, 0.12)",
};

const eyebrow = {
  margin: 0,
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.16em",
  color: "#f0442e",
  fontWeight: 800,
};

const title = {
  margin: "16px 0 14px",
  fontSize: "42px",
  lineHeight: 1.02,
  color: "#2a1712",
};

const subtitle = {
  color: "#6b4d42",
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
  background: "#f0442e",
  color: "#ffffff",
  fontWeight: 800,
};

const secondaryLink = {
  textDecoration: "none",
  padding: "12px 18px",
  borderRadius: "16px",
  border: "1px solid #e7d6cb",
  color: "#2a1712",
  fontWeight: 700,
  background: "#ffffff",
};

export default BuyerProtectedRoute;
