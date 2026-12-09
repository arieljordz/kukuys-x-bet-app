import React, { useState } from "react";
import { Form, Button, Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PasswordInput from "../../components/common/PasswordInput";
import { notify } from "../../utils/alerts";

const MIN_PASSWORD = 6;

const fields = [
  { name: "name", label: "Full name", autoComplete: "name", placeholder: "Juan Dela Cruz" },
  { name: "username", label: "Username", autoComplete: "username", placeholder: "juan23" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", inputMode: "email", placeholder: "you@example.com" },
];

const validate = (form) => {
  const errors = {};
  if (!form.name.trim()) errors.name = "Enter your name.";
  if (!form.username.trim()) errors.username = "Choose a username.";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email address.";
  if (form.password.length < MIN_PASSWORD)
    errors.password = `Use at least ${MIN_PASSWORD} characters.`;
  return errors;
};

const RegisterForm = () => {
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((err) => ({ ...err, [name]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length) return;

    setLoading(true);
    const result = await register(form);
    setLoading(false);

    if (result.success) {
      notify.success("Account created. You can log in now.");
      navigate("/login");
    } else {
      setMessage(result.message);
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

      <Form onSubmit={handleSubmit} noValidate>
        {fields.map((f) => (
          <Form.Group className="mb-3" controlId={`register-${f.name}`} key={f.name}>
            <Form.Label>{f.label}</Form.Label>
            <Form.Control
              name={f.name}
              type={f.type || "text"}
              autoComplete={f.autoComplete}
              inputMode={f.inputMode}
              placeholder={f.placeholder}
              value={form[f.name]}
              onChange={handleChange}
              isInvalid={!!errors[f.name]}
              aria-describedby={errors[f.name] ? `register-${f.name}-error` : undefined}
            />
            <Form.Control.Feedback type="invalid" id={`register-${f.name}-error`}>
              {errors[f.name]}
            </Form.Control.Feedback>
          </Form.Group>
        ))}

        <Form.Group className="mb-4">
          <Form.Label htmlFor="register-password">Password</Form.Label>
          <PasswordInput
            id="register-password"
            name="password"
            autoComplete="new-password"
            placeholder={`At least ${MIN_PASSWORD} characters`}
            value={form.password}
            onChange={handleChange}
            isInvalid={!!errors.password}
            aria-describedby="register-password-help"
          />
          <div
            id="register-password-help"
            className={`form-text ${errors.password ? "text-danger" : ""}`}
          >
            {errors.password ? (
              <>
                <i className="fas fa-circle-exclamation me-1" aria-hidden="true"></i>
                {errors.password}
              </>
            ) : (
              `At least ${MIN_PASSWORD} characters.`
            )}
          </div>
        </Form.Group>

        <Button type="submit" variant="primary" size="lg" className="w-100" disabled={loading}>
          {loading ? <Spinner size="sm" animation="border" role="status" aria-label="Creating account" /> : "Create account"}
        </Button>
      </Form>
    </>
  );
};

export default RegisterForm;
