import { createContext, useContext, useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { api, session, homeFor } from "./api.js";

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  const load = async () => {
    const data = await api("/auth/me");
    setUser(data.user);
    return data.user;
  };

  useEffect(() => {
    (async () => {
      if (session.hasRefresh) {
        try { await load(); } catch { session.clear(); }
      }
      setReady(true);
    })();
  }, []);

  const signIn = async (tokens) => {
    session.set(tokens);
    return await load();
  };

  const signOut = async () => {
    session.clear();
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <Ctx.Provider value={{ user, ready, signIn, signOut, reload: load }}>
      {children}
    </Ctx.Provider>
  );
}

export function RequireRole({ roles, children }) {
  const { user, ready } = useAuth();
  if (!ready) return <p className="muted pad">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.map((r) => r.toUpperCase()).includes(user.role)) {
    return <Navigate to={homeFor(user.role)} replace />;
  }
  return children;
}