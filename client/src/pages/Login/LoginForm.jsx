import React, { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { GoogleLogin } from "@react-oauth/google";
import { jwtDecode } from "jwt-decode";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PasswordEnum } from "../../enums/enums";

const LoginForm = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await login(form);
    if (result.success) {
      setMessage("");
      navigate(result.data?.redirectPath || "/place-bet");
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
        password: PasswordEnum.DEFAULT_PASS,
      };

      const result = await googleLogin(userPayload);
      if (result.success) {
        setMessage("");
        navigate(result.data?.redirectPath || "/place-bet");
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
      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-2">
          <Form.Label>Email</Form.Label>
          <Form.Control
            name="email"
            type="email"
            placeholder="Enter your email"
            value={form.email}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <Form.Group className="mb-2">
          <Form.Label>Password</Form.Label>
          <Form.Control
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </Form.Group>
        <div className="mt-3">
          <Button
            type="submit"
            variant="primary"
            className="w-100"
            disabled={loading}
          >
            {loading ? <Spinner size="sm" animation="border" /> : "Login"}
          </Button>
        </div>
      </Form>

      <div className="text-center mt-3">
        Don't have an account?{" "}
        <Link to="/register" className="btn btn-link p-0">
          Register
        </Link>
      </div>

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
        <Alert variant="danger" className="text-center mt-2">
          {message}
        </Alert>
      )}
    </>
  );
};

export default LoginForm;
