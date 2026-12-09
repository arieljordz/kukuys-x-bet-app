import React, { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { PasswordEnum } from "../../enums/enums";
import PasswordInput from "../../components/common/PasswordInput";

const LoginForm = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, googleLogin } = useAuth();
  const { darkMode } = useTheme();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const finish = (result) => {
    if (result.success) {
      setMessage("");
      navigate(result.redirectPath || result.data?.redirectPath || "/place-bet");
    } else {
      setMessage(result.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    finish(await login(form));
    setLoading(false);
  };

  const handleGoogleSuccess = async ({ credential }) => {
    if (!credential) return setMessage("Google didn't return an account. Please try again.");

    setLoading(true);
    try {
      const decoded = jwtDecode(credential);
      finish(
        await googleLogin({
          name: decoded.name,
          email: decoded.email,
          picture: decoded.picture,
          password: PasswordEnum.DEFAULT_PASS,
        })
      );
    } catch {
      setMessage("Google login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {message && (
        <Alert variant="danger" className="d-flex gap-2 align-items-start" role="alert">
          <i className="fas fa-circle-exclamation mt-1" aria-hidden="true"></i>
          <span>{message}</span>
        </Alert>
      )}

      <Form onSubmit={handleSubmit} noValidate={false}>
        <Form.Group className="mb-3" controlId="login-email">
          <Form.Label>Email</Form.Label>
          <Form.Control
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <Form.Group className="mb-4">
          <Form.Label htmlFor="login-password">Password</Form.Label>
          <PasswordInput
            id="login-password"
            name="password"
            autoComplete="current-password"
            placeholder="Your password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </Form.Group>

        <Button type="submit" variant="primary" size="lg" className="w-100" disabled={loading}>
          {loading ? <Spinner size="sm" animation="border" role="status" aria-label="Logging in" /> : "Log in"}
        </Button>
      </Form>

      <div className="kx-divider my-4">
        <span>or</span>
      </div>

      <div className="d-flex justify-content-center">
        <GoogleLogin
          onSuccess={handleGoogleSuccess}
          onError={() => setMessage("Google login failed. Please try again.")}
          theme={darkMode ? "filled_black" : "outline"}
          shape="pill"
          width="300"
          useOneTap
        />
      </div>
    </>
  );
};

export default LoginForm;
