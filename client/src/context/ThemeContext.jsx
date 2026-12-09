import React, { createContext, useContext, useState, useEffect } from "react";

const ThemeContext = createContext();

// Dark is the default for new visitors; a saved choice always wins.
const getInitialDarkMode = () => {
  try {
    return localStorage.getItem("theme") !== "light";
  } catch {
    return true;
  }
};

export const ThemeProvider = ({ children }) => {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.setAttribute("data-bs-theme", theme);
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", darkMode ? "#0f0f12" : "#f7f4ec");
    localStorage.setItem("theme", theme);
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  return (
    <ThemeContext.Provider value={{ darkMode, toggleDarkMode }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
