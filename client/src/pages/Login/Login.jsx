import React, { useEffect, useState } from 'react';
import styles from './Login.module.css'; // import CSS module
import { useLocation, useNavigate } from 'react-router-dom';
import { loginAPI } from '../../utils/APIs';
import { useAuth } from '../../contexts/AuthContext';

const Login = () => {
    const { login, storeAccess, storeRole } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || "/dashboard/";
    const [checkingAuth, setCheckingAuth] = useState(true);

    const [formData, setFormData] = useState({ username: '', password: '' });
    const [error, setError] = useState('');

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
        // localStorage.setItem('token', 'loggedIn'); // Clear any existing token
        //  navigate('/dashboard/');
        try {
            const res = await fetch(`${loginAPI}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            const data = await res.json();
            console.log('Response:', data);
            if (!res.ok) throw new Error(data.message || 'Login failed');

            // localStorage.setItem('token', data.token);
            login(data.token);

            // console.log(data);
            storeAccess(data.access);
            storeRole(data.role);
            navigate(from, { replace: true });
        } catch (err) {
            console.log(err);
            setError(err.message);
        } finally {
            console.log('Login attempt:', formData);
            setFormData({ username: '', password: '' }); // Reset form data after submission
            setCheckingAuth(false);
        }
    };

    if (checkingAuth) {
        return <div>Loading...</div>; // Or a spinner
    }

    return (
        <div className={styles.container}>
            <form className={styles.loginBox} onSubmit={handleSubmit}>
                <h2>Login</h2>

                {error && <div className={styles.error}>{error}</div>}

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

                <button type="submit">Log In</button>
                <p className={styles.redirect}>Don't have an account? <a href="/dashboard/signup">Sign up</a></p>
            </form>
        </div>
    );
};

export default Login;
