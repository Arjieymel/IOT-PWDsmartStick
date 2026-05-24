import type { FC, ReactNode } from "react";
import { useAuth } from "../contexts/AuthContext";
import Spinner from "../components/Spinner/Spinner";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
    children: ReactNode;
    requiredRole?: 'admin' | 'user';
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ children, requiredRole }) => {
    const { user, loading } = useAuth();

    const role = (user?.role ?? "").toString().toLowerCase();

    if (loading) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
                <Spinner size="lg" />
            </div>
        );
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (requiredRole && requiredRole.toLowerCase() !== role) {
        // Prevent redirect loops/white screens. Send users to a safe page.
        return <Navigate to={role === "admin" ? "/users" : "/logs"} replace />;
    }

    return <>{children}</>;
};

export default ProtectedRoute;