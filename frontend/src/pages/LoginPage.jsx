import { useState } from "react";
import { GraduationCap } from "lucide-react";
import LightRays from "./LightRays.jsx";
import "./pages.css";

export default function LoginPage({ onLogin, onNavigate }) {
  const [email, setEmail] = useState(() => localStorage.getItem("sms_demo_email") || "");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(Boolean(localStorage.getItem("sms_demo_email")));
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  // Demo-only frontend gate. Replace this check with backend auth when the API is ready.
  function submitDemoLogin(event) {
    event.preventDefault();
    setError("");
    const emailInput = event.currentTarget.elements.namedItem("login-email");
    const normalizedEmail = email.trim().toLowerCase();
    if (!emailInput.checkValidity() || !normalizedEmail.endsWith("@gmail.com")) {
      setError("Please enter a valid Gmail address.");
      return;
    }
    if (password.length === 0) {
      setError("Please enter your password.");
      return;
    }
    if (remember) localStorage.setItem("sms_demo_email", email.trim());
    else localStorage.removeItem("sms_demo_email");
    setSuccess(true);
    window.setTimeout(() => onLogin(), 700);
  }

  return (
    <main className="signin-page">
      <div className="signin-rays-background" aria-hidden="true">
        <LightRays
          raysOrigin="top-left"
          raysColor="#ffffff"
          raysSpeed={1}
          lightSpread={0.5}
          rayLength={3}
          glow={0.6}
          haze={0.25}
          followMouse
          mouseInfluence={0.1}
          rayDensity={1}
          tilt={0}
          raySharpness={0.35}
          atmosphere={1}
          intensity={1}
          fadeDistance={1}
          saturation={1}
          noiseAmount={0}
          distortion={0}
          pulsating={false}
          cursorShadow
          clickPulse
          intro
          lightMode={false}
        />
      </div>
      <div className="signin-shell">
        <header className="signin-brand">
          <span className="brand-symbol" aria-hidden="true"><GraduationCap size={25} strokeWidth={1.8} /></span>
          <span className="brand-name">Student Management System<small>CAMPUS ADMINISTRATION</small></span>
        </header>
        <button className="signin-home-link" type="button" onClick={() => onNavigate("/")}>Back to Home</button>
        <section className="signin-aside-copy">
          <span className="eyebrow">COLLEGE ADMINISTRATION</span>
          <h1>Academic Records<br /><span>Clearly in Hand</span></h1>
        </section>
        <section className="signin-panel">
          <div className="signin-form-wrap">
            <div className="signin-form-heading">
              <span className="eyebrow">CAMPUS WORKSPACE</span>
              <h2>Sign In</h2>
            </div>
          <form className="signin-form" onSubmit={submitDemoLogin} noValidate>
            <label htmlFor="login-email">Email address</label>
            <input id="login-email" type="email" autoComplete="username" placeholder="you@college.edu" value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label htmlFor="login-password" className="password-title">Password</label>
            <div className="signin-password"><input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required /><button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((value) => !value)}>{showPassword ? "Hide" : "Show"}</button></div>
            <label className="remember-me"><input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} /><span>Remember my email</span></label>
            {error && <p className="signin-message error-message" role="alert">{error}</p>}
            {success && <p className="signin-message success-message" role="status">Welcome back. Your workspace is opening...</p>}
            <button className="signin-submit" type="submit" disabled={success}>{success ? "Signing in..." : "Sign in"}<span aria-hidden="true">&#8594;</span></button>
          </form>
          </div>
        </section>
        <footer className="signin-footer-link">Student Management System</footer>
      </div>
    </main>
  );
}
