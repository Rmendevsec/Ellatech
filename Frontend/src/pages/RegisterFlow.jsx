// src/pages/RegisterFlow.jsx
import { useState } from "react";

const RULES = {
  name: (v) => (v.trim().length >= 2 ? "" : "Please enter your full name"),
  phone: (v) =>
    /^(\+?251|0)?9\d{8}$/.test(v.replace(/[\s-]/g, ""))
      ? ""
      : "Use a valid Ethiopian number (+251 9XX XXX XXX)",
  email: (v) =>
    !v ? "" : /^\S+@\S+\.\S+$/.test(v) ? "" : "Enter a valid email",
  password: (v) => (v.length >= 8 ? "" : "Use at least 8 characters"),
  nationalId: (v) => (v.trim().length >= 5 ? "" : "Enter your National ID number"),
  emergencyName: (v) => (v.trim().length >= 2 ? "" : "Enter emergency contact name"),
  emergencyPhone: (v) =>
    /^(\+?251|0)?9\d{8}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter a valid phone",
  emergencyAddress: (v) => (v.trim().length >= 3 ? "" : "Enter address"),
  plateNumber: (v) => (v.trim().length >= 3 ? "" : "Enter plate number"),
  make: (v) => (v.trim().length >= 2 ? "" : "Enter make"),
  model: (v) => (v.trim().length >= 1 ? "" : "Enter model"),
  year: (v) => (/^\d{4}$/.test(v) && Number(v) >= 1990 ? "" : "Enter a valid year"),
  tinNumber: (v) => (v.trim().length >= 5 ? "" : "Enter TIN number"),
  storeName: (v) => (v.trim().length >= 2 ? "" : "Enter store name"),
  storeAddress: (v) => (v.trim().length >= 3 ? "" : "Enter store address"),
};

export default function RegisterFlow({ api, go, onSuccess, role = "customer" }) {
  const isCustomer = role === "customer";
  const totalSteps = isCustomer ? 2 : 3;

  const [step, setStep] = useState(1);
  const [state, setState] = useState("idle");
  const [shake, setShake] = useState(false);
  const [apiErr, setApiErr] = useState("");
  const [phoneCheck, setPhoneCheck] = useState(""); // "", "checking", "exists", "ok"

  const [vals, setVals] = useState({
    name: "", phone: "", email: "", password: "",
    nationalId: "", emergencyName: "", emergencyPhone: "", emergencyAddress: "",
    vehicleType: "MOTORCYCLE", plateNumber: "", make: "", model: "", year: "",
    storeName: "", tinNumber: "", storeAddress: "",
  });
  const [files, setFiles] = useState({
    nationalIdImage: null,
    drivingLicenseImage: null,
    tradeLicenseImage: null,
  });
  const [errs, setErrs] = useState({});

  const setV = (k, v) => setVals((s) => ({ ...s, [k]: v }));
  const setF = (k, v) => setFiles((s) => ({ ...s, [k]: v }));

  // Check phone availability when user leaves the phone field
  const checkPhone = async () => {
    if (RULES.phone(vals.phone)) return;
    setPhoneCheck("checking");
    try {
      const result = await api.checkPhone(vals.phone);
      setPhoneCheck(result === "exists" ? "exists" : "ok");
    } catch {
      setPhoneCheck("ok");
    }
  };

  const shakeForm = () => { setShake(true); setTimeout(() => setShake(false), 500); };

  // --- Step 1: Account basics ---
  const goStep2 = (e) => {
    e.preventDefault();
    setApiErr("");
    if (phoneCheck === "exists") {
      setApiErr("This phone number is already registered. Please log in instead.");
      shakeForm();
      return;
    }
    const newErrs = {
      name: RULES.name(vals.name),
      phone: RULES.phone(vals.phone),
      email: RULES.email(vals.email),
      password: RULES.password(vals.password),
    };
    setErrs(newErrs);
    if (Object.values(newErrs).some(Boolean)) { shakeForm(); return; }
    setStep(2);
  };

  // --- Step 2: KYC info ---
  const goStep3OrFinish = async (e) => {
    e.preventDefault();
    setApiErr("");
    const newErrs = {
      nationalId: RULES.nationalId(vals.nationalId),
      emergencyName: RULES.emergencyName(vals.emergencyName),
      emergencyPhone: RULES.emergencyPhone(vals.emergencyPhone),
      emergencyAddress: RULES.emergencyAddress(vals.emergencyAddress),
      nationalIdImage: !files.nationalIdImage ? "Upload your National ID" : "",
    };
    if (role === "driver") newErrs.drivingLicenseImage = !files.drivingLicenseImage ? "Upload driving license" : "";
    if (role === "merchant") newErrs.tradeLicenseImage = !files.tradeLicenseImage ? "Upload trade license" : "";
    setErrs(newErrs);
    if (Object.values(newErrs).some(Boolean)) { shakeForm(); return; }

    if (isCustomer) {
      await submitAll();
    } else {
      setStep(3);
    }
  };

  // --- Step 3: Role-specific ---
  const finish = async (e) => {
    e.preventDefault();
    setApiErr("");
    const newErrs = {};
    if (role === "driver") {
      newErrs.plateNumber = RULES.plateNumber(vals.plateNumber);
      newErrs.make = RULES.make(vals.make);
      newErrs.model = RULES.model(vals.model);
      newErrs.year = RULES.year(vals.year);
    }
    if (role === "merchant") {
      newErrs.storeName = RULES.storeName(vals.storeName);
      newErrs.tinNumber = RULES.tinNumber(vals.tinNumber);
      newErrs.storeAddress = RULES.storeAddress(vals.storeAddress);
    }
    setErrs(newErrs);
    if (Object.values(newErrs).some(Boolean)) { shakeForm(); return; }
    await submitAll();
  };

  const submitAll = async () => {
    setState("loading");
    setApiErr("");
    try {
      await api.register({
        ...vals,
        ...files,
        role,
      });
      setState("done");
      setTimeout(() => onSuccess(), 1200);
    } catch (err) {
      setState("idle");
      setApiErr(err.message || "Registration failed. Please try again.");
      shakeForm();
    }
  };

  return (
    <div className={shake ? "shake" : ""}>
      {/* Wizard dots */}
      <div className="wizard-dots rise" style={{ "--i": 0 }}>
        {Array.from({ length: totalSteps }, (_, i) => i + 1).map((n) => (
          <span key={n} className={step === n ? "on" : step > n ? "done" : ""} />
        ))}
      </div>

      {/* STEP 1 — Basic Info */}
      {step === 1 && (
        <form onSubmit={goStep2} noValidate>
          <div className="field rise" style={{ "--i": 2 }}>
            <label>Full name</label>
            <div className={`inp ${errs.name ? "bad" : ""}`}>
              <input
                value={vals.name}
                onChange={(e) => setV("name", e.target.value)}
                onBlur={() => setErrs({ ...errs, name: RULES.name(vals.name) })}
                placeholder="Enter your full name"
                autoComplete="name"
              />
            </div>
            {errs.name && <p className="err">{errs.name}</p>}
          </div>

          <div className="field rise" style={{ "--i": 3 }}>
            <label>Phone number</label>
            <div className={`inp ${errs.phone || phoneCheck === "exists" ? "bad" : ""}`}>
              <input
                value={vals.phone}
                onChange={(e) => { setV("phone", e.target.value); setPhoneCheck(""); }}
                onBlur={() => { setErrs({ ...errs, phone: RULES.phone(vals.phone) }); checkPhone(); }}
                placeholder="+251 9XX XXX XXX"
                autoComplete="tel"
              />
            </div>
            {errs.phone && <p className="err">{errs.phone}</p>}
            {phoneCheck === "checking" && <p className="err" style={{ color: "#666" }}>Checking availability...</p>}
            {phoneCheck === "exists" && <p className="err">❌ This phone number is already registered</p>}
            {phoneCheck === "ok" && <p className="err" style={{ color: "#12b76a" }}>✓ Available</p>}
          </div>

          <div className="grid2 rise" style={{ "--i": 4 }}>
            <div className="field">
              <label>Password</label>
              <div className={`inp ${errs.password ? "bad" : ""}`}>
                <input
                  type="password"
                  value={vals.password}
                  onChange={(e) => setV("password", e.target.value)}
                  onBlur={() => setErrs({ ...errs, password: RULES.password(vals.password) })}
                  placeholder="Min 8 characters"
                  autoComplete="new-password"
                />
              </div>
              {errs.password && <p className="err">{errs.password}</p>}
            </div>
            <div className="field">
              <label>Email (optional)</label>
              <div className={`inp ${errs.email ? "bad" : ""}`}>
                <input
                  type="email"
                  value={vals.email}
                  onChange={(e) => setV("email", e.target.value)}
                  onBlur={() => setErrs({ ...errs, email: RULES.email(vals.email) })}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {errs.email && <p className="err">{errs.email}</p>}
            </div>
          </div>

          {apiErr && <p className="err form-err">{apiErr}</p>}

          <div className="rise" style={{ "--i": 6, marginTop: 34 }}>
            <button type="submit" className="cta" disabled={phoneCheck === "exists"}>
              Next →
            </button>
          </div>

          <p className="switch rise" style={{ "--i": 10 }}>
            Already have an account? <button type="button" onClick={() => go("login")}>Login</button>
          </p>
        </form>
      )}

      {/* STEP 2 — KYC Documents */}
      {step === 2 && (
        <form onSubmit={goStep3OrFinish} noValidate>
          <div className="field rise" style={{ "--i": 1 }}>
            <label>National ID number</label>
            <div className={`inp ${errs.nationalId ? "bad" : ""}`}>
              <input
                value={vals.nationalId}
                onChange={(e) => setV("nationalId", e.target.value)}
                onBlur={() => setErrs({ ...errs, nationalId: RULES.nationalId(vals.nationalId) })}
                placeholder="Enter your ID number"
              />
            </div>
            {errs.nationalId && <p className="err">{errs.nationalId}</p>}
          </div>

          <FileUpload
            label="National ID image"
            file={files.nationalIdImage}
            onChange={(f) => { setF("nationalIdImage", f); setErrs({ ...errs, nationalIdImage: "" }); }}
            error={errs.nationalIdImage}
            i={2}
          />

          {role === "driver" && (
            <FileUpload
              label="Driving license"
              file={files.drivingLicenseImage}
              onChange={(f) => { setF("drivingLicenseImage", f); setErrs({ ...errs, drivingLicenseImage: "" }); }}
              error={errs.drivingLicenseImage}
              i={3}
            />
          )}
          {role === "merchant" && (
            <FileUpload
              label="Trade license"
              file={files.tradeLicenseImage}
              onChange={(f) => { setF("tradeLicenseImage", f); setErrs({ ...errs, tradeLicenseImage: "" }); }}
              error={errs.tradeLicenseImage}
              i={3}
            />
          )}

          <div className="grid2 rise" style={{ "--i": 4, marginTop: 8 }}>
            <div className="field">
              <label>Emergency contact name</label>
              <div className={`inp ${errs.emergencyName ? "bad" : ""}`}>
                <input
                  value={vals.emergencyName}
                  onChange={(e) => setV("emergencyName", e.target.value)}
                  onBlur={() => setErrs({ ...errs, emergencyName: RULES.emergencyName(vals.emergencyName) })}
                  placeholder="Contact name"
                />
              </div>
              {errs.emergencyName && <p className="err">{errs.emergencyName}</p>}
            </div>
            <div className="field">
              <label>Emergency phone</label>
              <div className={`inp ${errs.emergencyPhone ? "bad" : ""}`}>
                <input
                  value={vals.emergencyPhone}
                  onChange={(e) => setV("emergencyPhone", e.target.value)}
                  onBlur={() => setErrs({ ...errs, emergencyPhone: RULES.emergencyPhone(vals.emergencyPhone) })}
                  placeholder="+251..."
                />
              </div>
              {errs.emergencyPhone && <p className="err">{errs.emergencyPhone}</p>}
            </div>
          </div>

          <div className="field rise" style={{ "--i": 5 }}>
            <label>Emergency address</label>
            <div className={`inp ${errs.emergencyAddress ? "bad" : ""}`}>
              <input
                value={vals.emergencyAddress}
                onChange={(e) => setV("emergencyAddress", e.target.value)}
                onBlur={() => setErrs({ ...errs, emergencyAddress: RULES.emergencyAddress(vals.emergencyAddress) })}
                placeholder="Address"
              />
            </div>
            {errs.emergencyAddress && <p className="err">{errs.emergencyAddress}</p>}
          </div>

          {apiErr && <p className="err form-err">{apiErr}</p>}

          <div className="rise" style={{ "--i": 6, marginTop: 34, display: "flex", gap: 12 }}>
            <button
              type="button"
              className="cta"
              style={{ flex: 1, background: "#fff", color: "var(--o)", border: "1.5px solid var(--o)", boxShadow: "none" }}
              onClick={() => setStep(1)}
            >
              ← Back
            </button>
            <button type="submit" className="cta" style={{ flex: 2 }} disabled={state !== "idle"}>
              {state === "loading" ? <i className="spin" /> : isCustomer ? "Create Account" : "Next →"}
            </button>
          </div>
        </form>
      )}

      {/* STEP 3 — Role Specific */}
      {step === 3 && (
        <form onSubmit={finish} noValidate>
          {role === "driver" && (
            <>
              <div className="field rise" style={{ "--i": 1 }}>
                <label>Vehicle type</label>
                <div className="inp">
                  <select
                    value={vals.vehicleType}
                    onChange={(e) => setV("vehicleType", e.target.value)}
                    style={{ width: "100%", height: 48, borderRadius: 10, border: "none", background: "#f4f4f2", padding: "0 16px", fontSize: 14, outline: "none" }}
                  >
                    <option value="BICYCLE">Bicycle</option>
                    <option value="MOTORCYCLE">Motorcycle</option>
                    <option value="CAR">Car</option>
                    <option value="TRUCK">Truck</option>
                  </select>
                </div>
              </div>
              <div className="grid2 rise" style={{ "--i": 2 }}>
                <FieldInput label="Plate number" value={vals.plateNumber} onChange={(v) => setV("plateNumber", v)} onBlur={() => setErrs({ ...errs, plateNumber: RULES.plateNumber(vals.plateNumber) })} error={errs.plateNumber} placeholder="AA-12345" />
                <FieldInput label="Make" value={vals.make} onChange={(v) => setV("make", v)} onBlur={() => setErrs({ ...errs, make: RULES.make(vals.make) })} error={errs.make} placeholder="Toyota" />
                <FieldInput label="Model" value={vals.model} onChange={(v) => setV("model", v)} onBlur={() => setErrs({ ...errs, model: RULES.model(vals.model) })} error={errs.model} placeholder="Corolla" />
                <FieldInput label="Year" value={vals.year} onChange={(v) => setV("year", v)} onBlur={() => setErrs({ ...errs, year: RULES.year(vals.year) })} error={errs.year} placeholder="2020" />
              </div>
            </>
          )}
          {role === "merchant" && (
            <>
              <FieldInput label="Store name" value={vals.storeName} onChange={(v) => setV("storeName", v)} onBlur={() => setErrs({ ...errs, storeName: RULES.storeName(vals.storeName) })} error={errs.storeName} placeholder="My Store" i={1} />
              <FieldInput label="TIN number" value={vals.tinNumber} onChange={(v) => setV("tinNumber", v)} onBlur={() => setErrs({ ...errs, tinNumber: RULES.tinNumber(vals.tinNumber) })} error={errs.tinNumber} placeholder="1234567890" i={2} />
              <FieldInput label="Store address" value={vals.storeAddress} onChange={(v) => setV("storeAddress", v)} onBlur={() => setErrs({ ...errs, storeAddress: RULES.storeAddress(vals.storeAddress) })} error={errs.storeAddress} placeholder="Bole, Addis Ababa" i={3} />
            </>
          )}

          {apiErr && <p className="err form-err">{apiErr}</p>}

          <div className="rise" style={{ "--i": 7, marginTop: 34, display: "flex", gap: 12 }}>
            <button
              type="button"
              className="cta"
              style={{ flex: 1, background: "#fff", color: "var(--o)", border: "1.5px solid var(--o)", boxShadow: "none" }}
              onClick={() => setStep(2)}
            >
              ← Back
            </button>
            <button type="submit" className="cta" style={{ flex: 2 }} disabled={state !== "idle"}>
              {state === "loading" ? <i className="spin" /> : state === "done" ? "✓ Done!" : "Finish"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

/* ---------- Small helpers ---------- */

function FieldInput({ label, value, onChange, onBlur, error, placeholder, i = 0 }) {
  return (
    <div className="field rise" style={{ "--i": i }}>
      <label>{label}</label>
      <div className={`inp ${error ? "bad" : ""}`}>
        <input value={value} onChange={(e) => onChange(e.target.value)} onBlur={onBlur} placeholder={placeholder} />
      </div>
      {error && <p className="err">{error}</p>}
    </div>
  );
}

function FileUpload({ label, file, onChange, error, i = 0 }) {
  return (
    <div className="field rise" style={{ "--i": i }}>
      <label>{label}</label>
      <label className={`file-drop ${error ? "bad" : ""} ${file ? "has-file" : ""}`}>
        <input type="file" accept="image/*" onChange={(e) => onChange(e.target.files?.[0] || null)} hidden />
        {file ? (
          <div className="file-preview">
            <div className="file-icon">📎</div>
            <div className="file-meta">
              <b>{file.name}</b>
              <small>Click to change</small>
            </div>
            <span className="file-check">✓</span>
          </div>
        ) : (
          <div className="file-empty">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M12 16V4M7 9l5-5 5 5M4 20h16" />
            </svg>
            <span>Click to upload an image</span>
            <small>JPG, PNG · max 5MB</small>
          </div>
        )}
      </label>
      {error && <p className="err">{error}</p>}
    </div>
  );
}