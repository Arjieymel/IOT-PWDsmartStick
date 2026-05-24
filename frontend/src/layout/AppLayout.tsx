import { Outlet } from "react-router-dom";
import AppSidebar from "./AppSidebar";
import AppHeader from "./AppHeader";
import { SidebarProvider } from "../contexts/SidebarContext";
import { HeaderProvider } from "../contexts/HeaderContext";

const LayoutContent = () => {
    return (
        <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
            <AppSidebar />
            <AppHeader />

            {/* Content area: header offset on all screens, sidebar offset on lg+ */}
            <main className="pt-16 lg:pl-64">
                <div className="p-4 sm:p-6">
                    <Outlet />
                </div>
            </main>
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