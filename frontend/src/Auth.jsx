
import { useState } from 'react';
import {
    loginUser,
    registerUser,
    requestPasswordReset
} from './services/api';
import './Auth.css';

function Auth({ onAuthSuccess }) {
    const [isRegister, setIsRegister] = useState(false);
    const [isForgotPassword, setIsForgotPassword] = useState(false);

    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError('');
        setMessage('');
        setLoading(true);

        try {
            if (isForgotPassword) {
                const response = await requestPasswordReset(email);

                setMessage(
                    typeof response === 'string'
                        ? response
                        : response?.message ||
                        'If an account exists with that email, password reset instructions will be sent.'
                );

                return;
            }

            let user;

            if (isRegister) {
                user = await registerUser(username, email, password);
            } else {
                user = await loginUser(email, password);
            }

            onAuthSuccess(user);
            setPassword('');

        } catch (err) {
            const status = err.status;

            if (isForgotPassword) {
                setError(
                    err.message || 'Unable to process your request. Please try again.'
                );
            } else if (isRegister) {
                setError(
                    err.message || 'Registration failed. Please try again.'
                );
            } else if (status === 401 || status === 403) {
                setError('Invalid email or password. Please try again.');
            } else if (!err.response) {
                setError(
                    'Unable to connect to the server. Please check your connection.'
                );
            } else {
                setError(
                    err.message || 'Login failed. Please try again.'
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const returnToLogin = () => {
        setIsForgotPassword(false);
        setIsRegister(false);
        setPassword('');
        setError('');
        setMessage('');
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-brand">
                    <div className="auth-shield">S</div>
                    <div>
                        <h1>SENTINEL <span>SOC</span></h1>
                        <p>SECURITY OPERATIONS CENTER</p>
                    </div>
                </div>

                <div className="auth-heading">
                    <h2>
                        {isForgotPassword
                            ? 'Forgot your password?'
                            : isRegister
                                ? 'Create your account'
                                : 'Welcome back'}
                    </h2>

                    <p>
                        {isForgotPassword
                            ? 'Enter your registered email address to receive password reset instructions.'
                            : isRegister
                                ? 'Register to access your security dashboard.'
                                : 'Sign in to access your security dashboard.'}
                    </p>
                </div>

                <form onSubmit={handleSubmit}>

                    {!isForgotPassword && isRegister && (
                        <div className="auth-field">
                            <label>Username</label>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Enter your username"
                                required
                            />
                        </div>
                    )}

                    <div className="auth-field">
                        <label>Email address</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                        />
                    </div>

                    {!isForgotPassword && (
                        <div className="auth-field">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                                minLength={6}
                            />
                        </div>
                    )}

                    {error && (
                        <div className="auth-error" role="alert">
                            {error}
                        </div>
                    )}

                    {message && (
                        <div
                            className="auth-success"
                            role="status"
                        >
                            {message}
                        </div>
                    )}

                    {!isRegister && !isForgotPassword && (
                        <div className="auth-forgot">
                            <button
                                type="button"
                                onClick={() => {
                                    setIsForgotPassword(true);
                                    setError('');
                                    setMessage('');
                                    setPassword('');
                                }}
                            >
                                Forgot Password?
                            </button>
                        </div>
                    )}

                    {!message && (
                        <button
                            className="auth-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading
                                ? 'Please wait...'
                                : isForgotPassword
                                    ? 'Send Reset Link'
                                    : isRegister
                                        ? 'Create account'
                                        : 'Sign in'}
                        </button>
                    )}
                </form>

                {isForgotPassword ? (
                    <div className="auth-switch">
                        Remember your password?

                        <button
                            type="button"
                            onClick={returnToLogin}
                        >
                            Back to Login
                        </button>
                    </div>
                ) : (
                    <div className="auth-switch">
                        {isRegister
                            ? 'Already have an account?'
                            : "Don't have an account?"}

                        <button
                            type="button"
                            onClick={() => {
                                setIsRegister(!isRegister);
                                setError('');
                                setMessage('');
                                setPassword('');
                            }}
                        >
                            {isRegister ? 'Sign in' : 'Create account'}
                        </button>
                    </div>
                )}

                <div className="auth-footer">
                    Protected access · SENTINEL SOC
                </div>

            </div>
        </div>
    );
}

export default Auth;
