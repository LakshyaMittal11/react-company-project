import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Loader from "./Loader";

function ProtectedRoute() {

  const {
    isAuthenticated,
    loading,
  } = useAuth();


  // Wait for authentication check
  if (loading) {
    return <Loader />;
  }


  // Redirect if user is not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }


  // Allow access to protected pages
  return <Outlet />;
}

export default ProtectedRoute;