import React, { useState } from "react";
import { jwtDecode } from "jwt-decode";
import { GoogleLogin } from "@react-oauth/google";
import { Alert, Spinner } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { PasswordEnum } from "../../enums/enums";

const LoginForm = () => {
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { googleLogin } = useAuth();

  const handleGoogleSuccess = async ({ credential }) => {
    if (!credential) {
      setMessage("Google login failed: No credential provided");
      return;
    }

    setLoading(true);
    try {
      const decoded = jwtDecode(credential);

      // console.log("decoded:", decoded);
      const userPayload = {
        name: decoded.name,
        email: decoded.email,
        picture: decoded.picture,
        password: PasswordEnum.DEFAULT_PASS, // Used as default password for Google-authenticated users
      };

      const result = await googleLogin(userPayload);

      if (!result.success) {
        setMessage(result.message || "Google login failed");
      } else {
        setMessage(""); // clear any previous error
        navigate(result.redirectPath || "/place-bet");
      }
    } catch (err) {
      console.error("Google login error:", err);
      setMessage("Google login failed: Invalid credential");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <h3 className="text-center mb-4">Sign in with Google</h3>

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
