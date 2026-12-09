import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fortawesome/fontawesome-free/css/all.min.css";
import "react-toastify/dist/ReactToastify.css";
import "./styles/main.scss";
import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { MatchSocketProvider } from "./context/MatchSocketContext";
import { NotificationSocketProvider } from "./context/NotificationSocketContext";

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
