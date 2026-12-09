import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const useSignOut = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  return async () => {
    await logout();
    navigate("/");
  };
};

export default useSignOut;
