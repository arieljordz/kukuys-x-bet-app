import React from "react";
import { Link } from "react-router-dom";
import AuthLayout from "./AuthLayout";
import LoginForm from "./LoginForm";

const LoginPage = () => (
  <AuthLayout
    title="Welcome back"
    subtitle="Log in to place your bets."
    footer={
      <>
        Don&apos;t have an account? <Link to="/register">Create one</Link>
      </>
    }
  >
    <LoginForm />
  </AuthLayout>
);

export default LoginPage;
