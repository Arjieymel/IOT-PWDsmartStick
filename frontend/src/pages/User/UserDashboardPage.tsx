import { useMemo } from "react";
import { useAuth } from "../../contexts/AuthContext";

const UserDashboardPage = () => {
    const { user } = useAuth();
    const role = useMemo(() => (user?.role ?? "").toString().toLowerCase(), [user?.role]);
    const firstName = useMemo(() => user?.first_name ?? user?.name ?? "there", [user]);


    const profileItems = [
        { label: "Username", value: user?.username ?? "N/A" },
        { label: "Email", value: user?.email ?? "N/A" },
        { label: "Role", value: role || "user" },
    ];

    return (
        <div className="w-full">
            <div className="mb-5">
                <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">User Dashboard</h1>
                <p className="text-slate-600 text-sm mt-1">Welcome back, {firstName}!</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <section className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white shadow-sm p-5">
                    <div className="flex items-start justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-slate-700">Overview</p>
                            <p className="text-lg font-semibold text-slate-900 mt-1">Your account at a glance</p>
                        </div>
                        <div className="px-4 py-2 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-800 text-sm font-semibold">
                            {role ? role.toUpperCase() : "USER"}
                        </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {profileItems.map((item) => (
                            <div key={item.label} className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                                <p className="text-xs text-slate-500">{item.label}</p>
                                <p className="text-sm font-semibold text-slate-900 mt-1 truncate">{item.value}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-blue-50 border border-indigo-100 p-4">
                        <p className="text-sm font-medium text-indigo-900">Next steps</p>
                        <p className="text-sm text-indigo-800/80 mt-1">
                            You can review your activity logs from the sidebar.
                        </p>
                    </div>
                </section>

                <aside className="rounded-3xl border border-slate-200 bg-white shadow-sm p-5">
                    <p className="text-sm font-medium text-slate-700">Quick actions</p>
                    <div className="mt-4 space-y-3">
                        <div className="rounded-2xl border border-slate-100 p-4">
                            <p className="text-sm font-semibold text-slate-900">View activity logs</p>
                            <p className="text-sm text-slate-600 mt-1">Check recent system and account events.</p>
                        </div>
                        <div className="rounded-2xl border border-slate-100 p-4">
                            <p className="text-sm font-semibold text-slate-900">Profile settings</p>
                            <p className="text-sm text-slate-600 mt-1">Update details if needed.</p>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default UserDashboardPage;

