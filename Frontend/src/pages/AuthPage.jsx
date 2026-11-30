import { useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MerkatoAuth from "./MerkatoAuth.jsx";
import { api, homeFor } from "../api.js";
import { useAuth } from "../auth.jsx";

const ROLES = [
  ["customer", "Shop"],
  ["merchant", "Sell"],
  ["driver", "Deliver"],
];

export default function AuthPage({ initial = "login" }) {
  const nav = useNavigate();
  const { signIn } = useAuth();
  const [sp] = useSearchParams();
  const [role, setRole] = useState(
    ROLES.some((r) => r[0] === sp.get("role")) ? sp.get("role") : "customer"
  );
  const [mode, setMode] = useState(initial);
  const roleRef = useRef(role);
  roleRef.current = role;
  const loggedIn = useRef(null);

  const adapter = useMemo(() => ({
    async login(v) {
      const d = await api("/auth/login", {
        method: "POST",
        body: { phone: v.id, password: v.password },
      });
      const user = await signIn(d);
      loggedIn.current = user;
    },

    async register(v) {
      const endpoint =
        roleRef.current === "driver" ? "/auth/register/driver"
        : roleRef.current === "merchant" ? "/auth/register/merchant"
        : "/auth/register";

      const d = await api(endpoint, {
        method: "POST",
        body: {
          phone: v.phone,
          email: v.email || undefined,
          password: v.password,
        },
      });
      const user = await signIn(d);
      loggedIn.current = user;
    },

    async sendCode() {
      throw new Error("Password reset is coming soon. Please contact support.");
    },
    async verify() {
      throw new Error("OTP verification is not available yet.");
    },
    async resend() {
      throw new Error("Not available yet.");
    },
    async google() {
      window.alert("Google sign-in will be available soon.");
    },
  }), [signIn]);

  const onSuccess = (v) => {
    if (v?.google) return;
    if (loggedIn.current) {
      nav(homeFor(loggedIn.current.role));
    }
  };

  return (
    <>
      {mode === "register" && (
        <div className="role-pick" role="radiogroup" aria-label="Join as">
          <small>Join as</small>
          {ROLES.map(([k, label]) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={role === k}
              className={role === k ? "on" : ""}
              onClick={() => setRole(k)}
            >
              {label}
            </button>
          ))}
        </div>
      )}
      <MerkatoAuth
        initial={initial}
        api={adapter}
        onSuccess={onSuccess}
        onModeChange={setMode}
      />
    </>
  );
}