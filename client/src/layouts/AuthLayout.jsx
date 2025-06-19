import React from 'react';
import { Outlet } from 'react-router-dom';
import styles from './AuthLayout.module.css';

const AuthLayout = () => {
  return (
    <div className={styles.authWrapper}>
      <header className={styles.header}>
        <h1>SecureServer</h1>
      </header>
      <main className={styles.main}>
        <Outlet /> {/* This renders child routes like login, signup, dashboard */}
      </main>
    </div>
  );
};

export default AuthLayout;
