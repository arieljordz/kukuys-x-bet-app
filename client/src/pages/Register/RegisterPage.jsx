import React from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../Login/AuthLayout";
import RegisterForm from "./RegisterForm";

const RegisterPage = () => (
  <AuthLayout
    title="Create your account"
    subtitle="It takes less than a minute."
    footer={
      <>
        Already have an account? <Link to="/login">Log in</Link>
      </>
    }
  >
    <RegisterForm />
  </AuthLayout>
);

export default RegisterPage;
