const BASE = "http://localhost:5000/api";
let access = null;
const R = "mk_refresh";
const A = "mk_access";

export const session = {
  set({ accessToken, refreshToken }) {
    access = accessToken;
    localStorage.setItem(R, refreshToken);
    localStorage.setItem(A, accessToken);
  },
  clear() {
    access = null;
    localStorage.removeItem(R);
    localStorage.removeItem(A);
  },
  get hasRefresh() { return !!localStorage.getItem(R); },
  get refresh() { return localStorage.getItem(R); },
  get access() { return access || localStorage.getItem(A); },
};

export class ApiErr extends Error {
  constructor(status, body) {
    super(body?.message || body?.details?.[0]?.message || "Request failed");
    this.status = status;
    this.code = body?.code;
  }
}

export async function api(path, { method = "GET", body, form, headers = {}, raw = false } = {}) {
  const token = session.access;
  const opts = {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: form || (body ? JSON.stringify(body) : undefined),
  };

  let r = await fetch(BASE + path, opts);
  if (raw && r.ok) return r;

  const data = r.status === 204 ? null : await r.json().catch(() => null);
  if (!r.ok) throw new ApiErr(r.status, data);
  return data;
}

export const money = (m) => `ETB ${Number(m || 0).toLocaleString("en-US", { maximumFractionDigits: 2 })}`;

export const homeFor = (role) => ({
  CUSTOMER: "/shop",
  MERCHANT: "/merchant",
  DRIVER: "/driver",
  ADMIN: "/admin",
}[String(role).toUpperCase()] || "/shop");