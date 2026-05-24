import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppHeader from "./AppHeader";
import { SidebarProvider } from "../contexts/SidebarContext";
import { HeaderProvider } from "../contexts/HeaderContext";

const LayoutContent = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900 overflow-x-hidden">
            <AppSidebar />
            <AppHeader />

            {/* Layout grid: fixed header (h-16), fixed sidebar (w-72) */}
            <div className="pt-16">
                <div className="lg:pl-72">
                    <main>
                        <div className="p-6 sm:p-7 lg:p-8">
                            <Outlet />
                        </div>
                    </main>
                </div>
            </div>
        </div>
    )
}


const AppLayout = () => {
    return (
        <><HeaderProvider>
            <SidebarProvider>
                <LayoutContent />
            </SidebarProvider>
        </HeaderProvider>
        </>
    )
}

export default AppLayout;