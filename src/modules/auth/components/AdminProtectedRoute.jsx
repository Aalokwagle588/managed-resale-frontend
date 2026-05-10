import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function AdminProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={page}>
        <div style={card}>
          <p style={eyebrow}>Authenticating</p>
          <h1 style={title}>Checking admin access...</h1>
          <p style={subtitle}>
            We are validating your admin session before opening the valuation workspace.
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
          requiredRole: "admin",
          reason: "Please login with your admin account to access the valuation dashboard.",
        }}
      />
    );
  }

  if (user.role !== "admin") {
    return (
      <div style={page}>
        <div style={card}>
          <p style={eyebrow}>Admin Access Required</p>
          <h1 style={title}>This workspace is reserved for the valuation team.</h1>
          <p style={subtitle}>
            Buyer and seller accounts can use the marketplace with the same login, but the valuation dashboard
            requires a separate admin account.
          </p>

          <div style={actions}>
            <Link
              to="/login"
              state={{
                from: location.pathname,
                requiredRole: "admin",
                reason: "Login with an admin account to continue.",
              }}
              style={primaryLink}
            >
              Login as Admin
            </Link>
            <Link to="/" style={secondaryLink}>
              Go to Homepage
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
    "radial-gradient(circle at top, rgba(99, 91, 255, 0.14), transparent 28%), linear-gradient(180deg, #081225 0%, #0f172a 100%)",
};

const card = {
  maxWidth: "700px",
  borderRadius: "32px",
  padding: "36px",
  background: "rgba(255,255,255,0.97)",
  boxShadow: "0 28px 56px rgba(8, 18, 37, 0.24)",
};

const eyebrow = {
  margin: 0,
  fontSize: "12px",
  textTransform: "uppercase",
  letterSpacing: "0.16em",
  color: "#635BFF",
  fontWeight: 800,
};

const title = {
  margin: "16px 0 14px",
  fontSize: "42px",
  lineHeight: 1.02,
  color: "#0F172A",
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
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 800,
};

const secondaryLink = {
  textDecoration: "none",
  padding: "12px 18px",
  borderRadius: "16px",
  border: "1px solid #DCE4F3",
  color: "#0F172A",
  fontWeight: 700,
  background: "#FFFFFF",
};

export default AdminProtectedRoute;
