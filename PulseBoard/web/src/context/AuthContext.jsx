import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import api from "../api/axios";


// Create Authentication Context
const AuthContext = createContext(null);


// Authentication Provider
export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);


  // Fetch logged-in user profile
  const refreshUser = async () => {

    const response = await api.get("/auth/me");

    setUser(response.data.user);

    localStorage.setItem(
      "user",
      JSON.stringify(response.data.user)
    );

    return response.data.user;
  };


  // Check existing login on page refresh
  useEffect(() => {

    const checkAuth = async () => {

      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {

        await refreshUser();

      } catch {

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        setUser(null);

      } finally {

        setLoading(false);

      }
    };

    checkAuth();

  }, []);


  // Signup Function
  const signup = async (formData) => {

    const response = await api.post(
      "/auth/signup",
      formData
    );

    return response.data;
  };


  // Login Function
  const login = async (formData) => {

    const response = await api.post(
      "/auth/login",
      formData
    );

    const { token, user } = response.data;


    // Save JWT token
    localStorage.setItem("token", token);


    // Save user information
    localStorage.setItem(
      "user",
      JSON.stringify(user)
    );


    // Update React state
    setUser(user);

    return response.data;
  };


  // Logout Function
  const logout = () => {

    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  };


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signup,
        login,
        logout,
        refreshUser,
        isAuthenticated: Boolean(user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


// Custom Authentication Hook
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {

  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
}