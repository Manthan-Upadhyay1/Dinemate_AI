import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { authApi } from "../services/authApi";

const AuthContext = createContext(null);

const TOKEN_KEY = "dinemate-token";
const USER_KEY = "dinemate-user";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
  });
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const isAuthenticated = Boolean(token && user);

  /** Persist token + user to localStorage */
  const persist = useCallback((tok, usr) => {
    setToken(tok);
    setUser(usr);
    if (tok) {
      localStorage.setItem(TOKEN_KEY, tok);
      localStorage.setItem(USER_KEY, JSON.stringify(usr));
    } else {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  }, []);

  /** Sign up a new user */
  const register = useCallback(async (username, email, password) => {
    setLoading(true);
    setAuthError("");
    try {
      const { token: tok, user: usr } = await authApi.register(username, email, password);
      persist(tok, usr);
      return usr;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [persist]);

  /** Log in an existing user */
  const login = useCallback(async (username, password) => {
    setLoading(true);
    setAuthError("");
    try {
      const { token: tok, user: usr } = await authApi.login(username, password);
      persist(tok, usr);
      return usr;
    } catch (err) {
      setAuthError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [persist]);

  /** Log out */
  const logout = useCallback(() => {
    persist(null, null);
  }, [persist]);

  /** Re-fetch the user when the token already exists on mount */
  useEffect(() => {
    if (!token) return;
    authApi.getMe(token).catch(() => persist(null, null)); // token expired → clear
  }, [token, persist]);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, loading, authError, register, login, logout, setAuthError }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
