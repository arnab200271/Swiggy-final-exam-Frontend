import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation, useSearchParams, Link } from "react-router-dom";
import { loginUser } from "../../api/authApi";
import {
  setCredentials, setLoading, setError, clearError,
  selectAuthLoading, selectAuthError, selectIsAuthenticated, selectCurrentUser,
} from "../../Redux/slice/authSlice";
import AuthLayout from "./AuthLayout";

/* ── Role-based redirect helper ─────────────────────────────────────────── */
const getRedirectPath = (user) => {
  if (!user) return "/";
  const role = (user.role || "").toLowerCase();
  if (role === "owner")  return "/owner/dashboard";
  if (role === "admin")  return "/admin/dashboard";
  return "/";
};

/* ── Icons ──────────────────────────────────────────────────────────────── */
const Icon = {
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
  Success: () => (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>
  ),
  Login: () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4M10 17l5-5-5-5M15 12H3"/>
    </svg>
  ),
};


/* ── Field wrapper ──────────────────────────────────────────────────────── */
const Field = ({ label, error, children, className }) => (
  <div style={{ display: "flex", flexDirection: "column" }} className={className}>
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
   LOGIN PAGE
   ══════════════════════════════════════════════════════════════════════════ */
const LoginPage = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const location    = useLocation();
  const [searchParams] = useSearchParams();
  const loading     = useSelector(selectAuthLoading);
  const serverErr   = useSelector(selectAuthError);
  const isAuth      = useSelector(selectIsAuthenticated);
  const currentUser = useSelector(selectCurrentUser);

  const [showPwd, setShowPwd] = useState(false);

  // Support both location.state (old OTP flow) and ?verified query param (backend redirect)
  const verifiedParam  = searchParams.get("verified");  // "true" | "false" | "already"
  const justVerified   = location.state?.verified || verifiedParam === "true";
  const alreadyVerified = verifiedParam === "already";
  const verifyFailed   = verifiedParam === "false";

  // Already logged in — redirect based on role
  useEffect(() => {
    if (isAuth) navigate(getRedirectPath(currentUser), { replace: true });
  }, [isAuth, currentUser]);

  const {
    register, handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: "", password: "", rememberMe: false } });

  const onSubmit = async (formData) => {
    try {
      dispatch(setLoading(true));
      dispatch(clearError());
      // Backend returns: { status, message, data: { name, email, image, role }, token }
      const res   = await loginUser({ email: formData.email, password: formData.password });
      const user  = res.data;   // user object is directly in res.data
      const token = res.token;
      if (!user || !token) throw new Error("Invalid server response");
      dispatch(setCredentials({ user, token }));
      // Redirect based on role
      navigate(getRedirectPath(user), { replace: true });
    } catch (err) {
      dispatch(setError(err?.response?.data?.message || err?.message || "Invalid email or password. Please try again."));
    }
  };

  return (
    <AuthLayout.Root>
      <AuthLayout.BrandPanel variant="login" />

      <AuthLayout.FormPanel
        stepLabel="Welcome Back"
        title="Sign in to Swiggy"
        subtitle="Enter your credentials to access your account."
        footerText="New to Swiggy?"
        footerLinkText="Create a free account →"
        footerLinkTo="/register"
      >
        <form onSubmit={handleSubmit(onSubmit)} noValidate style={{ display: "flex", flexDirection: "column", gap: "18px" }}>

          {/* ✅ Email verified successfully */}
          {justVerified && (
            <div className="alert-success anim-scale-in">
              <Icon.Success />
              <span>🎉 Email verified! You can now sign in to your account.</span>
            </div>
          )}

          {/* ℹ️ Already verified */}
          {alreadyVerified && !justVerified && (
            <div className="anim-scale-in" style={{
              display: "flex", alignItems: "center", gap: "10px",
              padding: "12px 16px", borderRadius: "10px",
              background: "rgba(59,130,246,0.1)",
              border: "1px solid rgba(59,130,246,0.3)",
              fontSize: "0.85rem", color: "rgba(255,255,255,0.75)",
            }}>
              <span style={{ flexShrink: 0 }}>ℹ️</span>
              <span>Your email is already verified. Please sign in.</span>
            </div>
          )}

          {/* ❌ Verification failed */}
          {verifyFailed && (
            <div className="alert-error anim-fade-in">
              <Icon.Error />
              <span>Verification link is invalid or has expired. Please <a href="/register" style={{ color: "#FC8019" }}>register again</a>.</span>
            </div>
          )}

          {/* Server error */}
          {serverErr && (
            <div className="alert-error anim-fade-in">
              <Icon.Error /> <span>{serverErr}</span>
            </div>
          )}


          {/* Email */}
          <Field label="Email Address" error={errors.email?.message} className="anim-fade-up delay-2">
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.Mail /></span>
              <input
                id="login-email"
                type="email"
                placeholder="you@example.com"
                className={`auth-input ${errors.email ? "has-error" : ""}`}
                {...register("email", {
                  required: "Email address is required",
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email" },
                })}
              />
            </div>
          </Field>

          {/* Password */}
          <Field error={errors.password?.message} className="anim-fade-up delay-3">
            {/* label row with forgot link */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
              <span className="field-label" style={{ margin: 0 }}>Password</span>
              <Link
                to="/forgot-password"
                style={{
                  fontSize: "0.8rem", color: "#FC8019", textDecoration: "none",
                  fontWeight: 500, transition: "color 0.2s",
                }}
                onMouseEnter={e => e.target.style.color = "#FF9A3C"}
                onMouseLeave={e => e.target.style.color = "#FC8019"}
              >
                Forgot password?
              </Link>
            </div>
            <div className="auth-input-wrap">
              <span className="auth-input-icon"><Icon.Lock /></span>
              <input
                id="login-password"
                type={showPwd ? "text" : "password"}
                placeholder="Enter your password"
                className={`auth-input ${errors.password ? "has-error" : ""}`}
                style={{ paddingRight: "3rem" }}
                {...register("password", {
                  required: "Password is required",
                  minLength: { value: 6, message: "Minimum 6 characters" },
                })}
              />
              <button type="button" className="auth-input-end" onClick={() => setShowPwd(v => !v)} tabIndex={-1}>
                {showPwd ? <Icon.EyeClosed /> : <Icon.EyeOpen />}
              </button>
            </div>
          </Field>

          {/* Remember me */}
          <label className="anim-fade-up delay-3" style={{
            display: "flex", alignItems: "center", gap: "10px",
            cursor: "pointer", userSelect: "none",
          }}>
            <input type="checkbox" {...register("rememberMe")} />
            <span style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.45)" }}>
              Keep me signed in for 30 days
            </span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || isSubmitting}
            className="btn-primary anim-fade-up delay-4"
          >
            {loading || isSubmitting ? (
              <>
                <svg className="anim-spin" width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.25)" strokeWidth="3"/>
                  <path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round"/>
                </svg>
                Signing In…
              </>
            ) : (
              <> Sign In <Icon.Login /> </>
            )}
          </button>



          {/* Security note */}
          <p className="anim-fade-up delay-5" style={{
            textAlign: "center", fontSize: "0.72rem",
            color: "rgba(255,255,255,0.2)", marginTop: "-4px",
          }}>
            🔒 Your data is encrypted and secure with Swiggy
          </p>
        </form>
      </AuthLayout.FormPanel>
    </AuthLayout.Root>
  );
};

export default LoginPage;
