import { createSlice } from "@reduxjs/toolkit";

const getStoredAuth = () => {
  try {
    const token = localStorage.getItem("swiggy_token");
    const user = JSON.parse(localStorage.getItem("swiggy_user") || "null");
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
};

const { token: storedToken, user: storedUser } = getStoredAuth();

const initialState = {
  user: storedUser,
  token: storedToken,
  isAuthenticated: !!storedToken,
  loading: false,
  error: null,
  // OTP flow
  otpSent: false,
  otpEmail: null,
  otpVerified: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    // Called after successful login
    setCredentials: (state, action) => {
      const { user, token } = action.payload;
      state.user = user;
      state.token = token;
      state.isAuthenticated = true;
      state.error = null;
      state.loading = false;
      localStorage.setItem("swiggy_token", token);
      localStorage.setItem("swiggy_user", JSON.stringify(user));
    },

    // Called after register success — store email for OTP step
    setOtpSent: (state, action) => {
      state.otpSent = true;
      state.otpEmail = action.payload.email;
      state.loading = false;
      state.error = null;
    },

    // Called after OTP verified
    setOtpVerified: (state) => {
      state.otpVerified = true;
      state.loading = false;
      state.error = null;
    },

    // Reset OTP flow
    resetOtpFlow: (state) => {
      state.otpSent = false;
      state.otpEmail = null;
      state.otpVerified = false;
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
      if (action.payload) state.error = null;
    },

    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    clearError: (state) => {
      state.error = null;
    },

    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      state.otpSent = false;
      state.otpEmail = null;
      state.otpVerified = false;
      localStorage.removeItem("swiggy_token");
      localStorage.removeItem("swiggy_user");
    },
  },
});

export const {
  setCredentials,
  setOtpSent,
  setOtpVerified,
  resetOtpFlow,
  setLoading,
  setError,
  clearError,
  logout,
} = authSlice.actions;

// Selectors
export const selectCurrentUser = (state) => state.auth.user;
export const selectToken = (state) => state.auth.token;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectAuthLoading = (state) => state.auth.loading;
export const selectAuthError = (state) => state.auth.error;
export const selectOtpSent = (state) => state.auth.otpSent;
export const selectOtpEmail = (state) => state.auth.otpEmail;
export const selectOtpVerified = (state) => state.auth.otpVerified;

export default authSlice.reducer;
