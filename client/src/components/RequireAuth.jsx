// src/components/RequireAuth.js
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const RequireAuth = ({ children }) => {
  const navigate = useNavigate();
    const location = useLocation();
  const [checking, setChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      setIsAuthenticated(true);
      // navigate("/dashboard/");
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
