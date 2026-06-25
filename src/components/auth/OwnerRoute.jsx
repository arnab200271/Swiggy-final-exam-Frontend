import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAuthenticated, selectCurrentUser } from "../../Redux/slice/authSlice";

/**
 * OwnerRoute — Only allows users with role === "owner".
 * Redirects non-owners to /login or /unauthorized.
 */
const OwnerRoute = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "owner") return <Navigate to="/login" replace />;

  return <Outlet />;
};

export default OwnerRoute;
