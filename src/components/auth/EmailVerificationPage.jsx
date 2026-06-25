import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useLocation, Link } from "react-router-dom";
import { selectOtpEmail } from "../../Redux/slice/authSlice";
import AuthLayout from "./AuthLayout";

/* ── Mask email ─────────────────────────────────────────────────────────── */
const maskEmail = (email = "") =>
  email.replace(/(.{2})(.*)(@.*)/, (_, a, b, c) => a + "*".repeat(Math.min(b.length, 6)) + c);

/* ══════════════════════════════════════════════════════════════════════════
   EMAIL VERIFICATION PAGE
   ══════════════════════════════════════════════════════════════════════════ */
const EmailVerificationPage = () => {
  const location   = useLocation();
  const reduxEmail = useSelector(selectOtpEmail);
  const email      = location.state?.email || reduxEmail || "";

  const [dots, setDots] = useState(".");

  // Animated ellipsis
  useEffect(() => {
    const id = setInterval(() => setDots(d => d.length >= 3 ? "." : d + "."), 600);
    return () => clearInterval(id);
  }, []);

  return (
    <AuthLayout.Root>
      <AuthLayout.BrandPanel variant="register" />

      <AuthLayout.FormPanel
        stepLabel="Step 2 of 2 — Verify Email"
        title="Check your inbox"
        subtitle="A verification link has been sent to your email address."
        footerText="Wrong email?"
        footerLinkText="Register again →"
        footerLinkTo="/register"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

          {/* Animated envelope */}
          <div className="anim-scale-in" style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: "20px",
            padding: "8px 0 4px",
          }}>
            {/* Envelope icon with glow */}
            <div style={{
              position: "relative",
              width: "100px", height: "100px",
            }}>
              {/* Glow ring */}
              <div style={{
                position: "absolute", inset: "-8px",
                borderRadius: "50%",
                background: "radial-gradient(circle, rgba(252,128,25,0.18) 0%, transparent 70%)",
                animation: "pulse 2s ease-in-out infinite",
              }} />
              {/* Circle bg */}
              <div style={{
                width: "100px", height: "100px", borderRadius: "50%",
                background: "linear-gradient(135deg, rgba(252,128,25,0.15), rgba(226,55,68,0.1))",
                border: "1.5px solid rgba(252,128,25,0.25)",
                display: "flex", alignItems: "center", justifyContent: "center",
                backdropFilter: "blur(10px)",
              }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <rect x="2" y="4" width="20" height="16" rx="2" stroke="#FC8019" strokeWidth="1.5"/>
                  <path d="M2 7l10 6 10-6" stroke="#FC8019" strokeWidth="1.5" strokeLinecap="round"/>
                  {/* Check badge */}
                  <circle cx="18" cy="18" r="5" fill="#22c55e" />
                  <path d="M15.5 18l1.5 1.5L20 16.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
            </div>

            {/* Headline */}
            <div style={{ textAlign: "center" }}>
              <h3 style={{
                fontSize: "1.35rem", fontWeight: 700,
                color: "white", marginBottom: "8px", letterSpacing: "-0.01em",
              }}>
                Verification email sent!
              </h3>
              <p style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>
                We sent a verification link to
              </p>
              {email && (
                <p style={{
                  fontSize: "0.9rem", fontWeight: 600,
                  color: "#FC8019", marginTop: "4px",
                  fontFamily: "monospace", letterSpacing: "0.02em",
                }}>
                  {maskEmail(email)}
                </p>
              )}
            </div>
          </div>

          {/* Steps */}
          <div className="anim-fade-up delay-2" style={{
            display: "flex", flexDirection: "column", gap: "12px",
            padding: "18px 20px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: "14px",
          }}>
            {[
              { icon: "📨", text: "Open your email inbox" },
              { icon: "🔗", text: 'Click the "Verify my email" button in the email' },
              { icon: "✅", text: "You'll be redirected to log in automatically" },
            ].map(({ icon, text }, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "12px",
              }}>
                <div style={{
                  width: "32px", height: "32px", borderRadius: "8px",
                  background: "rgba(252,128,25,0.1)",
                  border: "1px solid rgba(252,128,25,0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "15px", flexShrink: 0,
                }}>
                  {icon}
                </div>
                <span style={{ fontSize: "0.83rem", color: "rgba(255,255,255,0.6)", lineHeight: 1.4 }}>
                  {text}
                </span>
              </div>
            ))}
          </div>

          {/* Spam note */}
          <div className="anim-fade-up delay-3" style={{
            display: "flex", alignItems: "center", gap: "10px",
            padding: "12px 16px", borderRadius: "12px",
            background: "rgba(252,128,25,0.06)",
            border: "1px solid rgba(252,128,25,0.15)",
          }}>
            <span style={{ fontSize: "1.1rem", flexShrink: 0 }}>📬</span>
            <p style={{ fontSize: "0.79rem", color: "rgba(255,255,255,0.4)", lineHeight: 1.55, margin: 0 }}>
              Can't find it? Check your <strong style={{ color: "rgba(255,255,255,0.6)" }}>Spam</strong> or{" "}
              <strong style={{ color: "rgba(255,255,255,0.6)" }}>Junk</strong> folder. The link expires in{" "}
              <strong style={{ color: "#FC8019" }}>24 hours</strong>.
            </p>
          </div>

          {/* Go to login CTA */}
          <Link
            to="/login"
            className="btn-primary anim-fade-up delay-4"
            style={{ textDecoration: "none", textAlign: "center" }}
          >
            Go to Sign In
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
              <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/>
            </svg>
          </Link>

          {/* Step dots */}
          <div className="anim-fade-up delay-5" style={{
            display: "flex", justifyContent: "center", gap: "6px",
          }}>
            {[0, 1].map(i => (
              <div
                key={i}
                className="step-dot"
                style={{
                  width: i === 1 ? "28px" : "8px",
                  background: i === 0
                    ? "rgba(252,128,25,0.4)"
                    : "linear-gradient(90deg, #FC8019, #E23744)",
                }}
              />
            ))}
          </div>

        </div>
      </AuthLayout.FormPanel>
    </AuthLayout.Root>
  );
};

export default EmailVerificationPage;
