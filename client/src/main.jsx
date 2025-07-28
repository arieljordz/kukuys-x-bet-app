import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { MatchSocketProvider } from "./context/MatchSocketContext";
import { NotificationSocketProvider } from "./context/NotificationSocketContext";

import "bootstrap/dist/css/bootstrap.min.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <MatchSocketProvider>
          <NotificationSocketProvider>
            <App />
          </NotificationSocketProvider>
        </MatchSocketProvider>
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>
);
