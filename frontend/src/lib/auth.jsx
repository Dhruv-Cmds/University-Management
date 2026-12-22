import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { request } from "./api";

const TOKEN_KEY = "ums_access_token";
const EMAIL_KEY = "ums_email";
const AuthContext = createContext(null);

function readToken(token) {
  try {
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const claims = JSON.parse(atob(payload));
    return claims.exp * 1000 > Date.now() ? claims : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem(TOKEN_KEY);
    return saved && readToken(saved) ? saved : null;
  });
  const [notice, setNotice] = useState("");

  const logout = useCallback((message = "") => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(EMAIL_KEY);
    setNotice(message);
    setToken(null);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await request("/admin/login", { method: "POST", body: { email, password } });
    localStorage.setItem(TOKEN_KEY, data.access_token);
    localStorage.setItem(EMAIL_KEY, email);
    setNotice("");
    setToken(data.access_token);
  }, []);

  const signup = useCallback(
    (account) => request("/admin/signup", { method: "POST", body: account }),
    [],
  );

  // Request with the current token; a rejected token ends the session.
  const authed = useCallback(
    async (path, options) => {
      try {
        return await request(path, { ...options, token });
      } catch (error) {
        if (error.status === 401) {
          logout(
            error.message === "Token expired"
              ? "Your session expired. Sign in again to continue."
              : `The server didn't accept your session (${error.message}). Sign in again.`,
          );
        }
        throw error;
      }
    },
    [token, logout],
  );

  const value = useMemo(
    () => ({
      token,
      notice,
      role: token ? readToken(token)?.role : null,
      email: token ? localStorage.getItem(EMAIL_KEY) : null,
      login,
      signup,
      logout,
      authed,
    }),
    [token, notice, login, signup, logout, authed],
  );

  return <AuthContext value={value}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
