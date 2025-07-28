import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { io } from "socket.io-client";
import api from "../api/api";

const API_URL = import.meta.env.VITE_BASE_API_URL;
const AuthContext = createContext();

let socket;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const storeUser = (userData, token) => {
    const { password, ...safeData } = userData;
    setUser(safeData);
    localStorage.setItem("user", JSON.stringify(safeData));
    if (token) localStorage.setItem("token", token);
  };

  const clearUser = () => {
    setUser(null);
    localStorage.removeItem("user");
    localStorage.removeItem("token");
  };

  const isVerified = (userData) => {
    if (!userData?.isVerified) {
      toast.warn("Your account is not verified. Please contact support.");
      return false;
    }
    return true;
  };

  const connectSocket = (userId) => {
    if (socket) return;

    socket = io(API_URL, {
      auth: { token: localStorage.getItem("token") },
      query: { userId },
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("walletUpdated", async () => {
      console.log("Wallet updated via socket");
      await refreshUser();
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });
  };

  const fetchSession = async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      if (isVerified(data)) {
        storeUser(data);
        connectSocket(data._id);
      } else {
        clearUser();
      }
    } catch (err) {
      console.warn("Session fetch failed:", err.response?.data || err.message);
      clearUser();
    } finally {
      setAuthLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get("/api/auth/me");
      if (isVerified(data)) {
        storeUser(data);
      } else {
        clearUser();
      }
    } catch (err) {
      console.error(
        "Failed to refresh user:",
        err.response?.data || err.message
      );
    }
  };

  const googleLogin = async (payload) => {
    try {
      const { data } = await api.post("/api/auth/google-login", payload);

      if (!isVerified(data.user)) {
        clearUser();
        return { success: false, message: "Account not verified" };
      }

      // console.log("google login data:", data.user);

      storeUser(data.user, data.token);

      if (!socket) connectSocket(data.user._id);

      return {
        success: true,
        message: "Login successful",
        redirectPath: "/place-bet",
      };
    } catch (error) {
      console.error(
        "Google login error:",
        error.response?.data || error.message
      );
      return {
        success: false,
        message: error.response?.data?.message || "Login failed",
      };
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout");
    } catch (err) {
      console.error("Logout error:", err.response?.data || err.message);
    } finally {
      clearUser();
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    }
  };

  const login = async (credentials) => {
    try {
      const { data } = await api.post("/api/auth/login", credentials);

      if (!isVerified(data.user)) {
        clearUser();
        return { success: false, message: "Account not verified" };
      }

      storeUser(data.user, data.token);
      connectSocket(data.user._id);

      // console.log("manual login data:", data.user);

      return {
        success: true,
        message: "Login successful",
        redirectPath: "/place-bet",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Login failed",
      };
    }
  };

  const register = async (payload) => {
    try {
      const { data } = await api.post("/api/auth/register", payload);
      return {
        success: true,
        message: "Registration successful. Please log in.",
      };
    } catch (err) {
      return {
        success: false,
        message: err.response?.data?.message || "Registration failed",
      };
    }
  };

  useEffect(() => {
    fetchSession();
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        login,
        register,
        googleLogin,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
