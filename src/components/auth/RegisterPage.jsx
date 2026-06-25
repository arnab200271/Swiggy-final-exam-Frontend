import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { registerUser } from "../../api/authApi";
import {
  setOtpSent, setLoading, setError,
  selectAuthLoading, selectAuthError,
} from "../../Redux/slice/authSlice";
import AuthLayout from "./AuthLayout";

/* ── Icons ──────────────────────────────────────────────────────────────── */
const Icon = {
  User: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  Mail: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
    </svg>
  ),
  Lock: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
    </svg>
  ),
  Briefcase: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16"/>
    </svg>
  ),
  ChevronDown: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  ),
  EyeOpen: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
    </svg>
  ),
  EyeClosed: () => (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>
    </svg>
  ),
  Error: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "1px" }}>
      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  Arrow: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M5 12h14M12 5l7 7-7 7"/>
    </svg>
  ),
  Google: () => (
    <svg width="18" height="18" viewBox="0 0 24 24">
      <path fill="#EA4335" d="M5.26 9.77A7.5 7.5 0 0112 4.5c1.95 0 3.73.71 5.1 1.88l3.78-3.78A12 12 0 000 12c0 2.02.5 3.92 1.38 5.59l3.88-3A7.5 7.5 0 015.26 9.77z"/>
      <path fill="#FBBC05" d="M5.26 14.23A7.5 7.5 0 0012 19.5c1.8 0 3.44-.62 4.74-1.64l-3.87-3A7.5 7.5 0 015.26 14.23z"/>
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.56-.2-2.27H12v4.51h6.47a5.52 5.52 0 01-2.4 3.63l3.87 3A12 12 0 0023.49 12.27z"/>
      <path fill="#34A853" d="M1.38 17.59A12 12 0 0012 24c3.24 0 5.96-1.08 7.94-2.91l-3.87-3A7.5 7.5 0 011.38 17.59z"/>
    </svg>
  ),
  GitHub: () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.2 11.38.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.54-1.38-1.33-1.75-1.33-1.75-1.08-.74.08-.72.08-.72 1.2.08 1.83 1.23 1.83 1.23 1.06 1.82 2.78 1.29 3.46.99.11-.77.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.17 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.65.25 2.87.12 3.17.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.22.7.83.58C20.57 21.8 24 17.3 24 12c0-6.63-5.37-12-12-12z"/>
    </svg>
  ),
};

/* ── Password strength ──────────────────────────────────────────────────── */
const strengthConfig = [
  { label: "Very weak", color: "#E23744" },
  { label: "Weak",      color: "#FF5722" },
  { label: "Fair",      color: "#FC8019" },
  { label: "Strong",    color: "#22c55e" },
];

const PasswordStrength = ({ password }) => {
  if (!password) return null;
  const score = [
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    password.length >= 8,
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const level = Math.min(Math.floor((score / 5) * 4), 3);
  const cfg = strengthConfig[level];

  return (
    <div style={{ marginTop: "8px" }}>
      <div style={{ display: "flex", gap: "4px", marginBottom: "5px" }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} className="strength-bar">
            <div
              className="strength-bar-fill"
              style={{
                width: i <= level ? "100%" : "0%",
                background: cfg.color,
              }}
            />
          </div>
        ))}
      </div>
      <p style={{ fontSize: "0.72rem", color: cfg.color, display: "flex", alignItems: "center", gap: "4px" }}>
        <span style={{
          display: "inline-block", width: "6px", height: "6px",
          borderRadius: "50%", background: cfg.color, flexShrink: 0,
        }} />
        {cfg.label} password
        {level < 3 && (
          <span style={{ color: "rgba(255,255,255,0.25)", marginLeft: "4px" }}>
            — add {!(/[A-Z]/.test(password)) ? "uppercase, " : ""}{!(/\d/.test(password)) ? "number, " : ""}{password.length < 8 ? "8+ chars" : ""}
          </span>
        )}
      </p>
    </div>
  );
};

/* ── Field wrapper ──────────────────────────────────────────────────────── */
const Field = ({ label, error, children, style }) => (
  <div style={{ display: "flex", flexDirection: "column", ...style }}>
    {label && <span className="field-label">{label}</span>}
    {children}
    {error && (
      <p className="field-error anim-fade-in">
        <Icon.Error /> {error}
      </p>
    )}
  </div>
);

/* ══════════════════════════════════════════════════════════════════════════
   REGISTER PAGE
   ══════════════════════════════════════════════════════════════════════════ */
const RegisterPage = () => {
  const dispatch  = useDispatch();
  const navigate  = useNavigate();
  const loading   = useSelector(selectAuthLoading);
  const serverErr = useSelector(selectAuthError);

  const [showPwd,  setShowPwd]  = useState(false);
  const [showConf, setShowConf] = useState(false);

  const {
    register, handleSubmit, watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: "", email: "", password: "", confirmPassword: "", role: "user" },
  });

  const pwd = watch("password");

  const onSubmit = async (data) => {
    try {
      dispatch(setLoading(true));
      const { name, email, password, role } = data;
      await registerUser({ name, email, password, role });
      dispatch(setOtpSent({ email }));
      navigate("/verify-email", { state: { email } });
    } catch (err) {
      dispatch(setError(err?.response?.data?.message || "Registration failed. Please try again."));
    }
  };

  return (
    <AuthLayout.Root>
      <AuthLayout.BrandPanel variant="register" />

      <AuthLayout.FormPanel
        stepLabel="Step 1 of 3 — Create Account"
        title="Create your account"
        subtitle="Fill in your details to get started with Swiggy."
        footerText="Already have an account?"
        footerLinkText="Sign in →"
        footerLinkTo="/login"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: "flex", flexDirection: "column", gap: "16px" }}>

          {/* Server error */}
          {serverErr && (
            <div className="alert-error anim-fade-in">
              <Icon.Error /> <span>{serverErr}</span>
            </div>
          )}

          {/* Name */}
          <Field label="Full Name" error={errors.name?.message} className="anim-fade-up delay-2">
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.User /></span>
              <input
                id="reg-name"
                type="text"
                placeholder="John Doe"
                className={`auth-input ${errors.name ? "has-error" : ""}`}
                {...register("name", {
                  required: "Full name is required",
                  minLength: { value: 2, message: "At least 2 characters" },
                  maxLength: { value: 50, message: "Maximum 50 characters" },
                })}
              />
            </div>
          </Field>

          {/* Email */}
          <Field label="Email Address" error={errors.email?.message} className="anim-fade-up delay-3">
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.Mail /></span>
              <input
                id="reg-email"
                type="email"
                placeholder="john@example.com"
                className={`auth-input ${errors.email ? "has-error" : ""}`}
                {...register("email", {
                  required: "Email address is required",
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
                })}
              />
            </div>
          </Field>

          {/* Role */}
          <Field label="I am a…" error={errors.role?.message} className="anim-fade-up delay-3">
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.Briefcase /></span>
              <select
                id="reg-role"
                className={`auth-input auth-select ${errors.role ? "has-error" : ""}`}
                {...register("role", { required: "Please select a role" })}
              >
                <option value="user">🍽️  Customer — Order food</option>
                <option value="owner">🏪  Restaurant Owner — List my place</option>
              </select>
              <span className="auth-input-end" style={{ pointerEvents: "none" }}>
                <Icon.ChevronDown />
              </span>
            </div>
          </Field>

          {/* Password */}
          <Field label="Password" error={errors.password?.message} className="anim-fade-up delay-4">
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.Lock /></span>
              <input
                id="reg-password"
                type={showPwd ? "text" : "password"}
                placeholder="Create a strong password"
                className={`auth-input ${errors.password ? "has-error" : ""}`}
                style={{ paddingRight: "3rem" }}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Minimum 6 characters" },
                  pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: "Need uppercase, lowercase & number" },
                })}
              />
              <button type="button" className="auth-input-end" onClick={() => setShowPwd(v => !v)} tabIndex={-1}>
                {showPwd ? <Icon.EyeClosed /> : <Icon.EyeOpen />}
              </button>
            </div>
            <PasswordStrength password={pwd} />
          </Field>

          {/* Confirm password */}
          <Field label="Confirm Password" error={errors.confirmPassword?.message} className="anim-fade-up delay-4">
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.Lock /></span>
              <input
                id="reg-confirm"
                type={showConf ? "text" : "password"}
                placeholder="Repeat your password"
                className={`auth-input ${errors.confirmPassword ? "has-error" : ""}`}
                style={{ paddingRight: "3rem" }}
                {...register("confirmPassword", {
                  required: "Please confirm your password",
                  validate: v => v === pwd || "Passwords do not match",
                })}
              />
              <button type="button" className="auth-input-end" onClick={() => setShowConf(v => !v)} tabIndex={-1}>
                {showConf ? <Icon.EyeClosed /> : <Icon.EyeOpen />}
              </button>
            </div>
          </Field>

          {/* Terms */}
          <div className="anim-fade-up delay-5" style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            <label style={{ display: "flex", alignItems: "flex-start", gap: "10px", cursor: "pointer" }}>
              <input type="checkbox" {...register("terms", { required: "You must accept the terms" })} />
              <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.42)", lineHeight: 1.5 }}>
                I agree to Swiggy's{" "}
                <span style={{ color: "#FC8019", cursor: "pointer" }}>Terms of Service</span>
                {" "}and{" "}
                <span style={{ color: "#FC8019", cursor: "pointer" }}>Privacy Policy</span>
              </span>
            </label>
            {errors.terms && <p className="field-error"><Icon.Error />{errors.terms.message}</p>}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || isSubmitting}
            className="btn-primary anim-fade-up delay-5"
            style={{ marginTop: "4px" }}
          >
            {loading || isSubmitting ? (
              <>
                <svg className="anim-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.25)" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                Creating Account…
              </>
            ) : (
              <> Create Account <Icon.Arrow /> </>
            )}
          </button>

          {/* Divider */}
          <div className="divider anim-fade-up delay-5">or sign up with</div>

          {/* Social */}
          <div className="anim-fade-up delay-6" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
            <button type="button" className="btn-ghost">
              <Icon.Google /> Google
            </button>
            <button type="button" className="btn-ghost" style={{ color: "rgba(255,255,255,0.55)" }}>
              <Icon.GitHub /> GitHub
            </button>
          </div>
        </form>
      </AuthLayout.FormPanel>
    </AuthLayout.Root>
  );
};

export default RegisterPage;
