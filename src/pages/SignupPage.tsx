import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Sign-up page.
 * Validates: name required, email format, password ≥ 8 chars, confirm match.
 * On success, auto-logs the user in and redirects to /browse.
 */
export function SignupPage() {
    const { signup } = useAuth();
    const navigate = useNavigate();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const validate = (): string | null => {
        if (!name.trim()) return 'Name is required.';
        const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRx.test(email)) return 'Please enter a valid email address.';
        if (password.length < 8) return 'Password must be at least 8 characters.';
        if (password !== confirm) return 'Passwords do not match.';
        return null;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        const validErr = validate();
        if (validErr) { setError(validErr); return; }

        setLoading(true);
        setError(null);

        // Simulate slight async delay for UX
        await new Promise((r) => setTimeout(r, 600));

        const authErr = signup(name.trim(), email.trim(), password);
        if (authErr) {
            setError(authErr);
            setLoading(false);
            return;
        }

        navigate('/browse', { replace: true });
    };

    return (
        <div className="auth-bg" style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            {/* Top bar */}
            <header style={{ padding: '20px 4%' }}>
                <span style={{ color: '#e50914', fontWeight: 900, fontSize: '1.8rem', fontStyle: 'italic', letterSpacing: '-1px' }}>
                    NETFLIXDEMO
                </span>
            </header>

            {/* Card */}
            <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                <div className="auth-card">
                    <h1 style={{ fontSize: '2rem', fontWeight: 700, marginBottom: '28px' }}>Sign Up</h1>

                    {error && <div className="auth-error" style={{ marginBottom: '20px' }}>{error}</div>}

                    <form onSubmit={handleSubmit} noValidate>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                            {/* Name */}
                            <div className="auth-input-wrapper">
                                <input
                                    id="signup-name"
                                    type="text"
                                    className="auth-input"
                                    placeholder="Name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                    required
                                />
                                <label htmlFor="signup-name">Name</label>
                            </div>

                            {/* Email */}
                            <div className="auth-input-wrapper">
                                <input
                                    id="signup-email"
                                    type="email"
                                    className="auth-input"
                                    placeholder="Email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                                <label htmlFor="signup-email">Email address</label>
                            </div>

                            {/* Password */}
                            <div className="auth-input-wrapper">
                                <input
                                    id="signup-password"
                                    type="password"
                                    className="auth-input"
                                    placeholder="Password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                                <label htmlFor="signup-password">Password (8+ characters)</label>
                            </div>

                            {/* Confirm Password */}
                            <div className="auth-input-wrapper">
                                <input
                                    id="signup-confirm"
                                    type="password"
                                    className="auth-input"
                                    placeholder="Confirm Password"
                                    value={confirm}
                                    onChange={(e) => setConfirm(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                                <label htmlFor="signup-confirm">Confirm Password</label>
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
                                    Creating Account…
                                </span>
                            ) : 'Sign Up'}
                        </button>
                    </form>

                    <p style={{ marginTop: '24px', color: '#737373', fontSize: '0.95rem' }}>
                        Already have an account?{' '}
                        <Link to="/login" style={{ color: '#fff', fontWeight: 500 }}>Sign in</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}
