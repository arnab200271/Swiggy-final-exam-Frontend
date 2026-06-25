import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";
import { selectIsAuthenticated, selectCurrentUser } from "../../Redux/slice/authSlice";

/**
 * AdminRoute — Only allows users with role === "admin".
 * Redirects others to /login.
 */
const AdminRoute = () => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const user = useSelector(selectCurrentUser);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user?.role !== "admin") return <Navigate to="/login" replace />;

  return <Outlet />;
};

export default AdminRoute;
