// context/MatchSocketContext.js
import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const MatchSocketContext = createContext();

const SOCKET_URL = import.meta.env.VITE_BASE_API_URL?.replace("/api", "");

export const MatchSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
    });

    newSocket.on("connect", () => {
      console.log("🎯 Match socket connected:", newSocket.id);
      setIsConnected(true);
    });

    newSocket.on("disconnect", () => {
      console.log("🔌 Match socket disconnected");
      setIsConnected(false);
    });

    // Optional: Add your own event listeners here
    // newSocket.on("matchUpdated", (data) => {
    //   console.log("Match update received:", data);
    // });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <MatchSocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </MatchSocketContext.Provider>
  );
};

export const useMatchSocket = () => {
  const context = useContext(MatchSocketContext);
  if (!context) {
    throw new Error("useMatchSocket must be used within a MatchSocketProvider");
  }
  return context;
};
