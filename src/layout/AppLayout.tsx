import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import { Outlet } from "react-router";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";
import useServerEvents from "../hooks/useServerEvents";

const LayoutContent: React.FC = () => {
  const { isExpanded, isMobileOpen } = useSidebar();

  // Listen to real-time Server-Sent Events (SSE) across the app
  useServerEvents();

  return (
    <div className="min-h-screen xl:flex bg-white dark:bg-slate-900">
      <div>
        <AppSidebar />
        <Backdrop />
      </div>
      <div
        className={`flex-1 transition-all duration-300 ease-in-out ${isExpanded ? "lg:ml-[260px]" : "lg:ml-[68px]"
          } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />
        <div className="px-3 py-2.5 sm:px-4 sm:py-3 md:px-5 lg:px-6 mx-auto max-w-(--breakpoint-2xl) bg-white dark:bg-slate-900">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AppLayout;
