import { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
import { io } from "socket.io-client";
import api from "../api/api"; // ✅ use updated axios wrapper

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
    if (token) {
      localStorage.setItem("token", token); // ✅ save token
    }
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

  const googleLogin = async (payload) => {
    try {
      const { data } = await api.post("/api/auth/google-login", payload);

      if (!isVerified(data.user)) {
        clearUser();
        return { success: false, message: "Account not verified" };
      }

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

  const fetchSession = async () => {
    try {
      const { data } = await api.get("/api/auth/me");

      if (isVerified(data)) {
        storeUser(data); // token already exists in localStorage
        connectSocket(data._id);
      } else {
        clearUser();
      }
    } catch (error) {
      console.warn(
        "Session fetch failed:",
        error.response?.data || error.message
      );
      clearUser();
    } finally {
      setAuthLoading(false);
    }
  };

  const refreshUser = async () => {
    try {
      const { data } = await api.get("/api/auth/me");

      if (isVerified(data)) {
        storeUser(data); // don't overwrite token
      } else {
        clearUser();
      }
    } catch (error) {
      console.error(
        "Failed to refresh user:",
        error.response?.data || error.message
      );
    }
  };

  const logout = async () => {
    try {
      await api.post("/api/auth/logout"); // 🔁 no withCredentials needed
    } catch (error) {
      console.error("Logout error:", error.response?.data || error.message);
    } finally {
      clearUser();
      if (socket) {
        socket.disconnect();
        socket = null;
      }
    }
  };

  const connectSocket = (userId) => {
    if (socket) return;

    socket = io(API_URL, {
      auth: {
        token: localStorage.getItem("token"), // ✅ pass JWT in socket auth
      },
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

  useEffect(() => {
    fetchSession(); // ✅ uses token-based session check
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        authLoading,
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
