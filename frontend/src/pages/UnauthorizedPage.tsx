import { Link } from "react-router-dom";

import { useMemo } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const UnauthorizedPage = () => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const role = useMemo(() => (user?.role ?? "").toString().toLowerCase(), [user?.role]);
    const myDashboardPath = role === "admin" ? "/dashboard" : "/user-dashboard";

    return (
        <div className="p-4 sm:p-6">
            <div className="max-w-2xl mx-auto">
                <h1 className="text-2xl font-semibold text-slate-900">Unauthorized</h1>
                <p className="mt-2 text-slate-600">
                    Your account does not have permission to access this page.
                </p>

                <div className="mt-6 flex flex-col sm:flex-row gap-3">
                    <button
                        type="button"
                        onClick={() => navigate(myDashboardPath)}
                        className="inline-flex items-center justify-center rounded-2xl bg-indigo-600 text-white px-4 py-2.5 text-sm font-semibold hover:opacity-95"
                    >
                        Go to My Dashboard
                    </button>

                    <Link
                        to="/login"
                        className="inline-flex items-center justify-center rounded-2xl bg-white text-slate-900 px-4 py-2.5 text-sm font-semibold border border-slate-200 hover:bg-slate-50"
                    >
                        Login again
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default UnauthorizedPage;


