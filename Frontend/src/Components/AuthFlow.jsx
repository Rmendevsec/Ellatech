import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Logo } from "./AuthUI";
import { RegisterFlow } from "./RegisterFlow";
import api from "../api/axios";

export default function AuthFlow() {
  const [mode, setMode] = useState("login");
  const [contact, setContact] = useState("");
  const navigate = useNavigate();

  const handleSuccess = (user) => {
    navigate(user.role === "DRIVER" ? "/driver" : user.role === "MERCHANT" ? "/merchant" : "/shop");
  };

  return (
    <main className="au">
      <style>{css}</style>
      <section className="pane">
        <div className={`card ${mode === "register" ? "register" : "login"}`} key={mode}>
          <Logo />
          
          {mode === "login" && (
            <>
              <h1 className="rise" style={{ "--i": 0 }}>Welcome back</h1>
              <p className="sub rise" style={{ "--i": 1 }}>Login to continue your shopping journey</p>
              <LoginForm go={setMode} onSuccess={handleSuccess} />
            </>
          )}

          {mode === "register" && (
            <>
              <h1 className="rise" style={{ "--i": 0 }}>Create your account</h1>
              <p className="sub rise" style={{ "--i": 1 }}>create an account before enjoying the experience</p>
              <RegisterFlow go={setMode} onRegister={handleSuccess} />
            </>
          )}

          {mode === "forgot" && (
            <>
              <h1 className="rise" style={{ "--i": 0 }}>Forgot your password?</h1>
              <p className="sub rise" style={{ "--i": 1 }}>Enter your phone number or email linked to your account.</p>
              <ForgotForm go={setMode} onNext={(c) => { setContact(c); setMode("otp"); }} />
            </>
          )}
          
          {mode === "otp" && (
            <>
              <h1 className="rise" style={{ "--i": 0 }}>Verify your account</h1>
              <p className="sub rise" style={{ "--i": 1 }}>Enter the 6-digit code we sent to {contact}</p>
              <OtpForm contact={contact} back={() => setMode("forgot")} onVerified={() => setMode("reset")} />
            </>
          )}

          {mode === "success" && (
            <>
              <div className="okc rise"><svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3"><path d="M5 12l5 5 9-10"/></svg></div>
              <h1 className="rise" style={{ "--i": 0 }}>Password reset success</h1>
              <p className="sub rise" style={{ "--i": 1 }}>Your password has been changed. You can log in now.</p>
              <button className="cta rise" onClick={() => setMode("login")}>Continue to Login</button>
            </>
          )}
        </div>
      </section>

      <aside className="side">
        <Arcs cls="a1" /><Arcs cls="a2" />
        <div className="copy" key={mode}>
          <h2>
            {mode === "login" && <><span className="line"><span>Back to your account</span></span><span className="line"><span>and make your life</span></span><span className="line"><span>simple again</span></span></>}
            {mode === "register" && <><span className="line"><span>Simplify your</span></span><span className="line"><span>shopping experience</span></span><span className="line"><span>with us</span></span></>}
            {mode === "forgot" && <><span className="line"><span>Don’t worry if you</span></span><span className="line"><span>forgot your password</span></span></>}
            {mode === "otp" && <><span className="line"><span>Verify your identity</span></span><span className="line"><span>to secure your account</span></span></>}
          </h2>
          <p>Shop simply and get ready to the future and make your life easy</p>
        </div>
        <a className="terms" href="#terms" onClick={(e) => e.preventDefault()}>Terms and privacy</a>
      </aside>
    </main>
  );
}

// --- Inner Forms ---

function LoginForm({ go, onSuccess }) {
  const [vals, setVals] = useState({ id: "", password: "" });
  const [err, setErr] = useState("");
  const submit = async (e) => {
    e.preventDefault();
    if (!vals.id || !vals.password) return setErr("Please fill all fields");
    try {
      const res = await api.post("/auth/login", { phone: vals.id, password: vals.password });
      localStorage.setItem("accessToken", res.data.accessToken);
      onSuccess(res.data.user);
    } catch (e) { setErr(e.response?.data?.message || "Login failed"); }
  };
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Phone or email" i={2} value={vals.id} onChange={(v) => setVals(s => ({ ...s, id: v }))} />
      <Field label="Password" type="password" i={3} value={vals.password} onChange={(v) => setVals(s => ({ ...s, password: v }))} />
      {err && <p className="err form-err">{err}</p>}
      <div className="row rise" style={{ "--i": 4 }}>
        <label className="chk"><input type="checkbox" /><span className="box"><Check s={12} /></span>Remember me</label>
        <button type="button" className="link" onClick={() => go("forgot")}>Forgot Password?</button>
      </div>
      <Submit state="idle" label="Login" />
      <p className="switch">New here? <button type="button" onClick={() => go("register")}>Create Account</button></p>
    </form>
  );
}

function ForgotForm({ go, onNext }) {
  const [val, setVal] = useState("");
  const submit = (e) => { e.preventDefault(); if (val) onNext(val); };
  return (
    <form onSubmit={submit} noValidate>
      <Field label="Phone or email" i={2} value={val} onChange={setVal} />
      <div className="back rise" style={{ "--i": 3 }}><button type="button" onClick={() => go("login")}>Back to Login</button></div>
      <Submit state="idle" label="Send Code" />
    </form>
  );
}

function OtpForm({ contact, back, onVerified }) {
  const [code, setCode] = useState("");
  const submit = (e) => { e.preventDefault(); if (code.length === 6) onVerified(); };
  return (
    <form onSubmit={submit} noValidate>
      <Field label="6-digit code" i={2} value={code} onChange={setCode} placeholder="123456" />
      <div className="rise" style={{ "--i": 4 }}><Submit state="idle" label="Verify Code" /></div>
      <p className="switch small">Wrong contact? <button type="button" onClick={back}>Edit</button></p>
    </form>
  );
}

const Arcs = ({ cls }) => (
  <svg className={`arcs ${cls}`} viewBox="0 0 300 300" aria-hidden="true">
    <defs><filter id={"s" + cls}><feGaussianBlur stdDeviation="1.8" /></filter></defs>
    {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx="150" cy="150" r={64 + i * 13} fill="none" stroke="#fff" strokeOpacity={0.55 - i * 0.08} strokeWidth="9" filter={`url(#s${cls})`} />)}
  </svg>
);

const css = `@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Noto+Sans+Ethiopic:wght@700&display=swap');
.au{--o:#FF5208;font-family:'Plus Jakarta Sans',system-ui,sans-serif;display:grid;grid-template-columns:55% 45%;min-height:100vh;background:#fff;color:#111}
.au *{box-sizing:border-box;margin:0}
.au button{font:inherit;color:inherit;border:0;background:none;cursor:pointer}
.pane{display:grid;place-items:center;padding:48px 32px}
.card{width:100%;display:flex;flex-direction:column;align-items:center;text-align:center}
.card.login{max-width:372px}.card.register{max-width:640px}
.card form,.card .field{text-align:left}.card form{width:100%}
.card h1{color:var(--o);font-weight:500;font-size:28px;margin-top:18px}
.sub{color:#a3a3a3;font-size:15px;margin:22px 0 34px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:22px 32px}
.field{margin-bottom:18px}.grid2 .field{margin:0}
.field label{display:block;font-size:13px;margin-bottom:9px}
.inp input{width:100%;height:48px;border-radius:10px;border:1.5px solid transparent;background:#f4f4f2;padding:0 16px;font:400 14px 'Plus Jakarta Sans',sans-serif;outline:0}
.inp input:focus{background:#fff;border-color:var(--o);box-shadow:0 0 0 4px rgba(255,82,8,.13)}
.inp.bad input{border-color:#d92d20;background:#fff6f5}
.err{color:#d92d20;font-size:12px;margin-top:7px}
.cta{display:flex;align-items:center;justify-content:center;width:100%;height:48px;border-radius:10px;background:var(--o);color:#fff;font-weight:500;font-size:15px}
.cta:hover{background:#e84a05}
.switch{margin-top:28px;font-size:15px}
.switch button{color:var(--o);font-weight:600}
.side{background:var(--o);color:#fff;display:flex;flex-direction:column;padding:max(150px,24vh) clamp(32px,5vw,64px) 0}
.side h2{font-weight:300;font-size:clamp(30px,3.4vw,44px);line-height:1.2}
.line{display:block;overflow:hidden;padding-bottom:.08em}
.side p{margin-top:24px;max-width:400px;font-size:15px;line-height:1.5}
.terms{position:absolute;bottom:80px;left:50%;transform:translateX(-50%);color:#fff;text-decoration:underline;}
.wizard-dots{display:flex;justify-content:center;gap:8px;margin-bottom:24px}
.wizard-dots span{width:32px;height:4px;border-radius:9px;background:#e8e8e5;transition:.3s}
.wizard-dots span.on{background:var(--o);width:48px}
.wizard-dots span.done{background:#12b76a}
.role-select{display:flex;gap:10px;margin-top:9px}
.role-btn{flex:1;height:48px;border-radius:10px;border:1.5px solid #e8e8e5;background:#f9f9f7;font-weight:600;font-size:13px;color:#555}
.role-btn.on{border-color:var(--o);background:#fff;color:var(--o);box-shadow:0 0 0 4px rgba(255,82,8,.13)}
.file-drop{display:flex;align-items:center;justify-content:center;min-height:100px;padding:16px;border-radius:12px;border:2px dashed #d4d4d0;background:#f9f9f7;cursor:pointer;margin-top:9px;width:100%}
.file-drop.bad{border-color:#d92d20;background:#fff6f5}
.file-drop.has-file{border-style:solid;border-color:var(--o);background:#fff}
.file-empty{display:flex;flex-direction:column;align-items:center;gap:6px;color:#98a2b3;font-size:13px}
.file-preview{display:flex;align-items:center;gap:12px;width:100%}
.file-preview img{width:56px;height:56px;border-radius:8px;object-fit:cover}
.file-meta{display:flex;flex-direction:column;gap:3px;flex:1;text-align:left}
.file-meta b{font-size:13px;color:#111}
.file-meta small{color:var(--o);font-size:11px}
.file-check{width:26px;height:26px;border-radius:50%;background:#12b76a;display:grid;place-items:center}
.okc{width:72px;height:72px;border-radius:50%;background:#12b76a;display:grid;place-items:center;margin-bottom:12px}
@media (max-width:860px){.au{grid-template-columns:1fr}.side{display:none}.pane{padding:36px 20px}}
`;

import { Field, Submit, Check } from "./AuthUI"; 