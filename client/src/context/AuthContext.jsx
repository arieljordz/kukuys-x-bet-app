import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

const API_URL = import.meta.env.VITE_BASE_API_URL;
const AuthContext = createContext();

let socket;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const storeUser = (userData) => {
    const { password, ...safeData } = userData;
    setUser(safeData);
    localStorage.setItem("user", JSON.stringify(safeData));
  };

  const clearUser = () => {
    setUser(null);
    localStorage.removeItem("user");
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
      const { data } = await axios.post(
        `${API_URL}/api/auth/google-login`,
        payload,
        {
          withCredentials: true,
        }
      );

      if (!isVerified(data)) {
        clearUser();
        return { success: false, message: "Account not verified" };
      }

      const { password, ...safeUser } = data;
      storeUser(safeUser);
      if (!socket) connectSocket(data._id);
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
      const { data } = await axios.get(`${API_URL}/api/auth/me`, {
        withCredentials: true,
      });

      if (isVerified(data)) {
        storeUser(data);
        connectSocket(data._id); // ✅ connect on session fetch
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
      const { data } = await axios.get(`${API_URL}/api/auth/me`, {
        withCredentials: true,
      });

      // console.log("Refreshed user data:", data);

      if (isVerified(data)) {
        storeUser(data);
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
      await axios.post(
        `${API_URL}/api/auth/logout`,
        {},
        { withCredentials: true }
      );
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

  // ✅ WebSocket logic
  const connectSocket = (userId) => {
    if (socket) return;

    socket = io(API_URL, {
      withCredentials: true,
      query: { userId }, // optional if needed server-side
    });

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);
    });

    socket.on("walletUpdated", async () => {
      console.log("Wallet updated via socket");
      await refreshUser(); // re-fetch user with updated wallet
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected");
    });
  };

  useEffect(() => {
    fetchSession(); // fetch user session and connect socket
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
