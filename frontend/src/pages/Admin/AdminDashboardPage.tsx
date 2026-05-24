import { useEffect, useMemo, useState } from "react";
import { useAuth } from "../../contexts/AuthContext";
import DevicesService, { type Device, type PaginatedDevicesResponse } from "../../Services/DevicesService";

// Minimal dashboard scaffold: shows online/offline and battery avg.
// Chart UI can be layered later.
const AdminDashboardPage = () => {
    const { user } = useAuth();
    const role = (user?.role ?? "").toString().toLowerCase();

    const [devices, setDevices] = useState<Device[]>([]);
    // loading state retained for future UI; setDevices calls are enough for this page UI.
    const [, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const isAdmin = useMemo(() => role === "admin", [role]);

    useEffect(() => {
        if (!isAdmin) return;

        let cancelled = false;

        const load = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await DevicesService.getDevices(50);
                const data = (res.data as PaginatedDevicesResponse).devices?.data ?? [];
                if (!cancelled) setDevices(data);
            } catch (e: any) {
                if (!cancelled) setError(e?.response?.data?.message ?? "Failed to load dashboard.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void load();

        return () => {
            cancelled = true;
        };
    }, [isAdmin]);

    if (!isAdmin) return null;


    if (error) return <div className="p-4 text-red-600">{error}</div>;

    const online = devices.filter((d) => d.is_online).length;
    const offline = devices.length - online;
    const batteryAvg = devices.length
        ? Math.round(
            devices.reduce((acc, d) => acc + (typeof d.battery_level === "number" ? d.battery_level : 0), 0) /
            devices.length,
        )
        : 0;

    return (
        <div>
            <div className="mb-4">
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-semibold text-slate-900">Admin Dashboard</h1>
                        <p className="text-slate-600 text-sm mt-1">Device status overview, battery health, and activity insights.</p>
                    </div>

                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="group rounded-3xl bg-white border border-slate-200 shadow-sm p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Total devices</p>
                            <p className="text-2xl sm:text-3xl font-semibold text-slate-900">{devices.length}</p>
                        </div>
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-b from-indigo-500/20 to-blue-500/10 ring-1 ring-indigo-300/25 flex items-center justify-center">
                            <span className="text-indigo-700 font-bold text-lg">IoT</span>
                        </div>
                    </div>
                    <div className="mt-4 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full w-2/3 bg-gradient-to-r from-indigo-500 to-blue-500" />
                    </div>
                </div>

                <div className="group rounded-3xl bg-white border border-slate-200 shadow-sm p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-emerald-500/10">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Online</p>
                            <p className="text-2xl sm:text-3xl font-semibold text-emerald-600">{online}</p>
                        </div>
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-b from-emerald-500/20 to-teal-500/10 ring-1 ring-emerald-300/25 flex items-center justify-center">
                            <span className="text-emerald-700 font-bold text-lg">✓</span>
                        </div>
                    </div>
                    <div className="mt-4 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full w-3/4 bg-gradient-to-r from-emerald-500 to-teal-500" />
                    </div>
                </div>

                <div className="group rounded-3xl bg-white border border-slate-200 shadow-sm p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-rose-500/10">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-slate-500">Offline</p>
                            <p className="text-2xl sm:text-3xl font-semibold text-rose-600">{offline}</p>
                        </div>
                        <div className="h-12 w-12 rounded-2xl bg-gradient-to-b from-rose-500/20 to-orange-500/10 ring-1 ring-rose-300/25 flex items-center justify-center">
                            <span className="text-rose-700 font-bold text-lg">!</span>
                        </div>
                    </div>
                    <div className="mt-4 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full w-1/3 bg-gradient-to-r from-rose-500 to-orange-500" />
                    </div>
                </div>
            </div>

            <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="lg:col-span-2 rounded-3xl bg-white border border-slate-200 shadow-sm p-5">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <p className="text-sm text-slate-500">Battery health</p>
                            <p className="text-xl font-semibold text-slate-900">Average battery: {batteryAvg}%</p>
                        </div>
                        <button
                            type="button"
                            className="px-4 py-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 text-white text-sm font-semibold shadow-sm shadow-indigo-500/20 hover:scale-[1.02] transition-transform duration-150"
                        >
                            View trends
                        </button>
                    </div>
                    <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-2xl bg-indigo-50 border border-indigo-100 p-4">
                            <p className="text-xs text-indigo-700 font-medium">Healthy</p>
                            <p className="text-lg font-semibold text-indigo-900">~ {Math.max(0, Math.min(100, batteryAvg))}%</p>
                        </div>
                        <div className="rounded-2xl bg-sky-50 border border-sky-100 p-4">
                            <p className="text-xs text-sky-700 font-medium">Stable</p>
                            <p className="text-lg font-semibold text-sky-900">Auto-refresh</p>
                        </div>
                        <div className="rounded-2xl bg-slate-50 border border-slate-100 p-4">
                            <p className="text-xs text-slate-700 font-medium">Insights</p>
                            <p className="text-lg font-semibold text-slate-900">Scalable UI</p>
                        </div>
                    </div>
                </div>

                <div className="rounded-3xl bg-white border border-slate-200 shadow-sm p-5">
                    <p className="text-sm text-slate-500">Notifications</p>
                    <p className="text-lg font-semibold text-slate-900 mt-1">System alerts</p>
                    <div className="mt-4 space-y-3">
                        {[
                            { title: "Battery drop detected", desc: "Monitor devices below 20% battery.", tone: "bg-rose-50 border-rose-100 text-rose-700" },
                            { title: "New login activity", desc: "Review audit logs for unusual access.", tone: "bg-indigo-50 border-indigo-100 text-indigo-700" },
                        ].map((n, i) => (
                            <div key={i} className={`rounded-2xl border p-4 ${n.tone} `}>
                                <p className="text-sm font-semibold">{n.title}</p>
                                <p className="text-sm opacity-90 mt-1">{n.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-6">
                <div className="text-sm text-slate-500 mb-2">(Scaffold) Next: charts + trends + alerts panel</div>
            </div>
        </div>
    );
};

export default AdminDashboardPage;

