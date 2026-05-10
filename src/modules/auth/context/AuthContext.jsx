import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  googleIdentityRequest,
  googleLoginRequest,
  loginRequest,
  meRequest,
  requestOtp as requestOtpApi,
  signupRequest,
  verifyOtp as verifyOtpApi,
} from "../services/authApi";
import {
  clearAuthSession,
  loadAuthSession,
  saveAuthSession,
} from "../services/authStorage";
import { getWalletBalance } from "../../shared/services/walletApi";

const AuthContext = createContext(null);

function normalizeMode(mode, user) {
  if (user?.role === "admin") return "admin";
  return mode === "seller" ? "seller" : "buyer";
}

function normalizeUser(user) {
  if (!user) return null;

  return {
    ...user,
    fullName: user.fullName || user.full_name,
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => loadAuthSession());
  const [loading, setLoading] = useState(true);
  const [walletBalance, setWalletBalance] = useState({
    available: 0,
    pending: 0,
    held: 0
  });
  const user = session?.user || null;
  const activeMode = normalizeMode(session?.activeMode, user);

  useEffect(() => {
    const restoreSession = async () => {
      if (!session?.token) {
        setLoading(false);
        return;
      }

      try {
        const res = await meRequest();
        const nextSession = {
          token: session.token,
          user: normalizeUser(res.data),
          activeMode: normalizeMode(session?.activeMode, res.data),
        };
        
        try {
          const walletRes = await getWalletBalance(session.token);
          setWalletBalance({
            available: walletRes.available_balance || 0,
            pending: walletRes.pending_balance || 0,
            held: walletRes.held_balance || 0
          });
        } catch (walletErr) {
          console.error("Failed to load wallet balance", walletErr);
        }

        setSession(nextSession);
        saveAuthSession(nextSession);
      } catch (error) {
        console.error("Failed to restore auth session", error);
        setSession(null);
        setWalletBalance({ available: 0, pending: 0, held: 0 });
        clearAuthSession();
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  const value = useMemo(() => ({
    user,
    activeMode,
    loading,
    isAuthenticated: Boolean(user),
    canSwitchModes: Boolean(user && user.role !== "admin"),
    switchMode: (mode) => {
      if (!user || user.role === "admin") return;
      const nextSession = {
        ...(session || {}),
        user,
        token: session?.token,
        activeMode: normalizeMode(mode, user),
      };
      setSession(nextSession);
      saveAuthSession(nextSession);
    },
    login: async ({ email, password }) => {
      const res = await loginRequest({ email, password });
      const nextSession = {
        token: res.data.access_token,
        user: normalizeUser(res.data.user),
        activeMode: normalizeMode(session?.activeMode, res.data.user),
      };
      
      try {
        const walletRes = await getWalletBalance(nextSession.token);
        setWalletBalance({
          available: walletRes.available_balance || 0,
          pending: walletRes.pending_balance || 0,
          held: walletRes.held_balance || 0
        });
      } catch (walletErr) {
        console.error("Failed to load wallet balance during login", walletErr);
      }

      setSession(nextSession);
      saveAuthSession(nextSession);
      return nextSession.user;
    },
    signup: async ({ email, phoneNumber, password, role = "buyer", fullName, googleSub }) => {
      const res = await signupRequest({
        email,
        password,
        role,
        full_name: fullName,
        phone_number: phoneNumber,
        google_sub: googleSub || null,
      });
      const nextSession = {
        token: res.data.access_token,
        user: normalizeUser(res.data.user),
        activeMode: normalizeMode(session?.activeMode, res.data.user),
      };
      
      try {
        const walletRes = await getWalletBalance(nextSession.token);
        setWalletBalance({
          available: walletRes.available_balance || 0,
          pending: walletRes.pending_balance || 0,
          held: walletRes.held_balance || 0
        });
      } catch (walletErr) {
        console.error("Failed to load wallet balance during signup", walletErr);
      }

      setSession(nextSession);
      saveAuthSession(nextSession);
      return nextSession.user;
    },
    requestOtp: async ({ channel, target, purpose = "signup" }) => {
      const res = await requestOtpApi({ channel, target, purpose });
      return res.data;
    },
    verifyOtp: async ({ channel, target, code, purpose = "signup" }) => {
      const res = await verifyOtpApi({ channel, target, code, purpose });
      return res.data;
    },
    getGoogleIdentity: async (credential) => {
      const res = await googleIdentityRequest({ credential });
      return res.data;
    },
    googleLogin: async (credential) => {
      const res = await googleLoginRequest({ credential });
      const nextSession = {
        token: res.data.access_token,
        user: normalizeUser(res.data.user),
        activeMode: normalizeMode(session?.activeMode, res.data.user),
      };
      
      try {
        const walletRes = await getWalletBalance(nextSession.token);
        setWalletBalance({
          available: walletRes.available_balance || 0,
          pending: walletRes.pending_balance || 0,
          held: walletRes.held_balance || 0
        });
      } catch (walletErr) {
        console.error("Failed to load wallet balance during google login", walletErr);
      }

      setSession(nextSession);
      saveAuthSession(nextSession);
      return nextSession.user;
    },
    logout: () => {
      setSession(null);
      setWalletBalance({ available: 0, pending: 0, held: 0 });
      clearAuthSession();
    },
    walletBalance,
  }), [user, activeMode, loading, session, walletBalance]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
}
