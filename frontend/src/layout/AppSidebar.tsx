import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSidebar } from "../contexts/SidebarContext";
import { useAuth } from "../contexts/AuthContext";
import { useMemo } from "react";
import {
    FaBell,
    FaCog,
    FaDoorOpen,
    FaListAlt,
    FaTachometerAlt,
    FaUsers,
} from "react-icons/fa";


const AppSidebar = () => {
    const { isOpen, toggleSidebar } = useSidebar();
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const role = (user?.role ?? "").toString().toLowerCase();

    const sidebarItems = useMemo(() => {
        if (role !== "admin") return [] as Array<{ path: string; text: string; icon: React.ReactNode }>;

        return [
            {
                path: "/dashboard",
                text: "Dashboard",
                icon: <FaTachometerAlt className="h-4 w-4" />,
            },
            {
                path: "/users",
                text: "Users",
                icon: <FaUsers className="h-4 w-4" />,
            },
            {
                path: "/logs",
                text: "User Logs",
                icon: <FaListAlt className="h-4 w-4" />,
            },
            {
                path: "#",
                text: "Notifications",
                icon: <FaBell className="h-4 w-4" />,
            },
            {
                path: "#",
                text: "Settings",
                icon: <FaCog className="h-4 w-4" />,
            },
        ];
    }, [role]);

    const isActive = (path: string) => {
        if (path === "/dashboard") return location.pathname === "/dashboard" || location.pathname === "/";
        return location.pathname === path;
    };

    const handleLogout = async () => {
        await logout();
        navigate("/login", { replace: true });
    };

    return (
        <>
            {/* mobile overlay */}
            {!isOpen && (
                <div
                    className="fixed inset-0 z-30 bg-black/30 backdrop-blur-sm sm:hidden"
                    onClick={toggleSidebar}
                />
            )}

            <aside
                id="logo-sidebar"
                className={`fixed top-0 left-0 z-40 h-screen w-72 pt-16 transition-transform duration-300 ease-out
          ${isOpen ? "-translate-x-full" : "translate-x-0"}
          bg-gradient-to-b ${"from-indigo-950 via-blue-950 to-slate-950"}
          border-r border-white/10
          sm:translate-x-0 sm:block`}
                aria-label="Sidebar"
            >
                <div className="h-full px-4 pb-4 overflow-y-auto">
                    <div className="flex items-center justify-between px-1 py-4">
                        <div className="flex items-center gap-3">


                        </div>
                    </div>

                    <ul className="mt-3 space-y-1.5">
                        {sidebarItems.map((item) => {
                            const active = item.path !== "#" && isActive(item.path);
                            const disabled = item.path === "#";

                            return (
                                <li key={item.text}>
                                    {disabled ? (
                                        <div
                                            className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-slate-200 transition-all duration-200 ring-1 ring-transparent hover:ring-white/15 hover:bg-white/5 ${active ? "bg-white/10 ring-white/25" : ""}`}
                                        >
                                            <span
                                                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10 text-indigo-100/90 group-hover:bg-white/10 group-hover:ring-white/20 ${active ? "bg-gradient-to-b from-indigo-500/20 to-blue-500/10 ring-indigo-300/30" : ""}`}
                                            >
                                                {item.icon}
                                            </span>
                                            <span className="truncate text-sm font-medium">{item.text}</span>
                                            <span className="ml-auto text-xs text-indigo-200/70">Soon</span>
                                        </div>
                                    ) : (
                                        <Link
                                            to={item.path}
                                            onClick={() => {
                                                if (!isOpen) return;
                                                toggleSidebar();
                                            }}
                                            className={`group flex items-center gap-3 rounded-2xl px-3 py-2.5 transition-all duration-200 ring-1 ring-transparent hover:ring-white/15 hover:bg-white/5 ${active ? "bg-white/10 ring-white/25" : ""}`}
                                        >
                                            <span
                                                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10 text-indigo-100/90 group-hover:bg-white/10 group-hover:ring-white/20 ${active ? "bg-gradient-to-b from-indigo-500/20 to-blue-500/10 ring-indigo-300/30" : ""}`}
                                            >
                                                {item.icon}
                                            </span>
                                            <span className={`truncate text-sm font-medium ${active ? "text-white" : "text-slate-200 group-hover:text-white"}`}> {item.text}</span>
                                            {active && (
                                                <span className="ml-auto h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_20px_rgba(129,140,248,0.65)]" />
                                            )}
                                        </Link>
                                    )}
                                </li>
                            );
                        })}
                    </ul>

                    <div className="mt-6">
                        <button
                            type="button"
                            onClick={() => {
                                void handleLogout();
                                if (!isOpen) return;
                                toggleSidebar();
                            }}
                            className="w-full group flex items-center gap-3 rounded-2xl px-3 py-2.5 text-slate-200 transition-all duration-200 ring-1 ring-white/10 hover:ring-indigo-300/30 hover:bg-white/5"
                        >
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 ring-1 ring-white/10 text-indigo-100/90 group-hover:bg-white/10 group-hover:ring-white/20">
                                <FaDoorOpen className="h-4 w-4" />
                            </span>
                            <span className="truncate text-sm font-medium">Logout</span>
                        </button>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default AppSidebar;

