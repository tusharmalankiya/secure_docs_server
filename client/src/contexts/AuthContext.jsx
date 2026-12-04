import { createContext, useContext, useState } from "react";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    const token = localStorage.getItem("token");
    return Boolean(token && token !== "undefined" && token !== "null");
  });
  const [access, setAccess] = useState(() => localStorage.getItem("access") === 'true');
  const [role, setRole] = useState(localStorage.getItem('role'));


  const login = (token) => {
    localStorage.setItem("token", token);
    setIsLoggedIn(true);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("access");
    setIsLoggedIn(false);
    setAccess(false);
    localStorage.removeItem("role");
    setRole(null);
  };

  const storeAccess = (status) => {
    localStorage.setItem("access", JSON.stringify(status));
    setAccess(status);
  }

  const storeRole = (pos) => {
    localStorage.setItem("role", pos);
    setRole(pos);
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, login, logout, access, storeAccess, role, storeRole }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
