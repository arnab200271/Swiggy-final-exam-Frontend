import React, { useRef, useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router-dom";
import { verifyOtp } from "../../api/authApi";
import {
  setOtpVerified, setLoading, setError, clearError,
  selectAuthLoading, selectAuthError, selectOtpEmail,
} from "../../Redux/slice/authSlice";
import AuthLayout from "./AuthLayout";

const OTP_LENGTH = 6;
const RESEND_TIMEOUT = 60;

/* ── Mask email ─────────────────────────────────────────────────────────── */
const maskEmail = (email = "") =>
  email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + "*".repeat(b.length) + c);

/* ══════════════════════════════════════════════════════════════════════════
   OTP VERIFY PAGE
   ══════════════════════════════════════════════════════════════════════════ */
const OtpVerifyPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const loading   = useSelector(selectAuthLoading);
  const serverErr = useSelector(selectAuthError);
  const reduxEmail = useSelector(selectOtpEmail);
  const email = location.state?.email || reduxEmail || "";

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [timer, setTimer] = useState(RESEND_TIMEOUT);
  const [canResend, setCanResend] = useState(false);
  const [success, setSuccess] = useState(false);
  const [hasError, setHasError] = useState(false);

  const refs = useRef([]);

  // Countdown
  useEffect(() => {
    if (timer <= 0) { setCanResend(true); return; }
    const id = setInterval(() => setTimer(t => t - 1), 1000);
    return () => clearInterval(id);
  }, [timer]);

  // Auto-focus
  useEffect(() => { refs.current[0]?.focus(); }, []);

  // Clear error on type
  useEffect(() => { if (serverErr) dispatch(clearError()); }, [otp]);

  // Clear shake
  useEffect(() => {
    if (hasError) {
      const id = setTimeout(() => setHasError(false), 600);
      return () => clearTimeout(id);
    }
  }, [hasError]);

  const handleChange = useCallback((i, val) => {
    const digit = val.replace(/\D/g, "").slice(-1);
    setOtp(prev => { const n = [...prev]; n[i] = digit; return n; });
    if (digit && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus();
  }, []);

  const handleKeyDown = useCallback((i, e) => {
    if (e.key === "Backspace") {
      if (otp[i]) {
        setOtp(prev => { const n = [...prev]; n[i] = ""; return n; });
      } else if (i > 0) {
        refs.current[i - 1]?.focus();
        setOtp(prev => { const n = [...prev]; n[i - 1] = ""; return n; });
      }
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus();
  }, [otp]);

  const handlePaste = useCallback((e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const digits = pasted.split("");
    setOtp(prev => { const n = [...prev]; digits.forEach((d, i) => { n[i] = d; }); return n; });
    refs.current[Math.min(digits.length, OTP_LENGTH - 1)]?.focus();
  }, []);

  const handleVerify = async () => {
    const code = otp.join("");
    if (code.length < OTP_LENGTH) {
      dispatch(setError("Please enter the full 6-digit code"));
      setHasError(true);
      return;
    }
    try {
      dispatch(setLoading(true));
      await verifyOtp({ email, otp: code });
      dispatch(setOtpVerified());
      setSuccess(true);
      setTimeout(() => navigate("/login", { state: { verified: true } }), 2000);
    } catch (err) {
      const msg = err?.response?.data?.message || "Incorrect OTP. Please try again.";
      dispatch(setError(msg));
      setHasError(true);
    }
  };

  const handleResend = () => {
    if (!canResend) return;
    setOtp(Array(OTP_LENGTH).fill(""));
    refs.current[0]?.focus();
    setCanResend(false);
    setTimer(RESEND_TIMEOUT);
  };

  const isComplete = otp.every(d => d !== "");
  const timerStr = `${String(Math.floor(timer / 60)).padStart(2, "0")}:${String(timer % 60).padStart(2, "0")}`;

  return (
    <AuthLayout.Root>
      <AuthLayout.BrandPanel variant="register" />

      <AuthLayout.FormPanel
        stepLabel="Step 2 of 3 — Email Verification"
        title="Check your inbox"
        subtitle={`We sent a 6-digit code to ${maskEmail(email) || "your email"}`}
        footerText="Wrong email?"
        footerLinkText="Go back and register again"
        footerLinkTo="/register"
      >
        {success ? (
          /* ── Success state ──────────────────────────────────────────── */
          <div className="anim-scale-in" style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            gap: "16px", padding: "2rem 0",
          }}>
            <div style={{
              width: "80px", height: "80px", borderRadius: "50%",
              background: "rgba(34,197,94,0.12)",
              border: "2px solid rgba(34,197,94,0.3)",
              display: "flex", alignItems: "center", justifyContent: "center",
              boxShadow: "0 0 40px rgba(34,197,94,0.15)",
            }}>
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
                <path
                  d="M5 13l4 4L19 7"
                  stroke="#22c55e" strokeWidth="2.5"
                  strokeLinecap="round" strokeLinejoin="round"
                  style={{ strokeDasharray: 50, strokeDashoffset: 0, animation: "checkmark 0.5s ease forwards" }}
                />
              </svg>
            </div>
            <div style={{ textAlign: "center" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 700, color: "#4ade80", marginBottom: "6px" }}>
                Verified! 🎉
              </h3>
              <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.4)" }}>
                Redirecting you to sign in…
              </p>
            </div>
            <div style={{
              width: "200px", height: "3px", borderRadius: "99px",
              background: "rgba(255,255,255,0.08)", overflow: "hidden",
            }}>
              <div style={{
                height: "100%", borderRadius: "99px",
                background: "linear-gradient(90deg, #22c55e, #4ade80)",
                animation: "countdownShrink 2s linear forwards",
              }} />
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* Error alert */}
            {serverErr && (
              <div className="alert-error anim-fade-in">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
                <span>{serverErr}</span>
              </div>
            )}

            {/* OTP boxes */}
            <div className="anim-fade-up delay-2" style={{ display: "flex", justifyContent: "center", gap: "10px" }}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => (refs.current[i] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleChange(i, e.target.value)}
                  onKeyDown={e => handleKeyDown(i, e)}
                  onPaste={handlePaste}
                  className={`otp-box ${digit ? "otp-filled" : ""} ${hasError ? "otp-error" : ""}`}
                  aria-label={`OTP digit ${i + 1}`}
                />
              ))}
            </div>

            {/* Info note */}
            <div className="anim-fade-up delay-3" style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "12px 16px", borderRadius: "12px",
              background: "rgba(252,128,25,0.07)",
              border: "1px solid rgba(252,128,25,0.18)",
            }}>
              <span style={{ fontSize: "1.1rem" }}>📬</span>
              <p style={{ fontSize: "0.8rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.5 }}>
                Check your spam folder if you don't see it. The code expires in <strong style={{ color: "#FC8019" }}>10 minutes</strong>.
              </p>
            </div>

            {/* Verify button */}
            <button
              onClick={handleVerify}
              disabled={loading || !isComplete}
              className="btn-primary anim-fade-up delay-3"
            >
              {loading ? (
                <>
                  <svg className="anim-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.25)" strokeWidth="3"/>
                    <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                  </svg>
                  Verifying…
                </>
              ) : (
                <>
                  Verify Email
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </>
              )}
            </button>

            {/* Resend row */}
            <div className="anim-fade-up delay-4" style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: "8px", flexWrap: "wrap",
            }}>
              <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.3)" }}>
                Didn't receive it?
              </span>
              {canResend ? (
                <button
                  onClick={handleResend}
                  style={{
                    background: "none", border: "none", cursor: "pointer",
                    fontSize: "0.8125rem", fontWeight: 600, color: "#FC8019",
                    transition: "color 0.2s", fontFamily: "Inter, sans-serif",
                  }}
                  onMouseEnter={e => e.target.style.color = "#FF9A3C"}
                  onMouseLeave={e => e.target.style.color = "#FC8019"}
                >
                  Resend code
                </button>
              ) : (
                <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.5)" }}>
                  Resend in <strong style={{ color: "#FC8019", fontVariantNumeric: "tabular-nums" }}>{timerStr}</strong>
                </span>
              )}
            </div>

            {/* Step progress */}
            <div className="anim-fade-up delay-5" style={{
              display: "flex", justifyContent: "center", gap: "6px", paddingTop: "8px",
            }}>
              {[0, 1, 2].map(i => (
                <div
                  key={i}
                  className="step-dot"
                  style={{
                    width: i === 1 ? "28px" : "8px",
                    background: i === 0
                      ? "rgba(252,128,25,0.4)"
                      : i === 1
                      ? "linear-gradient(90deg, #FC8019, #E23744)"
                      : "rgba(255,255,255,0.1)",
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </AuthLayout.FormPanel>
    </AuthLayout.Root>
  );
};

export default OtpVerifyPage;
