import { SidebarProvider, useSidebar } from "../context/SidebarContext";
import { Outlet } from "react-router";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";
import useServerEvents from "../hooks/useServerEvents";
import ChatbotWidget from "../components/Chatbot/ChatbotWidget";
import PWAInstallBanner from "../components/common/PWAInstallBanner";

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
        className={`flex-1 min-w-0 transition-all duration-300 ease-in-out ${
          isExpanded ? "lg:ml-[260px]" : "lg:ml-[68px]"
        } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />
        <main className="w-full min-w-0 max-w-[1600px] mx-auto px-2.5 py-2.5 sm:px-4 sm:py-3 lg:px-5 bg-white dark:bg-slate-900 transition-all pb-24 sm:pb-28">
          <Outlet />
        </main>
      </div>

      {/* Global AI Enterprise Search Assistant */}
      <ChatbotWidget />

      {/* PWA Offline Indicator & Dynamic Install Prompt */}
      <PWAInstallBanner />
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
