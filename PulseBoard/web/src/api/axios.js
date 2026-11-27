import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 15000,
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    const isPublicRequest =
      config.url?.startsWith("/public/");

    if (token && !isPublicRequest) {
      config.headers.Authorization =
        `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const requestUrl = error.config?.url || "";

    const isPublicRequest =
      requestUrl.startsWith("/public/");

    const isAuthRequest =
      requestUrl === "/auth/login" ||
      requestUrl === "/auth/signup";

    if (
      error.response?.status === 401 &&
      !isPublicRequest &&
      !isAuthRequest
    ) {
      const token = localStorage.getItem("token");

      if (token) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default api;