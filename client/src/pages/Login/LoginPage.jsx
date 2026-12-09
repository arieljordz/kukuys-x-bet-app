import React from "react";
import LoginForm from "./LoginForm";

const LoginPage = () => {
  return (
    <div className="kx-auth">
      <div className="kx-auth-card">
        <div className="card">
          <div className="card-body">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
