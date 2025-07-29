import React from "react";
import { useTheme } from "../../context/ThemeContext";

const ThemeToggle = () => {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <a onClick={toggleDarkMode} title="Toggle theme">
      <i
        className={`cursor-pointer fas ${darkMode ? "fa-sun" : "fa-moon"}`}
      ></i>
    </a>
  );
};

export default ThemeToggle;
