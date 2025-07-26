import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { MatchSocketProvider } from "./context/MatchSocketContext";

import "bootstrap/dist/css/bootstrap.min.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AuthProvider>
      <ThemeProvider>
        <MatchSocketProvider>
          <App />
        </MatchSocketProvider>
      </ThemeProvider>
    </AuthProvider>
  </StrictMode>
);
