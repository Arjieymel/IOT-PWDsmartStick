import { Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "../layout/AppLayout";
import UserMainPage from "../pages/User/UserMainPage";
import LoginPage from "../pages/Auth/LoginPage";
import { AuthProvider, useAuth } from "../contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import UserLogsPage from "../pages/User/UserLogsPage";
import AdminDashboardPage from "../pages/Admin/AdminDashboardPage";
import UnauthorizedPage from "../pages/UnauthorizedPage";
import NotFoundPage from "../pages/NotFoundPage";
import UserDashboardPage from "../pages/User/UserDashboardPage";

const RoleLanding = () => {
    const { user } = useAuth();
    const role = (user?.role ?? "").toString().toLowerCase();

    if (role === "admin") return <Navigate to="/dashboard" replace />;
    if (role === "user") return <Navigate to="/user-dashboard" replace />;

    return <Navigate to="/unauthorized" replace />;
};

const AppRoutes = () => {
    return (

        <AuthProvider>
            <Routes>

                {/* Public routes */}
                <Route path='/login' element={<LoginPage />} />
                <Route path="/unauthorized" element={<UnauthorizedPage />} />

                <Route element={<ProtectedRoute>
                    <AppLayout />
                </ProtectedRoute>}>

                    {/* Root path: role-based landing */}
                    <Route
                        path="/"
                        element={
                            <RoleLanding />
                        }

                    />


                    <Route
                        path="/dashboard"
                        element={
                            <ProtectedRoute requiredRole="admin">
                                <AdminDashboardPage />
                            </ProtectedRoute>
                        }
                    />


                    {/* NOTE: user landing handled via /user-dashboard or /user */}


                    <Route
                        path="/users"
                        element={
                            <ProtectedRoute requiredRole="admin">
                                <UserMainPage />
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/logs"
                        element={
                            <ProtectedRoute requiredRole="admin">
                                <UserLogsPage />
                            </ProtectedRoute>
                        }
                    />

                    {/* User routes */}
                    <Route
                        path="/user-dashboard"
                        element={
                            <ProtectedRoute allowedRoles={["user", "admin"]}>
                                <UserDashboardPage />
                            </ProtectedRoute>
                        }
                    />

                    <Route
                        path="/user"
                        element={
                            <ProtectedRoute allowedRoles={["user", "admin"]}>
                                <UserDashboardPage />
                            </ProtectedRoute>
                        }
                    />


                </Route>

                {/* Catch-all */}
                <Route path="*" element={<NotFoundPage />} />

            </Routes>
        </AuthProvider>
    );
};


export default AppRoutes;




