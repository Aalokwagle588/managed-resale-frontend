import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthPromoPanel from "../components/AuthPromoPanel";
import GoogleAuthButton from "../components/GoogleAuthButton";
import { useAuth } from "../context/AuthContext";
import { BRAND } from "../../shared/brand";

function getIsCompact() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 980;
}

function SignupPage() {
  const navigate = useNavigate();
  const { getGoogleIdentity, signup } = useAuth();
  const [isCompact, setIsCompact] = useState(getIsCompact);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
    confirmPassword: "",
    googleSub: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsCompact(getIsCompact());
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleGooglePrefill = (credential) => {
    setError("");
    setMessage("");
    setGoogleLoading(true);

    getGoogleIdentity(credential)
      .then((identity) => {
        setForm((prev) => ({
          ...prev,
          email: identity.email,
          fullName: identity.full_name || prev.fullName,
          googleSub: identity.google_sub,
        }));
        setMessage("Google connected. Finish the rest of your ManagedResale account details below.");
      })
      .catch((apiError) => {
        console.error(apiError);
        setError(apiError.response?.data?.detail || "Unable to use Google signup right now.");
      })
      .finally(() => {
        setGoogleLoading(false);
      });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    if (form.password !== form.confirmPassword) {
      setError("Password and confirm password must match.");
      return;
    }

    setLoading(true);

    signup({
      email: form.email,
      phoneNumber: form.phoneNumber,
      password: form.password,
      fullName: form.fullName,
      googleSub: form.googleSub,
    })
      .then((nextUser) => {
        setMessage(`Account created for ${nextUser.full_name || nextUser.fullName}. Opening home...`);
        window.setTimeout(() => {
          navigate("/", { replace: true });
        }, 250);
      })
      .catch((apiError) => {
        console.error(apiError);
        setError(apiError.response?.data?.detail || "Signup failed");
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div style={{ ...page, padding: isCompact ? "16px" : "28px" }}>
      <div
        style={{
          ...shell,
          width: isCompact ? "100%" : shell.width,
          minHeight: isCompact ? "auto" : shell.minHeight,
          gridTemplateColumns: isCompact
            ? "minmax(0, 1fr)"
            : "minmax(420px, 0.48fr) minmax(460px, 0.52fr)",
        }}
      >
        <section style={{ ...formPanel, padding: isCompact ? "24px 20px" : "30px 34px" }}>
          <div style={logoRow}>
            <Link to="/" style={logo}>
              Managed<span style={logoAccent}>Resale</span>
            </Link>
          </div>

          <div style={formContent}>
            <div style={headingBlock}>
              <p style={eyebrow}>Marketplace onboarding</p>
              <h1 style={title}>Create your account</h1>
              <p style={helper}>
                One secure account lets you submit products, receive valuation updates, save verified listings, and track purchases.{" "}
                <Link to="/login" style={inlineLink}>
                  Sign in
                </Link>
              </p>
            </div>

            <form onSubmit={handleSubmit} style={formLayout}>
              <Field label="Full name">
                <input
                  type="text"
                  name="fullName"
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Aalok Sharma"
                  style={input}
                  required
                />
              </Field>

              <Field label="Email">
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  style={input}
                  required
                />
              </Field>

              <Field label="Phone number">
                <input
                  type="tel"
                  name="phoneNumber"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder="+977 98XXXXXXXX"
                  style={input}
                  required
                />
              </Field>

              <Field label="Password">
                <div style={passwordWrap}>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Create a secure password"
                    style={passwordInput}
                    required
                  />
                  <button
                    type="button"
                    style={toggleButton}
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </Field>

              <Field label="Confirm password">
                <div style={passwordWrap}>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    style={passwordInput}
                    required
                  />
                  <button
                    type="button"
                    style={toggleButton}
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </Field>

              <button type="submit" style={primaryAction}>
                {loading ? "Creating account..." : "Create marketplace account"}
              </button>
            </form>

            <div style={dividerRow}>
              <span style={dividerLine} />
              <span style={dividerText}>Google prefill</span>
              <span style={dividerLine} />
            </div>

            <div style={socialStack}>
              <GoogleAuthButton
                text="signup_with"
                onCredential={handleGooglePrefill}
                width={420}
                disabledText="Set VITE_GOOGLE_CLIENT_ID to enable Google signup."
              />
              <div style={supportNotice}>
                <strong style={supportNoticeTitle}>{BRAND.tagline}</strong>
                <span style={supportNoticeText}>
                  After signup, the same account works across buying, selling, wallet tracking, and managed marketplace activity.
                </span>
              </div>
            </div>

            {googleLoading && <div style={infoBox}>Connecting Google account...</div>}
            {error && <div style={errorBox}>{error}</div>}
            {message && <div style={infoBox}>{message}</div>}
          </div>
        </section>

        <AuthPromoPanel compact={isCompact} />
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label style={field}>
      <span style={labelText}>{label}</span>
      {children}
    </label>
  );
}

const page = {
  minHeight: "calc(100vh - 78px)",
  padding: "28px",
  background: "radial-gradient(circle at top, rgba(99, 91, 255, 0.08), transparent 26%), #F5F7FB",
  display: "grid",
  placeItems: "center",
  boxSizing: "border-box",
};

const shell = {
  width: "min(1180px, calc(100% - 24px))",
  minHeight: "700px",
  display: "grid",
  gap: "18px",
  alignItems: "stretch",
};

const formPanel = {
  borderRadius: "32px",
  background: "#FFFFFF",
  boxShadow: "0 26px 60px rgba(15, 23, 42, 0.08)",
  border: "1px solid #E6EAF2",
  display: "flex",
  flexDirection: "column",
};

const logoRow = {
  display: "flex",
  justifyContent: "flex-start",
};

const logo = {
  textDecoration: "none",
  color: "#0f172a",
  fontSize: "15px",
  fontWeight: 900,
  letterSpacing: "-0.04em",
};

const logoAccent = {
  color: "#635BFF",
};

const formContent = {
  margin: "auto 0",
  maxWidth: "440px",
  width: "100%",
};

const headingBlock = {
  marginBottom: "28px",
};

const eyebrow = {
  margin: 0,
  color: "#635BFF",
  fontSize: "10px",
  textTransform: "uppercase",
  letterSpacing: "0.14em",
  fontWeight: 800,
};

const title = {
  margin: "12px 0 10px",
  color: "#0f172a",
  fontSize: "26px",
  lineHeight: 1.12,
  fontWeight: 800,
};

const helper = {
  margin: 0,
  color: "#64748b",
  fontSize: "13px",
  lineHeight: 1.5,
};

const inlineLink = {
  color: "#635BFF",
  fontWeight: 800,
  textDecoration: "none",
};

const formLayout = {
  display: "grid",
  gap: "16px",
};

const field = {
  display: "grid",
  gap: "8px",
};

const labelText = {
  color: "#334155",
  fontWeight: 700,
  fontSize: "12px",
};

const input = {
  width: "100%",
  boxSizing: "border-box",
  borderRadius: "18px",
  border: "1px solid #E2E8F0",
  background: "#F8FAFC",
  height: "42px",
  padding: "0 14px",
  fontSize: "13px",
  outline: "none",
  color: "#0F172A",
};

const passwordWrap = {
  display: "grid",
  gridTemplateColumns: "minmax(0, 1fr) auto",
  alignItems: "center",
  minHeight: "42px",
  borderRadius: "18px",
  border: "1px solid #E2E8F0",
  background: "#F8FAFC",
  overflow: "hidden",
};

const passwordInput = {
  border: "none",
  background: "transparent",
  minHeight: "42px",
  padding: "0 14px",
  fontSize: "13px",
  outline: "none",
  color: "#0f172a",
};

const toggleButton = {
  border: "none",
  background: "transparent",
  color: "#64748b",
  fontWeight: 700,
  padding: "0 16px",
  fontSize: "12px",
  cursor: "pointer",
};

const primaryAction = {
  marginTop: "4px",
  border: "none",
  width: "100%",
  minHeight: "40px",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF 0%, #3B82F6 100%)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
  boxShadow: "0 14px 28px rgba(99, 91, 255, 0.2)",
};

const dividerRow = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
  margin: "22px 0 18px",
};

const dividerLine = {
  flex: 1,
  height: "1px",
  background: "#e2e8f0",
};

const dividerText = {
  color: "#94a3b8",
  fontSize: "10px",
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.14em",
};

const socialStack = {
  display: "grid",
  gap: "12px",
};

const supportNotice = {
  borderRadius: "20px",
  padding: "16px 18px",
  border: "1px solid #E6EAF2",
  background: "#F8FAFC",
  display: "grid",
  gap: "6px",
};

const supportNoticeTitle = {
  color: "#0F172A",
  fontSize: "12px",
  fontWeight: 800,
};

const supportNoticeText = {
  color: "#475569",
  fontSize: "12px",
  lineHeight: 1.45,
};

const infoBox = {
  marginTop: "16px",
  padding: "14px 16px",
  borderRadius: "16px",
  background: "rgba(99, 91, 255, 0.08)",
  color: "#4338CA",
  border: "1px solid rgba(99, 91, 255, 0.14)",
  fontSize: "12px",
  lineHeight: 1.45,
  fontWeight: 700,
};

const errorBox = {
  marginTop: "16px",
  padding: "14px 16px",
  borderRadius: "16px",
  background: "#fef2f2",
  color: "#b91c1c",
  border: "1px solid #fecaca",
  fontSize: "12px",
  lineHeight: 1.45,
  fontWeight: 700,
};

export default SignupPage;
