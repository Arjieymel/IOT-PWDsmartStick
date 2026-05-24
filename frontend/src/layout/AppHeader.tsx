import { useNavigate } from "react-router-dom";
import { useHeader } from "../contexts/HeaderContext";
import { useSidebar } from "../contexts/SidebarContext";
import { useAuth } from "../contexts/AuthContext";
import { useEffect, useState, type FormEvent } from "react";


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
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Unexpected server error occurred during logging out:', error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleUserFullNameFormat = () => {
        if (!user) return '';

        const lastName = user.last_name ?? '';
        const firstName = user.first_name ?? '';
        let fullName = `${lastName}${lastName ? ', ' : ''}${firstName}`.trim();

        if (user.middle_name) {
            fullName = fullName ? `${fullName} ${user.middle_name.charAt(0)}.` : `${user.middle_name.charAt(0)}.`;
        }
        if (user.suffix_name) {
            fullName = fullName ? `${fullName} ${user.suffix_name}` : `${user.suffix_name}`;
        }

        return fullName;
    };

    useEffect(() => {
        if (user) {
            handleUserFullNameFormat();
        }
    }, [user]);

    return (
        <>
            {isOpen && (
                <div className="fixed inset-0 z-40" onClick={toggleUserMenu} />
            )}

            <nav
                className="fixed top-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur border-b border-slate-200"
                aria-label="Top navigation"
            >
                <div className="h-full px-3 sm:px-4 lg:px-6">
                    <div className="h-full flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={toggleSidebar}
                                className="sm:hidden inline-flex items-center justify-center rounded-lg p-2 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-300"
                                aria-label="Open sidebar"
                            >
                                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M5 7h14" />
                                    <path d="M5 12h14" />
                                    <path d="M5 17h10" />
                                </svg>
                            </button>

                            <div className="flex items-center">
                                <div className="h-9 w-9 rounded-xl bg-slate-900 text-white flex items-center justify-center">
                                    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                        <path d="M12 3v18" />
                                        <path d="M3 12h18" />
                                    </svg>
                                </div>
                                <h1 className="ml-3 text-base sm:text-lg font-semibold text-slate-900 truncate">
                                    Admin Dashboard
                                </h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            {/* notifications placeholder */}
                            <button
                                type="button"
                                className="hidden sm:inline-flex items-center justify-center rounded-xl h-10 w-10 text-slate-700 hover:bg-slate-100"
                                aria-label="Notifications"
                            >
                                <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                                    <path d="M13.73 21a2 2 0 01-3.46 0" />
                                </svg>
                            </button>

                            <div className="relative">
                                <button
                                    type="button"
                                    onClick={toggleUserMenu}
                                    className="flex items-center justify-center h-10 w-10 rounded-full overflow-hidden border border-slate-200 hover:bg-slate-50"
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
                                    className={`absolute right-0 mt-2 w-56 rounded-2xl shadow-lg border border-slate-200 bg-white overflow-hidden ${isOpen ? "block" : "hidden"}`}
                                    role="menu"
                                >
                                    <div className="px-4 py-3 border-b border-slate-100" role="none">
                                        <p className="text-sm font-semibold text-slate-900 truncate" role="none">
                                            {handleUserFullNameFormat()}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed"
                                        role="menuitem"
                                        onClick={handleLogout}
                                        disabled={isLoading}
                                    >
                                        {isLoading ? "Signing Out..." : "Sign Out"}
                                    </button>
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