// src/components/RequireAuth.js
// import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const RequireAuth = ({ children }) => {
  // const navigate = useNavigate();
    const location = useLocation();
  // const [checking, setChecking] = useState(true);
  // const [isAuthenticated, setIsAuthenticated] = useState(false);
  const { access } = useAuth();

  const token = localStorage.getItem("token");
  // useEffect(() => {

  //   if (token) {
  //     // navigate("/dashboard/");
  //     setIsAuthenticated(true);
  //     if(!access){
  //       navigate("/dashboard/activation", {replace: true});
  //     }
  //   } else {
  //     navigate("/dashboard/login", {
  //       state: { from: location },
  //       replace: true,
  //     });
  //   }

  //   setChecking(false);
  // }, []);

  if(!token) return <Navigate to="/dashboard/login" state={{from: location}} replace />

  if (!access && location.pathname !== "/dashboard/activation"){
    return <Navigate to="/dashboard/activation" />
  }
  // if (checking) return <div>Loading...</div>;

  // return isAuthenticated ? children : null;
  return children;
};

export default RequireAuth;
