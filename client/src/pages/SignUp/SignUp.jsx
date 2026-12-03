import React, { useEffect, useState } from 'react';
import styles from './Signup.module.css';
import { useLocation, useNavigate } from 'react-router-dom';
import { signUpAPI } from '../../utils/APIs';
import { useAuth } from '../../contexts/AuthContext';

const Signup = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', username: '', password: '' });
  const [error, setError] = useState('');
  const { login, storeAccess, storeRole } = useAuth();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const location = useLocation();
  const from = location.state?.from?.pathname || "/dashboard/";

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/dashboard/", { replace: true });
    } else {
      setCheckingAuth(false); // User is not logged in, show login form
    }
  }, [navigate]);

  const handleChange = e => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setCheckingAuth(true);

    try {
      const res = await fetch(`${signUpAPI}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const data = await res.json();
      console.log('Response:', data);
      if (!res.ok) throw new Error(data.message || 'Signup failed');

      localStorage.setItem('token', data.token);
      login(data.token);
      storeAccess(data.access);
      storeRole(data.role);
      // navigate('/dashboard/');
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingAuth(false);
    }
  };

  if (checkingAuth) {
    return <div>Loading...</div>; // Or a spinner
  }

  return (
    <div className={styles.container}>
      <form className={styles.signupBox} onSubmit={handleSubmit}>
        <h2>Sign Up</h2>

        {error && <div className={styles.error}>{error}</div>}

        <input
          type="text"
          name="name"
          placeholder="Full Name"
          required
          value={formData.name}
          onChange={handleChange}
        />

        <input
          type="text"
          name="username"
          placeholder="Username"
          required
          value={formData.username}
          onChange={handleChange}
        />

        <input
          type="password"
          name="password"
          placeholder="Password"
          required
          value={formData.password}
          onChange={handleChange}
        />

        <button type="submit">Create Account</button>
        <p className={styles.redirect}>Already have an account? <a href="/dashboard">Log in</a></p>
      </form>
    </div>
  );
};

export default Signup;
