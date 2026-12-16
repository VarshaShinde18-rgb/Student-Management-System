import { useEffect, useRef, useState } from "react";
import { GraduationCap } from "lucide-react";
import { GOOGLE_CLIENT_ID } from "../config/api.js";
import LightRays from "./LightRays.jsx";
import "./pages.css";

export default function LoginPage({ onLogin, onNavigate }) {
  const buttonRef = useRef(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let initialized = false;
    let timer;
    const renderButton = () => {
      if (cancelled || initialized || !window.google?.accounts?.id || !buttonRef.current || !GOOGLE_CLIENT_ID) return;
      initialized = true;
      window.clearInterval(timer);
      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: async ({ credential }) => {
          if (!credential) { setError("Google sign-in was cancelled. Try again when ready."); return; }
          setBusy(true); setError("");
          try { await onLogin(credential); }
          catch (reason) { setError(reason.message || "Google sign-in could not be completed."); setBusy(false); }
        },
        cancel_on_tap_outside: true,
      });
      window.google.accounts.id.renderButton(buttonRef.current, { theme: "outline", size: "large", shape: "rectangular", text: "continue_with", width: 300 });
    };
    renderButton();
    timer = window.setInterval(renderButton, 250);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [onLogin]);

  return (
    <main className="signin-page">
      <div className="signin-rays-background" aria-hidden="true"><LightRays raysOrigin="top-left" raysColor="#ffffff" raysSpeed={1} lightSpread={0.5} rayLength={3} glow={0.6} haze={0.25} followMouse mouseInfluence={0.1} rayDensity={1} tilt={0} raySharpness={0.35} atmosphere={1} intensity={1} fadeDistance={1} saturation={1} noiseAmount={0} distortion={0} pulsating={false} cursorShadow clickPulse intro lightMode={false} /></div>
      <div className="signin-shell">
        <header className="signin-brand"><span className="brand-symbol" aria-hidden="true"><GraduationCap size={25} strokeWidth={1.8} /></span><span className="brand-name">Student Management System<small>CAMPUS ADMINISTRATION</small></span></header>
        <button className="signin-home-link" type="button" onClick={() => onNavigate("/")}>Back to Home</button>
        <section className="signin-aside-copy"><span className="eyebrow">COLLEGE ADMINISTRATION</span><h1>Academic Records<br /><span>Clearly in Hand</span></h1></section>
        <section className="signin-panel"><div className="signin-form-wrap">
          <div className="signin-form-heading"><span className="eyebrow">CAMPUS WORKSPACE</span><h2>Sign In</h2></div>
          <p className="signin-intro">Continue securely with your Google account.</p>
          {!GOOGLE_CLIENT_ID && <p className="signin-message error-message" role="status">Google sign-in is not configured yet. Set VITE_GOOGLE_CLIENT_ID and the backend Google client ID.</p>}
          <div className="google-signin-slot" ref={buttonRef} aria-label="Continue with Google" />
          {busy && <p className="signin-message" role="status">Signing in securely...</p>}
          {error && <p className="signin-message error-message" role="alert">{error}</p>}
        </div></section>
        <footer className="signin-footer-link">Student Management System</footer>
      </div>
    </main>
  );
}
