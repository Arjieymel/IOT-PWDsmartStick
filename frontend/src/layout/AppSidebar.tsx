import { Link } from "react-router-dom";
import { useSidebar } from "../contexts/SidebarContext";
import { useAuth } from "../contexts/AuthContext";

const AppSidebar = () => {
    const { isOpen, toggleSidebar } = useSidebar();
    const { user } = useAuth();

    const role = (user?.role ?? "").toString().toLowerCase();

    const sidebarItems = [
        ...(role === "admin"
            ? [
                {
                    path: '/users',
                    text: 'Users',
                },
                {
                    path: '/logs',
                    text: 'User Logs',
                },
            ]
            : []),
        ...(role === "user"
            ? [
                {
                    path: '/logs',
                    text: 'My Logs',
                },
            ]
            : [])
    ];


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
                className={`fixed top-0 left-0 z-40 h-screen w-64 pt-16 transition-transform duration-300 ease-out
                    ${isOpen ? "-translate-x-full" : "translate-x-0"}
                    bg-slate-900 border-r border-white/10
                    sm:translate-x-0 sm:block`}
                aria-label="Sidebar"
            >
                <div className="h-full px-3 pb-4 overflow-y-auto">
                    <div className="flex items-center justify-between px-2 py-4">
                        <div className="text-white text-sm font-semibold tracking-wide">
                            Dashboard
                        </div>
                    </div>

                    <ul className="mt-2 space-y-1.5 font-medium">
                        {sidebarItems.map((sidebarItem) => (
                            <li key={sidebarItem.path}>
                                <Link
                                    to={sidebarItem.path}
                                    className="group flex items-center gap-3 rounded-xl px-3 py-2.5 text-slate-200 hover:bg-white/5 hover:text-white transition-colors"
                                >
                                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 border border-white/10 text-slate-200 group-hover:border-white/20 group-hover:bg-white/10">
                                        {/* placeholder icon */}
                                        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                            <path d="M12 3v18" />
                                            <path d="M3 12h18" />
                                        </svg>
                                    </span>
                                    <span className="truncate">{sidebarItem.text}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            </aside>
        </>
    )
}

export default AppSidebar;