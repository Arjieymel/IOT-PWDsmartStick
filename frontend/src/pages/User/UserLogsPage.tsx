import { useEffect, useMemo, useState } from "react";

import LogsService from "../../Services/LogsService";
import type { UserLog } from "../../interfaces/UserLogInterface";

import { useAuth } from "../../contexts/AuthContext";


const UserLogsPage = () => {
    const { user } = useAuth();
    const role = (user?.role ?? "").toString().toLowerCase();

    // Role-based rendering only. No client-side filtering of logs.
    // Backend returns all logs for admin, and only own logs for normal users.

    const [logs, setLogs] = useState<UserLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const isAdmin = useMemo(() => role === "admin", [role]);

    useEffect(() => {
        let cancelled = false;

        const load = async () => {
            try {
                setLoading(true);
                setError(null);

                const res = await LogsService.getUserLogs(20);
                // eslint-disable-next-line no-console
                console.log('[UserLogsPage] res.data', res.data);

                const data = res.data?.logs?.data ?? [];
                // eslint-disable-next-line no-console
                console.log('[UserLogsPage] mapped logs', data);

                if (!cancelled) setLogs(data);
            } catch (e: any) {
                if (!cancelled) setError(e?.response?.data?.message ?? "Failed to load logs.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, []);


    if (loading) {
        return (
            <div className="p-4">
                <p>Loading logs...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="p-4">
                <p className="text-red-600">{error}</p>
            </div>
        );
    }

    return (
        <div className="p-4 overflow-x-auto">
            <div className="mb-4">
                <h1 className="text-xl font-semibold">User Activity Logs</h1>
            </div>

            {logs.length === 0 ? (
                <p>No activity logs found.</p>
            ) : isAdmin ? (
                <table className="min-w-full text-sm text-left text-gray-700">
                    <thead className="text-xs uppercase bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-3 py-2">Log ID</th>
                            <th className="px-3 py-2">User ID</th>
                            <th className="px-3 py-2">User</th>
                            <th className="px-3 py-2">Email</th>
                            <th className="px-3 py-2">Role</th>
                            <th className="px-3 py-2">Activity</th>
                            <th className="px-3 py-2">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log) => (
                            <tr key={log.id} className="bg-white border-b">
                                <td className="px-3 py-2">{log.id}</td>
                                <td className="px-3 py-2">{log.user_id || 'N/A'}</td>
                                <td className="px-3 py-2">{log.user?.name ?? "Unknown User"}</td>
                                <td className="px-3 py-2">{log.user?.email ?? "Unknown"}</td>
                                <td className="px-3 py-2">{log.user?.role ?? ""}</td>
                                <td className="px-3 py-2">{log.activity}</td>
                                <td className="px-3 py-2">
                                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <table className="min-w-full text-sm text-left text-gray-700">
                    <thead className="text-xs uppercase bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-3 py-2">Activity</th>
                            <th className="px-3 py-2">Timestamp</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log) => (
                            <tr key={log.id} className="bg-white border-b">
                                <td className="px-3 py-2">{log.activity}</td>
                                <td className="px-3 py-2">
                                    {log.timestamp ? new Date(log.timestamp).toLocaleString() : ""}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
};

export default UserLogsPage;


