import React from "react";
import { Link } from "react-router-dom";

/* ── Floating food emoji cards for the brand panel ──────────────────────── */
const FoodCard = ({ emoji, name, rating, time, style, delay }) => (
  <div
    className="food-card-preview anim-float"
    style={{ animationDelay: delay, ...style }}
  >
    <div style={{ fontSize: "2rem", marginBottom: "8px" }}>{emoji}</div>
    <p style={{ fontSize: "0.8125rem", fontWeight: 600, color: "#f0f0ff", marginBottom: "4px" }}>{name}</p>
    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
      <span style={{ fontSize: "0.6875rem", color: "#FC8019" }}>★ {rating}</span>
      <span style={{ fontSize: "0.6875rem", color: "rgba(255,255,255,0.3)" }}>•</span>
      <span style={{ fontSize: "0.6875rem", color: "rgba(255,255,255,0.4)" }}>{time}</span>
    </div>
  </div>
);

/* ── Stat pill ──────────────────────────────────────────────────────────── */
const StatPill = ({ icon, value, label }) => (
  <div style={{
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "rgba(255,255,255,0.05)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "12px",
    padding: "10px 16px",
  }}>
    <span style={{ fontSize: "1.25rem" }}>{icon}</span>
    <div>
      <p style={{ fontSize: "1rem", fontWeight: 700, color: "#f0f0ff", lineHeight: 1 }}>{value}</p>
      <p style={{ fontSize: "0.6875rem", color: "rgba(255,255,255,0.4)", marginTop: "2px" }}>{label}</p>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════
   BRAND PANEL — shown on the left side on desktop
   ══════════════════════════════════════════════════════════════════════════ */
const BrandPanel = ({ variant = "register" }) => (
  <div className="auth-brand-panel">

    {/* Decorative blobs */}
    <div className="anim-blob" style={{
      position: "absolute", top: "-15%", left: "-15%",
      width: "480px", height: "480px", borderRadius: "50%",
      background: "radial-gradient(circle, rgba(252,128,25,0.15), transparent 70%)",
      pointerEvents: "none",
    }} />
    <div className="anim-blob delay-3" style={{
      position: "absolute", bottom: "-20%", right: "-10%",
      width: "380px", height: "380px", borderRadius: "50%",
      background: "radial-gradient(circle, rgba(226,55,68,0.12), transparent 70%)",
      pointerEvents: "none",
    }} />

    {/* Grid pattern */}
    <div style={{
      position: "absolute", inset: 0, pointerEvents: "none",
      backgroundImage: "radial-gradient(rgba(252,128,25,0.12) 1px, transparent 1px)",
      backgroundSize: "32px 32px", opacity: 0.6,
    }} />

    {/* Content */}
    <div style={{ position: "relative", zIndex: 1, maxWidth: "420px", width: "100%" }}>

      {/* Logo */}
      <div className="anim-fade-up" style={{ marginBottom: "2.5rem" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "12px",
          background: "rgba(255,255,255,0.05)",
          border: "1px solid rgba(255,255,255,0.1)",
          borderRadius: "16px", padding: "10px 20px",
        }}>
          <div style={{
            width: "36px", height: "36px", borderRadius: "10px",
            background: "linear-gradient(135deg, #FC8019, #E23744)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 4px 16px rgba(252,128,25,0.4)",
          }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C9 7 6 9 6 13a6 6 0 0012 0c0-4-3-6-6-11z" fill="white" opacity="0.9"/>
              <path d="M12 8C10.5 11 9 12 9 14a3 3 0 006 0c0-2-1.5-3-3-6z" fill="white" opacity="0.5"/>
            </svg>
          </div>
          <span style={{ fontSize: "1.125rem", fontWeight: 700, color: "#f0f0ff", letterSpacing: "-0.01em" }}>
            Swiggy
          </span>
        </div>
      </div>

      {/* Headline */}
      <div className="anim-fade-up delay-1" style={{ marginBottom: "2rem" }}>
        <h2 style={{
          fontSize: "2.25rem", fontWeight: 800, lineHeight: 1.18,
          letterSpacing: "-0.03em", marginBottom: "1rem",
        }}>
          {variant === "register" ? (
            <> Discover your <br />
              <span className="grad-brand-text">next favourite</span><br />
              meal 🍕
            </>
          ) : (
            <> Your food, <br />
              <span className="grad-brand-text">delivered fast</span><br />
              & fresh 🚀
            </>
          )}
        </h2>
        <p style={{ fontSize: "0.9375rem", color: "rgba(255,255,255,0.45)", lineHeight: 1.6 }}>
          {variant === "register"
            ? "Join millions of food lovers. Order from top restaurants near you."
            : "Welcome back! Your favourite meals are just a tap away."
          }
        </p>
      </div>

      {/* Stats */}
      <div className="anim-fade-up delay-2" style={{
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "2rem",
      }}>
        <StatPill icon="🏪" value="50K+" label="Restaurants" />
        <StatPill icon="🚀" value="30 min" label="Avg delivery" />
        <StatPill icon="⭐" value="4.8" label="Avg rating" />
        <StatPill icon="🍽️" value="10M+" label="Orders served" />
      </div>

      {/* Floating food cards */}
      <div className="anim-fade-up delay-3" style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
        <FoodCard emoji="🍕" name="Margherita Pizza" rating="4.9" time="25 min" delay="0s" />
        <FoodCard emoji="🍔" name="Smash Burger" rating="4.7" time="20 min" delay="1.5s" />
        <FoodCard emoji="🍣" name="Salmon Sushi" rating="4.8" time="35 min" delay="0.8s" />
      </div>
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════
   FORM PANEL WRAPPER
   ══════════════════════════════════════════════════════════════════════════ */
const FormPanel = ({
  children, title, subtitle,
  footerText, footerLinkText, footerLinkTo,
  stepLabel,
}) => (
  <div className="auth-form-panel">
    <div style={{ width: "100%", maxWidth: "440px" }}>

      {/* Mobile logo */}
      <div className="anim-fade-up" style={{
        display: "none",
        marginBottom: "2rem",
        "@media(max-width:900px)": { display: "flex" },
      }}>
        {/* (shown via media query in CSS) */}
      </div>

      {/* Step badge */}
      {stepLabel && (
        <div className="anim-fade-up" style={{ marginBottom: "1.5rem" }}>
          <span style={{
            display: "inline-flex", alignItems: "center", gap: "6px",
            padding: "5px 12px", borderRadius: "99px",
            background: "rgba(252,128,25,0.1)",
            border: "1px solid rgba(252,128,25,0.25)",
            fontSize: "0.75rem", fontWeight: 600, color: "#FC8019",
            letterSpacing: "0.04em",
          }}>
            {stepLabel}
          </span>
        </div>
      )}

      {/* Title block */}
      <div className="anim-fade-up delay-1" style={{ marginBottom: "2rem" }}>
        <h1 style={{
          fontSize: "1.875rem", fontWeight: 800,
          letterSpacing: "-0.03em", lineHeight: 1.2,
          color: "#f0f0ff", marginBottom: "8px",
        }}>
          {title}
        </h1>
        {subtitle && (
          <p style={{ fontSize: "0.9rem", color: "rgba(255,255,255,0.42)", lineHeight: 1.6 }}>
            {subtitle}
          </p>
        )}
      </div>

      {/* Main content */}
      {children}

      {/* Footer */}
      {footerText && footerLinkText && footerLinkTo && (
        <p className="anim-fade-up" style={{
          textAlign: "center", marginTop: "1.75rem",
          fontSize: "0.875rem", color: "rgba(255,255,255,0.35)",
        }}>
          {footerText}{" "}
          <Link
            to={footerLinkTo}
            style={{
              color: "#FC8019", fontWeight: 600,
              textDecoration: "none", transition: "color 0.2s",
            }}
            onMouseEnter={e => e.target.style.color = "#FF9A3C"}
            onMouseLeave={e => e.target.style.color = "#FC8019"}
          >
            {footerLinkText}
          </Link>
        </p>
      )}
    </div>
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════
   EXPORT
   ══════════════════════════════════════════════════════════════════════════ */
const AuthLayout = {
  Root: ({ children }) => <div className="auth-root">{children}</div>,
  BrandPanel,
  FormPanel,
};

export default AuthLayout;
