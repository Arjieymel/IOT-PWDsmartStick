import { useNavigate } from "react-router-dom";
import { useHeader } from "../contexts/HeaderContext";
import { useSidebar } from "../contexts/SidebarContext";
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { FaBell, FaCog, FaSignOutAlt, FaUserCircle } from "react-icons/fa";

const AppHeader = () => {
    const { isOpen, toggleUserMenu } = useHeader();
    const { toggleSidebar } = useSidebar();
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [isLoading, setIsLoading] = useState(false);

    const handleLogout = async (e: FormEvent) => {
        try {
            e.preventDefault();
            setIsLoading(true);
            await logout();
            navigate("/login", { replace: true });
        } catch (error) {
            // Keep existing behavior; only UI refactor.
            console.error("Unexpected server error occurred during logging out:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUserFullNameFormat = () => {
        if (!user) return "";

        const lastName = user.last_name ?? "";
        const firstName = user.first_name ?? "";
        let fullName = `${lastName}${lastName ? ", " : ""}${firstName}`.trim();

        if (user.middle_name) {
            fullName = fullName ? `${fullName} ${user.middle_name.charAt(0)}.` : `${user.middle_name.charAt(0)}.`;
        }
        if (user.suffix_name) {
            fullName = fullName ? `${fullName} ${user.suffix_name}` : `${user.suffix_name}`;
        }

        return fullName;
    };

    const fullName = useMemo(() => handleUserFullNameFormat(), [user]);

    useEffect(() => {
        if (user) {
            handleUserFullNameFormat();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);

    return (
        <>
            {isOpen && <div className="fixed inset-0 z-40" onClick={toggleUserMenu} />}

            <nav
                className="fixed top-0 left-0 right-0 z-50 h-16 bg-gradient-to-r from-slate-950/80 via-slate-900/70 to-indigo-950/60 backdrop-blur border-b border-white/10"
                aria-label="Top navigation"
            >
                <div className="h-full px-3 sm:px-4 lg:px-6">
                    <div className="h-full flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={toggleSidebar}
                                className="sm:hidden inline-flex items-center justify-center rounded-xl p-2 text-slate-200 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-indigo-400/30 transition"
                                aria-label="Open sidebar"
                            >
                                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M5 7h14" />
                                    <path d="M5 12h14" />
                                    <path d="M5 17h10" />
                                </svg>
                            </button>

                            <div className="flex items-center">
                                <div className="h-9 w-9 rounded-2xl bg-white/10 ring-1 ring-white/10 text-white flex items-center justify-center shadow-lg shadow-indigo-500/15">
                                    <FaUserCircle className="h-5 w-5 text-indigo-200" />
                                </div>
                                <h1 className="ml-3 text-base sm:text-lg font-semibold text-white/95 truncate">SafeWay IoT Navigator</h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                className="hidden sm:inline-flex items-center justify-center rounded-xl h-10 w-10 text-slate-200 hover:bg-white/10 transition"
                                aria-label="Notifications"
                            >
                                <FaBell className="h-5 w-5" />
                            </button>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={toggleUserMenu}
                                    className="flex items-center justify-center h-10 w-10 rounded-full overflow-hidden border border-white/10 hover:bg-white/10 transition"
                                    aria-haspopup="menu"
                                    aria-expanded={isOpen}
                                >
                                    <img
                                        className="h-full w-full object-cover"
                                        src="https://flowbite.com/docs/images/people/profile-picture-5.jpg"
                                        alt="user photo"
                                    />
                                </button>

                                <div
                                    className={`absolute right-0 mt-2 w-64 rounded-2xl shadow-2xl shadow-black/40 border border-white/10 bg-slate-950/90 overflow-hidden backdrop-blur ${isOpen ? "block" : "hidden"}`}
                                    role="menu"
                                >
                                    <div className="px-4 py-3 border-b border-white/10" role="none">
                                        <p className="text-sm font-semibold text-white/95 truncate" role="none">
                                            {fullName}
                                        </p>
                                        <p className="text-xs text-indigo-200/70 truncate" role="none">
                                            Admin Interface
                                        </p>
                                    </div>

                                    <div className="py-2">
                                        <button
                                            type="button"
                                            className="w-full text-left px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                                            role="menuitem"
                                            disabled={isLoading}
                                            onClick={() => {
                                                // No settings route in current app; keep UI-only.
                                                toggleUserMenu();
                                            }}
                                        >
                                            <FaCog className="h-4 w-4 text-indigo-200" />
                                            Settings
                                        </button>

                                        <button
                                            type="button"
                                            className="w-full text-left px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                                            role="menuitem"
                                            onClick={handleLogout}
                                            disabled={isLoading}
                                        >
                                            <FaSignOutAlt className="h-4 w-4 text-rose-200" />
                                            {isLoading ? "Signing Out..." : "Sign Out"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </nav>
        </>
    );
};

export default AppHeader;

