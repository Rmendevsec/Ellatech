// src/pages/AuthPage.jsx
import { useMemo, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import MerkatoAuth from "./MerkatoAuth.jsx";
import { api, homeFor } from "../api.js";
import { useAuth } from "../auth.jsx";

const ROLES = [
  ["customer", "🛍 Shop"],
  ["merchant", "🏪 Sell"],
  ["driver", "🚗 Deliver"],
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

    // Called after step 1 (basic info) to check if phone exists
    async checkPhone(phone) {
      try {
        await api("/auth/register", {
          method: "POST",
          body: { phone, password: "x", email: undefined },
        });
        return "unexpected";
      } catch (e) {
        if (e.status === 400 && e.message.toLowerCase().includes("already")) {
          return "exists";
        }
        return "ok";
      }
    },

    async register(v) {
      // Map the wizard data to your backend endpoints
      const endpoint =
        roleRef.current === "driver" ? "/auth/register/driver"
        : roleRef.current === "merchant" ? "/auth/register/merchant"
        : "/auth/register";

      // 1. Create user (gets JWT immediately)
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

      // 2. Upload KYC (only for driver/merchant)
      if (roleRef.current !== "customer" && v.nationalId) {
        const fd = new FormData();
        fd.append("fullName", v.name);
        fd.append("nationalIdNumber", v.nationalId);
        fd.append("emergencyContactName", v.emergencyName || "N/A");
        fd.append("emergencyContactPhone", v.emergencyPhone || "+251900000000");
        fd.append("emergencyContactAddress", v.emergencyAddress || "Addis Ababa");
        if (v.nationalIdImage) fd.append("nationalIdImage", v.nationalIdImage);
        if (v.drivingLicenseImage) fd.append("drivingLicenseImage", v.drivingLicenseImage);
        if (v.tradeLicenseImage) fd.append("tradeLicenseImage", v.tradeLicenseImage);
        if (v.tinNumber) fd.append("tinNumber", v.tinNumber);
        if (v.storeName) fd.append("storeAddress", v.storeAddress || "Addis Ababa");

        try {
          await api("/kyc/submit", { method: "POST", form: fd });
        } catch (e) {
          console.error("KYC upload failed:", e);
          // Don't block registration — user can upload later from dashboard
        }
      }

      // 3. For drivers, add vehicle if provided
      if (roleRef.current === "driver" && v.plateNumber) {
        try {
          await api("/vehicles/add", {
            method: "POST",
            body: {
              type: v.vehicleType || "MOTORCYCLE",
              plateNumber: v.plateNumber,
              make: v.make || "Unknown",
              model: v.model || "Unknown",
              year: parseInt(v.year || "2020", 10),
            },
          });
        } catch (e) {
          console.error("Vehicle add failed:", e);
        }
      }
    },

    async sendCode() {
      throw new Error("Password reset is coming soon. Please contact support.");
    },
    async verify() {
      throw new Error("OTP is not available yet.");
    },
    async resend() {
      throw new Error("Not available yet.");
    },
    async google() {
      window.alert("Google sign-in will be available soon.");
    },
  }), [signIn]);

  const onSuccess = () => {
    if (loggedIn.current) {
      nav(homeFor(loggedIn.current.role), { replace: true });
    }
  };

  return (
    <>
      {mode === "register" && (
        <div className="role-pick">
          <small>Join as</small>
          {ROLES.map(([k, label]) => (
            <button
              key={k}
              type="button"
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