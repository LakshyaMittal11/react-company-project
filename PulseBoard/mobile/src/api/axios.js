import axios from "axios";

import * as SecureStore from "expo-secure-store";


// Create Axios Instance
const api = axios.create({

  baseURL: process.env.EXPO_PUBLIC_API_URL,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 15000,

});


// Request Interceptor
api.interceptors.request.use(

  async (config) => {

    const token = await SecureStore.getItemAsync(
      "token"
    );


    // Public Authentication APIs
    const isAuthRequest =
      config.url === "/auth/mobile/login" ||
      config.url === "/auth/mobile/signup";


    // Attach token to protected requests
    if (token && !isAuthRequest) {

      config.headers.Authorization =
        `Bearer ${token}`;

    }


    return config;

  },

  (error) => {

    return Promise.reject(error);

  }

);


// Export Axios Instance
export default api;