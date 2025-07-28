import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";

const NotificationSocketContext = createContext();

const SOCKET_URL = import.meta.env.VITE_BASE_API_URL?.replace("/api", "");

export const NotificationSocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    const newSocket = io(SOCKET_URL, {
      withCredentials: true,
    });

    newSocket.on("connect", () => {
      console.log("🔔 Notification socket connected:", newSocket.id);
      setIsConnected(true);
    });

    newSocket.on("disconnect", () => {
      console.log("🔕 Notification socket disconnected");
      setIsConnected(false);
    });

    // Example listener
    // newSocket.on("notification", (data) => {
    //   console.log("New notification:", data);
    // });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, []);

  return (
    <NotificationSocketContext.Provider value={{ socket, isConnected }}>
      {children}
    </NotificationSocketContext.Provider>
  );
};

export const useNotificationSocket = () => {
  const context = useContext(NotificationSocketContext);
  if (!context) {
    throw new Error("useNotificationSocket must be used within a NotificationSocketProvider");
  }
  return context;
};
