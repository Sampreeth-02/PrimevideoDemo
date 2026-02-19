import { createContext, useContext, useState, useCallback, type ReactNode } from 'react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface User {
    name: string;
    email: string;
}

interface AuthContextValue {
    user: User | null;
    login: (email: string, password: string) => string | null;
    signup: (name: string, email: string, password: string) => string | null;
    logout: () => void;
    isAuthenticated: boolean;
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

// ─── Storage helpers ──────────────────────────────────────────────────────────
const USERS_KEY = 'nfx_users';
const SESSION_KEY = 'nfx_session';

interface StoredUser {
    name: string;
    email: string;
    password: string;
}

function getUsers(): StoredUser[] {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]');
    } catch {
        return [];
    }
}

function saveUser(user: StoredUser): void {
    const users = getUsers();
    users.push(user);
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getSession(): User | null {
    try {
        const raw = localStorage.getItem(SESSION_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

// ─── Provider ─────────────────────────────────────────────────────────────────
export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(getSession);

    /** Returns an error string or null on success */
    const signup = useCallback(
        (name: string, email: string, password: string): string | null => {
            const users = getUsers();
            if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
                return 'An account with this email already exists.';
            }
            const newUser: StoredUser = { name, email, password };
            saveUser(newUser);

            // Auto-login after signup
            const sessionUser: User = { name, email };
            localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
            setUser(sessionUser);
            return null;
        },
        []
    );

    /** Returns an error string or null on success */
    const login = useCallback(
        (email: string, password: string): string | null => {
            const users = getUsers();
            const found = users.find(
                (u) =>
                    u.email.toLowerCase() === email.toLowerCase() &&
                    u.password === password
            );
            if (!found) return 'Invalid email or password.';

            const sessionUser: User = { name: found.name, email: found.email };
            localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser));
            setUser(sessionUser);
            return null;
        },
        []
    );

    const logout = useCallback(() => {
        localStorage.removeItem(SESSION_KEY);
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider
            value={{ user, login, signup, logout, isAuthenticated: user !== null }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// ─── Hook ─────────────────────────────────────────────────────────────────────
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
    return ctx;
}
