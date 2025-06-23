// import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import styles from './AuthLayout.module.css';
import { useAuth } from '../contexts/AuthContext';

const AuthLayout = () => {
  const navigate = useNavigate();
  const {isLoggedIn, logout} = useAuth();
  // const [loading, setLoading] = useState(false);

  const handleLogout = () =>{
    localStorage.removeItem('token');
    logout();
    navigate("/dashboard/login");
  };

  return (
    <div className={styles.authWrapper}>
      <header className={styles.header}>
        <h1>SecureServer</h1>
          {isLoggedIn && <button className={styles.logoutButton} onClick={handleLogout}>Logout</button>}

      </header>
      <main className={styles.main}>
        <Outlet /> {/* This renders child routes like login, signup, dashboard */}
      </main>
    </div>
  );
};

export default AuthLayout;
