import React, { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const RegisterForm = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    username: "",
  });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const result = await register(form);
    if (result.success) {
      setMessage("");
      navigate("/login");
    } else {
      setMessage(result.message);
    }
    setLoading(false);
  };

  return (
    <>
      <h3 className="text-center mb-4">Register</h3>
      <Form onSubmit={handleSubmit}>
        {["name", "username", "email", "password"].map((field, idx) => (
          <Form.Group className="mb-2" key={idx}>
            <Form.Label>
              {field.charAt(0).toUpperCase() + field.slice(1)}
            </Form.Label>
            <Form.Control
              name={field}
              type={
                field === "email"
                  ? "email"
                  : field === "password"
                  ? "password"
                  : "text"
              }
              placeholder={`Enter your ${field}`}
              value={form[field]}
              onChange={handleChange}
              required
            />
          </Form.Group>
        ))}
        <div className="mt-3">
          <Button
            type="submit"
            variant="success"
            disabled={loading}
            className="w-100"
          >
            {loading ? <Spinner size="sm" animation="border" /> : "Register"}
          </Button>
        </div>
      </Form>
      {message && (
        <Alert variant="danger" className="text-center mt-3">
          {message}
        </Alert>
      )}
    </>
  );
};

export default RegisterForm;
