import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slice/authSlice";
import ownerReducer from "../slice/ownerSlice";
import customerReducer from "../slice/customerSlice";
import adminReducer from "../slice/adminSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    owner: ownerReducer,
    customer: customerReducer,
    admin: adminReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for non-serializable checks
        ignoredActions: ["auth/setCredentials"],
      },
    }),
  devTools: import.meta.env.DEV,
});

export default store;
