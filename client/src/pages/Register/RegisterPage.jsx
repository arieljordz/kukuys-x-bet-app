import React from "react";
import { Link } from "react-router-dom";
import RegisterForm from "./RegisterForm";

const RegisterPage = () => {
  return (
    <div className="kx-auth">
      <div className="kx-auth-card">
        <div className="card">
          <div className="card-body">
            <RegisterForm />
            <div className="text-center mt-3">
              Already have an account?{" "}
              <Link to="/login" className="btn btn-link p-0">
                Login
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
