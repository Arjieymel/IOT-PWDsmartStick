import { Route, Routes } from "react-router-dom";
import AppLayout from "../layout/AppLayout";
import UserMainPage from "../pages/User/UserMainPage";
import LoginPage from "../pages/Auth/LoginPage";
import { AuthProvider } from "../contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import UserLogsPage from "../pages/User/UserLogsPage";

const AppRoutes = () => {
    return (
        <>
            <AuthProvider>
                <Routes>
                    <Route path='/' element={<LoginPage />} />
                    <Route path='/login' element={<LoginPage />} />
                    <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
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
                            element={<UserLogsPage />}
                        />
                    </Route>
                </Routes>
            </AuthProvider>
        </>
    );
};

export default AppRoutes;


