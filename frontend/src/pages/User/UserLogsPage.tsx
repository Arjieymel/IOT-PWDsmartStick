import { useEffect, useState } from "react";


import LogsService from "../../Services/LogsService";
import type { UserLog } from "../../interfaces/UserLogInterface";

import { useAuth } from "../../contexts/AuthContext";


const UserLogsPage = () => {
    // Role-based rendering is handled by routing + backend authorization.
    useAuth();

    const [logs, setLogs] = useState<UserLog[]>([]);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);







    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                setIsLoading(true);
                setError(null);


                const res = await LogsService.getUserLogs(20);
                // eslint-disable-next-line no-console
                console.log("[UserLogsPage] res.data", res.data);

                const data = res.data?.logs?.data ?? [];
                // eslint-disable-next-line no-console
                console.log("[UserLogsPage] mapped logs", data);

                if (!cancelled) setLogs(data);
            } catch (e: any) {
                if (!cancelled) setError(e?.response?.data?.message ?? "Failed to load logs.");
            } finally {
                if (!cancelled) setIsLoading(false);
            }

        };

        void load();

        return () => {
            cancelled = true;
        };
    }, []);



    if (error) {
        return (
            <div className="p-4">
                <p className="text-rose-600">{error}</p>
            </div>
        );
    }

    return (
        <div className="p-0 sm:p-2">
            <div className="mb-4">
                <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">User Activity Logs</h1>
                <p className="text-slate-600 text-sm mt-1">Audit trail of user actions and system events.</p>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="p-4 sm:p-5 border-b border-slate-100">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium text-slate-800">Recent activity</p>
                        <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">{logs.length} entries</span>
                    </div>
                </div>

                {logs.length === 0 ? (
                    <div className="p-6 text-slate-600">{isLoading ? "Loading..." : "No activity logs found."}</div>
                ) : (


                    <div className="overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <thead className="text-xs uppercase bg-slate-50 text-slate-600">
                                <tr>
                                    <th className="px-4 py-3">Log ID</th>
                                    <th className="px-4 py-3">User ID</th>
                                    <th className="px-4 py-3">User</th>
                                    <th className="px-4 py-3">Email</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Activity</th>
                                    <th className="px-4 py-3">Timestamp</th>
                                </tr>
                            </thead>
                            <tbody>
                                {logs.map((log, idx) => (
                                    <tr
                                        key={log.id}
                                        className={`border-b last:border-b-0 transition-colors ${idx % 2 === 0 ? "bg-white" : "bg-slate-50"} hover:bg-indigo-50/60`}
                                    >
                                        <td className="px-4 py-3 font-medium text-slate-800">{log.id}</td>
                                        <td className="px-4 py-3 text-slate-700">{log.user_id || "N/A"}</td>
                                        <td className="px-4 py-3 text-slate-700">{log.user?.name ?? "Unknown User"}</td>
                                        <td className="px-4 py-3 text-slate-700">{log.user?.email ?? "Unknown"}</td>
                                        <td className="px-4 py-3">
                                            <span className="text-xs px-2 py-1 rounded-full border border-slate-200 text-slate-700 bg-white/60">{log.user?.role ?? ""}</span>
                                        </td>
                                        <td className="px-4 py-3 text-slate-700">{log.activity}</td>
                                        <td className="px-4 py-3 text-slate-700">{log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserLogsPage;





