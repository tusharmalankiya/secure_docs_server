// import React, { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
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
        <Link to="/" >
        <h2>SecureDocs</h2>
        </Link>
          {isLoggedIn && <button className={styles.logoutButton} onClick={handleLogout}>Logout</button>}

      </header>
      <main className={styles.main}>
        <Outlet /> {/* This renders child routes like login, signup, dashboard */}
      </main>
    </div>
  );
};

export default AuthLayout;
