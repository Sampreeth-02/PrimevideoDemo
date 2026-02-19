import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Login page.
 * Validates email format and password presence.
 * Redirects back to the page the user was trying to access, or /browse.
 */
export function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = (location.state as { from?: string })?.from ?? '/browse';

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRx.test(email)) { setError('Please enter a valid email address.'); return; }
        if (!password) { setError('Please enter your password.'); return; }

        setLoading(true);
        setError(null);
        await new Promise((r) => setTimeout(r, 500));

        const authErr = login(email.trim(), password);
        if (authErr) {
            setError(authErr);
            setLoading(false);
            return;
        }

        navigate(from, { replace: true });
    };

    return (
        <div className="auth-bg" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            {/* Top bar */}
            <header style={{ padding: '20px 4%' }}>
                <span style={{ color: '#e50914', fontWeight: 900, fontSize: '1.8rem', fontStyle: 'italic', letterSpacing: '-1px' }}>
                    NETFLIXDEMO
                </span>
            </header>

            <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                <div className="auth-card">
                    <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '28px' }}>Sign In</h1>

                    {error && <div className="auth-error" style={{ marginBottom: '20px' }}>{error}</div>}

                    <form onSubmit={handleSubmit} noValidate>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Email */}
                            <div className="auth-input-wrapper">
                                <input
                                    id="login-email"
                                    type="email"
                                    className="auth-input"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                                <label htmlFor="login-email">Email address</label>
                            </div>

                            {/* Password */}
                            <div className="auth-input-wrapper">
                                <input
                                    id="login-password"
                                    type="password"
                                    className="auth-input"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                                <label htmlFor="login-password">Password</label>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="auth-btn"
                            disabled={loading}
                            style={{ marginTop: '24px' }}
                        >
                            {loading ? (
                                <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                                    <span style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.4)', borderTopColor: '#fff', borderRadius: '50%', display: 'inline-block', animation: 'spin 0.7s linear infinite' }} />
                                    Signing In…
                                </span>
                            ) : 'Sign In'}
                        </button>
                    </form>

                    <p style={{ marginTop: '24px', color: '#737373', fontSize: '0.95rem' }}>
                        New to Netflix?{' '}
                        <Link to="/signup" style={{ color: '#fff', fontWeight: 500 }}>Sign up now.</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}
