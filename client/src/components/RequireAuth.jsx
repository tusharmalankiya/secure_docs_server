// src/components/RequireAuth.js
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const RequireAuth = ({ children }) => {
  const navigate = useNavigate();
    const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { access } = useAuth();

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      // navigate("/dashboard/");
      if(!access){
        navigate("/dashboard/activation", {replace: true});
      }else{
        setIsAuthenticated(true);
      }
    } else {
      navigate("/dashboard/login", {
        state: { from: location },
        replace: true,
      });
    }

    setChecking(false);
  }, [navigate, location]);

  if (checking) return <div>Loading...</div>;

  return isAuthenticated ? children : null;
};

export default RequireAuth;
