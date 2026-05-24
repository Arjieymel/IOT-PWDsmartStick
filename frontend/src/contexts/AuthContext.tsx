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
                localStorage.setItem("token", res.data.token);
                // Keep auth state as the backend user object.
                setUser(res.data.user);
                return res.data;
            }

            console.error("Unexpected status error occurred during logging user in:", res.status);
            return null;
        } catch (error) {
            console.error("Unexpected error occurred while logging user in:", error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            // Attempt server-side token revocation. Even if it fails (expired/invalid token, network error),
            // we still clear client auth state to prevent protected routes access.
            await AuthService.logout();
        } catch (error) {
            console.warn("Logout API call failed; clearing client auth state anyway:", error);
        } finally {
            localStorage.removeItem("token");
            sessionStorage.clear();
            setUser(null);
        }
    };

    const checkAuth = async () => {
        setLoading(true);

        const token = localStorage.getItem("token");
        console.log("[AuthContext] checkAuth start. tokenPresent=", !!token);

        if (!token) {
            setUser(null);
            setLoading(false);
            return;
        }

        try {
            const res = await AuthService.me();
            console.log("[AuthContext] /auth/me status=", res.status, "user=", res.data?.user);

            if (res.status === 200) {
                setUser(res.data.user);
            } else {
                console.warn("[AuthContext] /auth/me non-200; keeping token for now. status=", res.status);
                // Avoid clearing token on weird/non-200 responses during hydration.
                setUser(null);
            }
        } catch (error: any) {
            const status = error?.response?.status;
            const serverMessage = error?.response?.data?.message;
            console.warn("[AuthContext] /auth/me failed.", { status, serverMessage, error });

            // Important: only remove token when we are confident it is invalid.
            // Keep token on transient errors (network/5xx) to prevent refresh loops.
            if (status === 401) {
                console.warn("[AuthContext] /auth/me returned 401 -> clearing token.");
                localStorage.removeItem("token");
            }

            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void checkAuth();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};
