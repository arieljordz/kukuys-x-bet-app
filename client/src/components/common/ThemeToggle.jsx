import React from "react";
import { Form } from "react-bootstrap";
import { useTheme } from "../../context/ThemeContext";

/** Labeled dark-mode switch, used on the Account page. */
const ThemeToggle = ({ id = "theme-toggle" }) => {
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <Form.Check
      type="switch"
      id={id}
      label="Dark mode"
      checked={darkMode}
      onChange={toggleDarkMode}
    />
  );
};

export default ThemeToggle;
