import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const API_URL = import.meta.env.VITE_BASE_API_URL;
const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Helper: Store user in state + localStorage
  const storeUser = (userData) => {
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  };

  // Helper: Clear user
  const clearUser = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  // Helper: Check if user is verified
  const isUserVerified = (userData) => {
    if (!userData?.isVerified) {
      alert("Your account is not verified. Please contact support.");
      return false;
    }
    return true;
  };

  // Login with Google
  const googleLogin = async (payload) => {
    try {
      const { data } = await axios.post(
        `${API_URL}/api/auth/google-login`,
        payload,
        { withCredentials: true }
      );

      if (!isUserVerified(data)) {
        clearUser();
        return { success: false, message: "Account not verified" };
      }

      storeUser(data);
      return { success: true, message: "Login successful", redirectPath: "/place-bet" };
    } catch (error) {
      console.error("Google login error:", error.response?.data || error.message);
      return { success: false, message: error.response?.data?.message || "Login failed" };
    }
  };

  // Get authenticated user from session cookie
  const fetchSession = async () => {
    try {
      const { data } = await axios.get(`${API_URL}/api/auth/me`, {
        withCredentials: true,
      });

      if (isUserVerified(data)) {
        storeUser(data);
      } else {
        clearUser();
      }
    } catch (error) {
      console.warn("Session expired or invalid:", error.response?.data || error.message);
      clearUser();
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      await axios.post(`${API_URL}/api/auth/logout`, {}, { withCredentials: true });
    } catch (error) {
      console.error("Logout error:", error.response?.data || error.message);
    } finally {
      clearUser();
    }
  };

  // Load on mount
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (isUserVerified(parsed)) {
        setUser(parsed);
        setAuthLoading(false);
      } else {
        clearUser();
      }
    } else {
      fetchSession();
    }
  }, []);

  return (
    <AuthContext.Provider value={{ user, setUser, authLoading, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
