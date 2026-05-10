import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import { useBuyerAccount } from "../../buyer/context/BuyerAccountContext";
import NotificationBell from "./NotificationBell";

function getViewportMode() {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 900) return "mobile";
  if (window.innerWidth < 1280) return "tablet";
  return "desktop";
}

function AppHeader() {
  const navigate = useNavigate();
  const location = useLocation();
  const { activeMode, canSwitchModes, isAuthenticated, logout, switchMode, user, walletBalance } = useAuth();
  const { cartItems } = useBuyerAccount();
  const [viewportMode, setViewportMode] = useState(getViewportMode);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const pathname = location.pathname;
  const hideLogin = pathname === "/login";
  const hideSignup = pathname === "/signup";
  const isMobile = viewportMode === "mobile";
  const isTablet = viewportMode === "tablet";
  const accountPath = activeMode === "seller" ? "/seller" : "/account/dashboard";
  const profileName = user?.fullName ? user.fullName.split(" ")[0] : user?.email || "User";

  useEffect(() => {
    const handleResize = () => {
      const nextViewportMode = getViewportMode();
      setViewportMode(nextViewportMode);

      if (nextViewportMode !== "mobile") {
        setMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSwitch = (mode) => {
    switchMode(mode);
    navigate(mode === "seller" ? "/seller" : "/account/dashboard");
    setMenuOpen(false);
    setProfileMenuOpen(false);
  };

  const closeMenu = () => {
    setMenuOpen(false);
    setProfileMenuOpen(false);
  };
  const handleLogout = () => {
    setProfileMenuOpen(false);
    logout();
  };

  return (
    <header style={header}>
      <div
        style={{
          ...inner,
          gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "minmax(0, 1fr) auto minmax(0, 1fr)",
          gap: isMobile ? "12px" : isTablet ? "20px" : "28px",
        }}
      >
        <div
          style={{
            ...topRow,
            justifyContent: isMobile ? "space-between" : "flex-start",
            justifySelf: isMobile ? "stretch" : "start",
            width: isMobile ? "100%" : "auto",
          }}
        >
          <Link to="/" style={brand} onClick={closeMenu}>
            <div style={brandMark}>MR</div>
            <span style={brandTitle}>ManagedResale</span>
          </Link>

          {isMobile && (
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              style={menuButton}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          )}
        </div>

        {(!isMobile || menuOpen) && (
          <>
            <nav
              style={{
                ...nav,
                justifyContent: isMobile ? "flex-start" : "center",
                justifySelf: isMobile ? "stretch" : "center",
                width: isMobile ? "100%" : "auto",
                order: isMobile ? 3 : 0,
                flexWrap: isMobile ? "wrap" : "nowrap",
                gap: isTablet ? "8px" : "18px",
              }}
            >
              <NavLink to="/" active={pathname === "/"} onNavigate={closeMenu}>
                Home
              </NavLink>
              <NavLink to="/seller" active={pathname === "/seller"} onNavigate={closeMenu}>
                Sell Product
              </NavLink>
              <NavLink to="/about" active={pathname === "/about"} onNavigate={closeMenu}>
                About Us
              </NavLink>
              <NavLink to="/contact" active={pathname === "/contact"} onNavigate={closeMenu}>
                Contact Us
              </NavLink>
            </nav>

            <div
              style={{
                ...actions,
                justifyContent: isMobile ? "flex-start" : "flex-end",
                justifySelf: isMobile ? "stretch" : "end",
                order: isMobile ? 4 : 0,
                width: isMobile ? "100%" : "auto",
              }}
            >
              {isAuthenticated ? (
                <div
                  style={{
                    ...actionRail,
                    width: isMobile ? "100%" : "auto",
                    justifyContent: isMobile ? "flex-start" : "flex-end",
                    flexWrap: isMobile ? "wrap" : "nowrap",
                    gap: isTablet ? "8px" : "10px",
                  }}
                >
                  {canSwitchModes && (
                    <div style={controlGroupPrimary}>
                      <div style={segmentedControl}>
                        <button
                          type="button"
                          onClick={() => handleSwitch("buyer")}
                          style={{
                            ...segmentButton,
                            ...(activeMode === "buyer" ? segmentButtonActive : null),
                          }}
                        >
                          Buyer
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwitch("seller")}
                          style={{
                            ...segmentButton,
                            ...(activeMode === "seller" ? segmentButtonActive : null),
                          }}
                        >
                          Seller
                        </button>
                      </div>
                    </div>
                  )}

                  {user?.role !== "admin" && activeMode === "buyer" && (
                    <div style={controlGroupPrimary}>
                      <Link to="/cart" style={cartButton} onClick={closeMenu}>
                        My Cart
                        {cartItems.length > 0 && <span style={cartBadge}>{cartItems.length}</span>}
                      </Link>
                    </div>
                  )}


                  {user?.role !== "admin" && (
                    <div style={walletChip}>
                      <div style={walletInfo}>
                        <span style={walletLabel}>Available</span>
                        <span style={walletAmount}>Rs. {Number(walletBalance?.available || 0).toLocaleString()}</span>
                      </div>
                      {walletBalance?.pending > 0 && (
                        <div style={walletInfoDivider}>
                          <div style={walletInfo}>
                            <span style={walletLabel}>Frozen</span>
                            <span style={walletAmountPending}>Rs. {Number(walletBalance?.pending || 0).toLocaleString()}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div style={controlGroupProfile}>
                    <div style={profileMenuWrap} ref={profileMenuRef}>
                      <button
                        type="button"
                        style={userChipButton}
                        onClick={() => setProfileMenuOpen((current) => !current)}
                      >
                        <span style={avatar}>
                          {(user?.fullName || user?.email || "U").slice(0, 1).toUpperCase()}
                        </span>
                        <span style={userName}>{profileName}</span>
                        <span style={chevron}>{profileMenuOpen ? "▴" : "▾"}</span>
                      </button>

                      {profileMenuOpen && (
                        <div style={profileDropdown}>
                          <Link to="/account/profile" style={dropdownLink} onClick={() => setProfileMenuOpen(false)}>
                            My Profile
                          </Link>
                          <Link to={accountPath} style={dropdownLink} onClick={() => setProfileMenuOpen(false)}>
                            Account
                          </Link>
                          <Link to="/account/settings" style={dropdownLink} onClick={() => setProfileMenuOpen(false)}>
                            Settings
                          </Link>
                          <button type="button" onClick={handleLogout} style={dropdownLogoutButton}>
                            Logout
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <NotificationBell />
                </div>
              ) : (
                <>
                  {!hideLogin && (
                    <Link to="/login" style={ghostButton} onClick={closeMenu}>
                      Login
                    </Link>
                  )}
                  {!hideSignup && (
                    <Link to="/signup" style={primaryButton} onClick={closeMenu}>
                      Sign Up
                    </Link>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </header>
  );
}

function NavLink({ to, active, children, onNavigate }) {
  return (
    <Link
      to={to}
      onClick={onNavigate}
      style={{
        ...navLink,
        ...(active ? navLinkActive : null),
      }}
    >
      {children}
    </Link>
  );
}

const header = {
  position: "sticky",
  top: 0,
  zIndex: 90,
  background: "#081225",
  borderBottom: "1px solid rgba(255,255,255,0.06)",
  boxShadow: "0 12px 30px rgba(8, 18, 37, 0.18)",
};

const inner = {
  width: "min(1520px, calc(100% - 48px))",
  minHeight: "56px",
  margin: "0 auto",
  display: "grid",
  alignItems: "center",
  padding: "8px 0",
};

const topRow = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
};

const brand = {
  display: "flex",
  alignItems: "center",
  gap: "14px",
  textDecoration: "none",
  minWidth: 0,
};

const brandMark = {
  width: "32px",
  height: "32px",
  borderRadius: "10px",
  display: "grid",
  placeItems: "center",
  background: "linear-gradient(135deg, #635BFF, #3B82F6)",
  color: "#FFFFFF",
  fontWeight: 900,
  fontSize: "12px",
  letterSpacing: "0.08em",
  boxShadow: "0 8px 16px rgba(99, 91, 255, 0.22)",
  flexShrink: 0,
};

const brandTitle = {
  color: "#FFFFFF",
  fontSize: "15px",
  fontWeight: 700,
  letterSpacing: "-0.03em",
  lineHeight: 1,
};

const nav = {
  display: "flex",
  alignItems: "center",
  gap: "18px",
  flexWrap: "wrap",
};

const navLink = {
  textDecoration: "none",
  color: "#CBD5E1",
  fontWeight: 600,
  fontSize: "12px",
  padding: "9px 0",
  borderRadius: "999px",
  transition: "all 0.2s ease",
  whiteSpace: "nowrap",
};

const navLinkActive = {
  color: "#FFFFFF",
  padding: "9px 14px",
  background: "rgba(99, 91, 255, 0.16)",
  boxShadow: "inset 0 0 0 1px rgba(99, 91, 255, 0.24)",
};

const actions = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
};

const actionRail = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  flexWrap: "wrap",
};

const controlGroupPrimary = {
  display: "flex",
  alignItems: "center",
  position: "relative",
};

const controlGroupProfile = {
  display: "flex",
  alignItems: "center",
  position: "relative",
};

const profileMenuWrap = {
  position: "relative",
};

const segmentedControl = {
  display: "inline-flex",
  alignItems: "center",
  padding: "3px",
  borderRadius: "999px",
  background: "rgba(255, 255, 255, 0.06)",
  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
};

const segmentButton = {
  minHeight: "30px",
  minWidth: "66px",
  padding: "0 12px",
  border: "none",
  borderRadius: "999px",
  background: "transparent",
  color: "#9CA3AF",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
  transition: "all 0.2s ease",
};

const segmentButtonActive = {
  background: "#635BFF",
  color: "#FFFFFF",
  boxShadow: "0 8px 20px rgba(99, 91, 255, 0.28)",
};



const cartButton = {
  textDecoration: "none",
  minHeight: "36px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  gap: "8px",
  borderRadius: "999px",
  border: "1px solid rgba(255,255,255,0.1)",
  background: "rgba(255, 255, 255, 0.05)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  whiteSpace: "nowrap",
};

const cartBadge = {
  minWidth: "22px",
  height: "22px",
  padding: "0 6px",
  borderRadius: "999px",
  background: "#FFFFFF",
  color: "#4338CA",
  fontSize: "12px",
  fontWeight: 900,
  display: "grid",
  placeItems: "center",
};

const userChipButton = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  minHeight: "36px",
  padding: "4px 18px 4px 4px",
  borderRadius: "999px",
  background: "rgba(255, 255, 255, 0.06)",
  boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)",
  border: "none",
  cursor: "pointer",
};

const walletChip = {
  display: "flex",
  alignItems: "center",
  gap: "16px",
  minHeight: "36px",
  padding: "0 18px",
  borderRadius: "999px",
  background: "rgba(20, 184, 166, 0.08)",
  border: "1px solid rgba(20, 184, 166, 0.15)",
};

const walletInfo = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
};

const walletInfoDivider = {
  borderLeft: "1px solid rgba(20, 184, 166, 0.2)",
  paddingLeft: "16px",
  height: "24px",
  display: "flex",
  alignItems: "center",
};

const walletLabel = {
  color: "#94A3B8",
  fontSize: "9px",
  fontWeight: 800,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  lineHeight: 1,
  marginBottom: "2px",
};

const walletAmount = {
  color: "#0D9488",
  fontWeight: 800,
  fontSize: "12px",
  lineHeight: 1,
};

const walletAmountPending = {
  color: "#F59E0B",
  fontWeight: 800,
  fontSize: "12px",
  lineHeight: 1,
};

const avatar = {
  width: "26px",
  height: "26px",
  borderRadius: "999px",
  display: "grid",
  placeItems: "center",
  background: "linear-gradient(135deg, #635BFF, #14B8A6)",
  color: "#FFFFFF",
  fontWeight: 900,
  fontSize: "12px",
  flexShrink: 0,
};

const userName = {
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  lineHeight: 1.1,
  whiteSpace: "nowrap",
  maxWidth: "88px",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

const chevron = {
  color: "#9CA3AF",
  fontSize: "12px",
  fontWeight: 900,
};

const profileDropdown = {
  position: "absolute",
  top: "calc(100% + 12px)",
  right: 0,
  minWidth: "220px",
  borderRadius: "20px",
  background: "#FFFFFF",
  border: "1px solid rgba(15, 23, 42, 0.08)",
  boxShadow: "0 24px 48px rgba(15, 23, 42, 0.18)",
  padding: "10px",
  display: "grid",
  gap: "4px",
  zIndex: 120,
};

const dropdownLink = {
  textDecoration: "none",
  minHeight: "40px",
  padding: "0 14px",
  borderRadius: "14px",
  display: "flex",
  alignItems: "center",
  color: "#111827",
  fontWeight: 700,
  fontSize: "12px",
  background: "transparent",
};

const dropdownLogoutButton = {
  minHeight: "40px",
  padding: "0 14px",
  borderRadius: "14px",
  border: "none",
  background: "#FFF1F2",
  color: "#DC2626",
  fontWeight: 800,
  fontSize: "12px",
  textAlign: "left",
  cursor: "pointer",
};

const ghostButton = {
  textDecoration: "none",
  minHeight: "36px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "999px",
  border: "1px solid rgba(255,255,255,0.12)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  background: "rgba(255, 255, 255, 0.04)",
};

const primaryButton = {
  textDecoration: "none",
  minHeight: "36px",
  padding: "0 18px",
  display: "inline-flex",
  alignItems: "center",
  borderRadius: "999px",
  background: "linear-gradient(135deg, #635BFF, #3B82F6)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  boxShadow: "0 8px 16px rgba(99, 91, 255, 0.24)",
};

const menuButton = {
  minHeight: "36px",
  padding: "0 18px",
  borderRadius: "999px",
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255, 255, 255, 0.04)",
  color: "#FFFFFF",
  fontWeight: 800,
  fontSize: "12px",
  cursor: "pointer",
};

export default AppHeader;
