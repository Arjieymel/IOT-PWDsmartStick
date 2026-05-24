import { createContext, useState, useEffect, type FC, type ReactNode, useContext } from "react";

import AuthService from "../Services/AuthService";

interface AuthContextType {
    user: any | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<any>;
    logout: () => Promise<void>;
}


export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<any | null>(null);
    const [loading, setLoading] = useState(true);

    const login = async (username: string, password: string) => {
        try {
            const res = await AuthService.login({ username, password });

            if (res.status === 200) {
                localStorage.setItem('token', res.data.token);
                // Keep auth state as the backend user object.
                setUser(res.data.user);
                return res.data;
            }

            console.error('Unexpected status error occurred during logging user in:', res.status);
            return null;
        } catch (error) {
            console.error('Unexpected error occurred while logging user in:', error);
            throw error;
        }
    };


    const logout = async () => {
        try {
            // Attempt server-side token revocation. Even if it fails (expired/invalid token, network error),
            // we still clear client auth state to prevent protected routes access.
            await AuthService.logout();
        } catch (error) {
            console.warn('Logout API call failed; clearing client auth state anyway:', error);
        } finally {
            localStorage.removeItem('token');
            sessionStorage.clear();
            setUser(null);
        }
    };

    const checkAuth = async () => {
        setLoading(true);

        const token = localStorage.getItem('token');

        if (token) {
            try {
                const res = await AuthService.me();

                if (res.status === 200) {

                    setUser(res.data.user);

                } else {
                    setUser(null);
                    localStorage.removeItem('token');
                    console.error('Unexpected status error occurred during authentication check:', res.status);
                }
            } catch (error) {
                setUser(null);
                localStorage.removeItem('token');
                console.error('Unexpected server error occurred during authentication check:', error);
            }
            setLoading(false);
        } else {
            setUser(null);
            setLoading(false);
        }

    };

    useEffect(() => {
        checkAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};