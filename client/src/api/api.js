import axios from "axios";
import { ThemedSwal } from "../utils/alerts";

const API_URL = import.meta.env.VITE_BASE_API_URL;

const api = axios.create({
  baseURL: API_URL,
});

// A 401 from these means "wrong details" or "not signed in yet", not an expired session
const skipAuthEndpoints = [
  "/api/auth/login",
  "/api/auth/register",
  "/api/auth/logout",
  "/api/auth/google-login",
  "/api/auth/me",
];

// Attach the token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

let sessionPromptOpen = false;

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { config, response } = error;

    const isUnauthorized = response?.status === 401;
    const shouldSkip = skipAuthEndpoints.some((endpoint) => config?.url?.includes(endpoint));
    // Only a request that was sent while signed in can mean the session ended
    const wasSignedIn = !!config?.headers?.Authorization;

    if (isUnauthorized && !shouldSkip && wasSignedIn && !sessionPromptOpen) {
      sessionPromptOpen = true;
      localStorage.removeItem("user");
      localStorage.removeItem("token");

      ThemedSwal.fire({
        icon: "warning",
        title: "Session expired",
        text: "You've been signed out. Please log in again.",
        confirmButtonText: "Log in",
        allowOutsideClick: false,
      }).then(() => {
        window.location.href = "/login";
      });
    }

    return Promise.reject(error);
  }
);

export default api;
