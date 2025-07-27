import React from "react";
import LoginForm from "./LoginForm";

const LoginPage = () => {
  return (
    <div className="hold-transition login-page bg-light">
      <div className="login-box">
        <div className="card card-outline card-primary shadow">
          <div className="card-body">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
