import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * Fixed top navigation bar.
 * - Becomes solid black after scrolling 60px
 * - Shows logged-in user's name
 * - Provides a logout button
 */
export function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [scrolled, setScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 60);
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/login', { replace: true });
    };

    return (
        <nav className={`navbar navbar-gradient ${scrolled ? 'scrolled' : ''}`}>
            {/* Logo */}
            <Link to="/browse" className="navbar-logo">
                NETFLIXDEMO
            </Link>

            {/* Right side */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                {user && (
                    <>
                        {/* Avatar + Name */}
                        <div
                            style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}
                            onClick={() => setMenuOpen((o) => !o)}
                        >
                            <div
                                style={{
                                    width: 34,
                                    height: 34,
                                    borderRadius: 4,
                                    background: 'linear-gradient(135deg, #e50914, #b00610)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontWeight: 700,
                                    fontSize: '0.85rem',
                                    flexShrink: 0,
                                }}
                            >
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <span style={{ color: '#fff', fontSize: '0.9rem', display: 'none' }}
                                className="hidden sm:block">
                                {user.name}
                            </span>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"
                                style={{ color: '#fff', transform: menuOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
                                <path d="M7 10l5 5 5-5z" />
                            </svg>
                        </div>

                        {/* Dropdown */}
                        {menuOpen && (
                            <div style={{
                                position: 'absolute', top: 64, right: '4%',
                                background: 'rgba(0,0,0,0.9)',
                                border: '1px solid rgba(255,255,255,0.15)',
                                borderRadius: 6,
                                minWidth: 180,
                                zIndex: 200,
                                overflow: 'hidden',
                            }}>
                                <div style={{ padding: '12px 16px', color: '#b3b3b3', fontSize: '0.85rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    {user.email}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    style={{
                                        width: '100%', padding: '12px 16px', background: 'transparent',
                                        border: 'none', color: '#fff', cursor: 'pointer',
                                        textAlign: 'left', fontSize: '0.9rem', transition: 'background 0.2s',
                                    }}
                                    onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.1)')}
                                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                >
                                    Sign out of Netflix
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </nav>
    );
}
