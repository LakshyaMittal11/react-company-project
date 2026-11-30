import {
  createContext,
  useContext,
  useState,
  useEffect,
} from "react";

import * as SecureStore from "expo-secure-store";

import api from "../api/axios";


// Create Authentication Context
const AuthContext = createContext(null);


// Authentication Provider
export function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);


  // ==========================================
  // 1. CHECK EXISTING LOGIN SESSION
  // ==========================================

  useEffect(() => {

    async function checkAuth() {

      try {

        const token = await SecureStore.getItemAsync(
          "token"
        );


        // No saved token
        if (!token) {

          setUser(null);

          return;

        }


        // Verify token and get user profile
        const response = await api.get(
          "/auth/mobile/me"
        );


        const currentUser = response.data.user;


        // Only Mobile Users are allowed
        if (currentUser?.role !== "user") {

          await SecureStore.deleteItemAsync("token");

          setUser(null);

          return;

        }


        setUser(currentUser);


      } catch (error) {

        console.error(
          "Authentication check failed:",
          error.message
        );


        const status = error.response?.status;


        // Remove invalid or expired token
        if (status === 401 || status === 403) {

          await SecureStore.deleteItemAsync("token");

        }


        setUser(null);


      } finally {

        setLoading(false);

      }

    }


    checkAuth();

  }, []);




  // ==========================================
  // 2. MOBILE USER SIGNUP
  // ==========================================

  async function signup(name, email, password) {

    const response = await api.post(
      "/auth/mobile/signup",
      {
        name,
        email,
        password,
      }
    );


    return response.data;

  }




  // ==========================================
  // 3. MOBILE USER LOGIN
  // ==========================================

  async function login(email, password) {

    const response = await api.post(
      "/auth/mobile/login",
      {
        email,
        password,
      }
    );


    const {
      token,
      user: loggedInUser,
    } = response.data;


    // Prevent Engineer login in Mobile App
    if (loggedInUser?.role !== "user") {

      throw new Error(
        "Only mobile users can access this application."
      );

    }


    // Validate token
    if (!token) {

      throw new Error(
        "Authentication token was not received."
      );

    }


    // Save JWT Token securely
    await SecureStore.setItemAsync(
      "token",
      token
    );


    // Save logged-in user in React State
    setUser(loggedInUser);


    return response.data;

  }




  // ==========================================
  // 4. REFRESH USER PROFILE
  // ==========================================

  async function refreshUser() {

    try {

      const response = await api.get(
        "/auth/mobile/me"
      );


      const currentUser = response.data.user;


      if (currentUser?.role !== "user") {

        await logout();

        return null;

      }


      setUser(currentUser);


      return currentUser;


    } catch (error) {

      const status = error.response?.status;


      if (status === 401 || status === 403) {

        await logout();

      }


      throw error;

    }

  }




  // ==========================================
  // 5. MOBILE USER LOGOUT
  // ==========================================

  async function logout() {

    // Remove JWT Token
    await SecureStore.deleteItemAsync("token");


    // Clear logged-in user
    setUser(null);

  }




  // ==========================================
  // 6. CONTEXT PROVIDER
  // ==========================================

  return (

    <AuthContext.Provider
      value={{

        user,

        loading,

        isAuthenticated: Boolean(user),

        signup,

        login,

        logout,

        refreshUser,

      }}
    >

      {children}

    </AuthContext.Provider>

  );

}




// ==========================================
// CUSTOM AUTH HOOK
// ==========================================

export function useAuth() {

  const context = useContext(AuthContext);


  if (!context) {

    throw new Error(
      "useAuth must be used inside AuthProvider"
    );

  }


  return context;

}