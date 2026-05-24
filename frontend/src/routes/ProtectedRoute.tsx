import type { FC, ReactNode } from "react";
import { useAuth } from "../contexts/AuthContext";
import Spinner from "../components/Spinner/Spinner";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles?: Array<"admin" | "user">;
    requiredRole?: "admin" | "user"; // backward compatible
}

const ProtectedRoute: FC<ProtectedRouteProps> = ({ children, allowedRoles, requiredRole }) => {
    const { user, loading } = useAuth();


    // While auth is rehydrating, never redirect.
    if (loading) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
                <Spinner size="lg" />
            </div>
        );
    }

    // If there is no token at all, we can safely redirect to login.
    // Important: do NOT redirect just because `user` is temporarily null.
    const token = localStorage.getItem("token");
    if (!token) {
        console.warn("[ProtectedRoute] redirecting to /login: token missing");
        return <Navigate to="/login" replace />;
    }

    // Token exists, but user is null: avoid redirect loops.
    // Let AuthProvider's checkAuth finish and/or show a loading UI.
    if (!user) {
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
                <Spinner size="lg" />
            </div>
        );
    }

    const role = (user?.role ?? "").toString().toLowerCase();

    // If role is missing, wait (avoid false unauthorized redirects during refresh).
    if (!role) {
        console.warn("[ProtectedRoute] waiting: missing role in user");
        return (
            <div className="fixed inset-0 flex items-center justify-center bg-white z-50">
                <Spinner size="lg" />
            </div>
        );
    }

    const allowed = allowedRoles
        ? allowedRoles.map((r) => r.toLowerCase())
        : requiredRole
            ? [requiredRole.toLowerCase()]
            : undefined;

    if (allowed && !allowed.includes(role)) {
        console.warn("[ProtectedRoute] unauthorized redirect", {
            role,
            allowedRoles: allowedRoles ?? (requiredRole ? [requiredRole] : undefined),
        });
        return <Navigate to="/unauthorized" replace />;
    }


    return <>{children}</>;
};


export default ProtectedRoute;





