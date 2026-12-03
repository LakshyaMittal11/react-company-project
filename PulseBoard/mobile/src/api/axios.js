import axios from "axios";

import * as SecureStore from "expo-secure-store";


// ==========================================
// API BASE URL
// ==========================================

const API_URL = process.env.EXPO_PUBLIC_API_URL
  ?.trim()
  .replace(/\/+$/, "");

if (__DEV__) {
  console.log("API BASE URL:", API_URL);
}


// ==========================================
// CREATE AXIOS INSTANCE
// ==========================================

const api = axios.create({

  baseURL: API_URL,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 30000,

});


// ==========================================
// REQUEST INTERCEPTOR
// ==========================================

api.interceptors.request.use(

  async (config) => {

    if (!API_URL) {
      throw new Error(
        "EXPO_PUBLIC_API_URL is missing in .env file."
      );
    }

    const token = await SecureStore.getItemAsync(
      "token"
    );


    // Public Authentication APIs
    const isAuthRequest =
      config.url === "/auth/mobile/login" ||
      config.url === "/auth/mobile/signup";


    // Attach JWT Token
    if (token && !isAuthRequest) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }


    // Debug API Request
    if (__DEV__) {

      console.log(
        "API REQUEST:",
        config.method?.toUpperCase(),
        api.getUri(config)
      );

    }


    return config;

  },

  (error) => {

    return Promise.reject(error);

  }

);


// ==========================================
// RESPONSE INTERCEPTOR
// ==========================================

api.interceptors.response.use(

  (response) => {

    if (__DEV__) {

      console.log(
        "API SUCCESS:",
        response.status,
        response.config.url
      );

    }

    return response;

  },

  (error) => {

    if (__DEV__) {

      console.log(
        "API ERROR MESSAGE:",
        error.message
      );

      console.log(
        "API ERROR CODE:",
        error.code
      );

      console.log(
        "API ERROR URL:",
        error.config
          ? api.getUri(error.config)
          : "Unknown"
      );

      console.log(
        "API ERROR STATUS:",
        error.response?.status
      );

    }

    return Promise.reject(error);

  }

);


// ==========================================
// EXPORT AXIOS INSTANCE
// ==========================================

export default api;