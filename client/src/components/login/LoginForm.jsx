// components/auth/LoginForm.jsx
import React, { useState } from "react";
import { jwtDecode } from "jwt-decode";
import { GoogleLogin } from "@react-oauth/google";
import { Alert, Spinner, Form, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const LoginForm = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleInputChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleManualLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(form);

    console.log("result manual:", result);

    if (result.success) {
      setMessage("");
      navigate(result?.redirectPath || "/place-bet");
    } else {
      setMessage(result.message);
    }
    setLoading(false);
  };

  const handleGoogleSuccess = async ({ credential }) => {
    if (!credential) return setMessage("No credential from Google");

    setLoading(true);
    try {
      const decoded = jwtDecode(credential);
      const userPayload = {
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture,
        password: "google-default-pass",
      };

      const result = await googleLogin(userPayload);

      console.log("result google:", result);

      if (result.success) {
        setMessage("");
        navigate(result?.redirectPath || "/place-bet");
      } else {
        setMessage(result.message);
      }
    } catch {
      setMessage("Google login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h3 className="text-center mb-4">Login</h3>

      <Form onSubmit={handleManualLogin}>
        <Form.Group className="mb-2">
          <Form.Label>Email</Form.Label>
          <Form.Control
            name="email"
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={handleInputChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-3">
          <Form.Label>Password</Form.Label>
          <Form.Control
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleInputChange}
            required
          />
        </Form.Group>
        <Button
          type="submit"
          variant="primary"
          disabled={loading}
          className="w-100"
        >
          {loading ? <Spinner size="sm" animation="border" /> : "Login"}
        </Button>
      </Form>

      <hr />

      <div className="d-flex justify-content-center mb-3">
        {loading ? (
          <Spinner animation="border" />
        ) : (
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setMessage("Google login failed")}
            useOneTap
          />
        )}
      </div>

      {message && (
        <Alert variant="danger" className="text-center">
          {message}
        </Alert>
      )}
    </>
  );
};

export default LoginForm;
