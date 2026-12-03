import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import * as SecureStore from "expo-secure-store";

import api from "../api/axios";


// ==========================================
// CREATE AUTHENTICATION CONTEXT
// ==========================================

const AuthContext = createContext(null);


// ==========================================
// AUTHENTICATION PROVIDER
// ==========================================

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


        // Verify token and get user information
        const response = await api.get(
          "/auth/mobile/me"
        );


        const currentUser = response.data.user;


        // Only mobile users are allowed
        if (currentUser?.role !== "user") {

          await SecureStore.deleteItemAsync("token");

          setUser(null);

          return;

        }


        // Save authenticated user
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


    // Validate authentication token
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
  // 4. MOBILE USER LOGOUT
  // ==========================================

  const logout = useCallback(async () => {

    // Remove JWT Token
    await SecureStore.deleteItemAsync("token");


    // Clear logged-in user
    setUser(null);

  }, []);




  // ==========================================
  // 5. REFRESH USER PROFILE
  // ==========================================

  const refreshUser = useCallback(async () => {

    try {

      // Check existing authentication token
      const token = await SecureStore.getItemAsync(
        "token"
      );


      if (!token) {

        setUser(null);

        return null;

      }


      // Fetch latest profile information
      const response = await api.get(
        "/mobile/profile"
      );


      const currentUser = response.data.user;


      // Validate mobile user
      if (currentUser?.role !== "user") {

        await logout();

        return null;

      }


      // Check that login session has not changed
      const currentToken =
        await SecureStore.getItemAsync("token");


      if (currentToken !== token) {

        return null;

      }


      // Update latest user information
      setUser((previousUser) => {

        if (
          !previousUser ||
          previousUser.id !== currentUser.id
        ) {

          return previousUser;

        }


        return {

          ...previousUser,

          ...currentUser,

        };

      });


      return currentUser;


    } catch (error) {

      const status = error.response?.status;


      // Logout if authentication is invalid
      if (status === 401 || status === 403) {

        await logout();

      }


      console.error(
        "Profile refresh failed:",
        error.message
      );


      throw error;

    }

  }, [logout]);




  // ==========================================
  // 6. UPDATE USER INFORMATION
  // ==========================================

  const updateUser = useCallback((updatedUser) => {

    if (!updatedUser) {

      return;

    }


    setUser((previousUser) => {

      // User must be logged in
      if (!previousUser) {

        return previousUser;

      }


      // Prevent updating another user's profile
      if (updatedUser.id !== previousUser.id) {

        return previousUser;

      }


      return {

        ...previousUser,


        // Update customer name
        name:
          updatedUser.name ??
          previousUser.name,


        // Update phone number
        phone:
          updatedUser.phone !== undefined
            ? updatedUser.phone
            : previousUser.phone,


        // Update address
        address:
          updatedUser.address !== undefined
            ? updatedUser.address
            : previousUser.address,


        // Update profile photo
        profilePhoto:
          updatedUser.profilePhoto !== undefined
            ? updatedUser.profilePhoto
            : previousUser.profilePhoto,


        // Registered email remains unchanged
        email: previousUser.email,


        // User role remains unchanged
        role: previousUser.role,


        // User ID remains unchanged
        id: previousUser.id,

      };

    });

  }, []);




  // ==========================================
  // 7. CONTEXT PROVIDER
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

        updateUser,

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