import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

import Loader from "./Loader";


function ProtectedRoute() {

  const {
    user,
    isAuthenticated,
    loading,
  } = useAuth();


  // Wait for authentication check
  if (loading) {

    return <Loader />;

  }


  // Redirect if user is not logged in
  if (!isAuthenticated || !user) {

    return <Navigate to="/login" replace />;

  }


  // Only Engineers can access Web Dashboard
  if (user.role !== "admin") {

    return <Navigate to="/login" replace />;

  }


  // Allow Engineer to access protected pages
  return <Outlet />;

}


export default ProtectedRoute;