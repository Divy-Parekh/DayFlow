import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/useRedux';
import { useLoginMutation } from '../../app/api/authApi';
import { setCredentials } from '../../app/slices/authSlice';
import './Auth.css';

export function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const { isAuthenticated } = useAppSelector((state) => state.auth);

    const [login, { isLoading }] = useLoginMutation();

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const result = await login({ email, password }).unwrap();

            if (result.success && result.data) {
                dispatch(setCredentials({
                    user: result.data.user,
                    token: result.data.token,
                }));
                navigate('/dashboard');
            } else {
                setError(result.message || 'Login failed');
            }
        } catch (err: any) {
            setError(err?.data?.message || 'Login failed. Please try again.');
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-container">
                <div className="auth-card">
                    <div className="auth-header">
                        <div className="auth-logo">
                            <span className="auth-logo-icon">⚡</span>
                            <span className="auth-logo-text">DayFlow</span>
                        </div>
                        <p className="auth-tagline">Every workday, perfectly aligned.</p>
                    </div>

                    <form className="auth-form" onSubmit={handleSubmit}>
                        <h2 className="auth-title">Welcome back</h2>
                        <p className="auth-subtitle">Sign in to your account</p>

                        {error && (
                            <div className="auth-error">
                                <span>⚠️</span>
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="form-group">
                            <label className="form-label" htmlFor="email">Email</label>
                            <input
                                id="email"
                                type="email"
                                className="form-input"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                className="form-input"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary auth-submit"
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <>
                                    <span className="spinner"></span>
                                    <span>Signing in...</span>
                                </>
                            ) : (
                                'Sign In'
                            )}
                        </button>
                    </form>

                    <div className="auth-footer">
                        <p>Demo Credentials:</p>
                        <div className="demo-creds">
                            <span>Admin: admin@dayflow.com / password@123</span>
                            <span>HR: hr@dayflow.com / password@123</span>
                            <span>Employee: john.doe@dayflow.com / password@123</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="auth-background">
                <div className="auth-bg-gradient"></div>
                <div className="auth-bg-pattern"></div>
            </div>
        </div>
    );
}

export default Login;
