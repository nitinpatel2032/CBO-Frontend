import { useEffect, useRef, useState } from "react";

import { Link, useNavigate, useLocation } from "react-router";

// Components
import ThemeToggleButton from "../components/common/ThemeToggleButton";
import UserDropdown from "../components/header/UserDropdown";
import WarehouseSelector from "../components/common/WarehouseSelector";
import { usePWA } from "../hooks/usePWA";
import { FaDownload, FaRobot } from "react-icons/fa";

// SideBar Context
import { useSidebar } from "../context/SidebarContext";
import logo from "../components/auth/Assets/MANMED_LOGO_TS.png";

// Axios
import axiosInstance from '../helper/axiosInstance';

// Cookies
import Cookies from "js-cookie";

import { STORAGE_KEYS, API_ENDPOINTS } from "../constants";

const AppHeader: React.FC = () => {
  const { isInstallable, isInstalled, promptInstall } = usePWA();

  // User Data State
  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "",
    role: ""
  });

  const { isMobileOpen, toggleSidebar, toggleMobileSidebar } = useSidebar();

  // Fetch user info on mount
  useEffect(() => {
    const fetchUserInfo = async () => {
      const userId = Cookies.get(STORAGE_KEYS.USER_ID);
      if (userId) {
        try {
          const response = await axiosInstance.get(API_ENDPOINTS.AUTH.USER_BY_ID(userId));
          if (response.data && response.data.data) {
            const user = response.data.data;
            const roleName = typeof user.role === 'string' ? user.role : user.role?.name || 'VIEWER';
            setUserInfo({
              name: user.name,
              email: user.email,
              role: roleName
            });
          }
        } catch (error) {
          console.error("Failed to fetch user info", error);
        }
      }
    };

    fetchUserInfo();
  }, []);

  const handleToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const navigate = useNavigate();
  const location = useLocation();

  const getBreadcrumbName = (pathname: string) => {
    if (pathname === "/" || pathname === "/dashboard") return "";
    if (pathname.includes("sales-invoice") || pathname.includes("sell/invoice")) return "Sales Invoice";
    if (pathname.includes("sales-history") || pathname.includes("sell/history")) return "Sales History";
    if (pathname.includes("mr-tracking") || pathname.includes("field-force")) return "Field Force (MR)";
    if (pathname.includes("representatives") || pathname.includes("field-reps")) return "Representatives";
    if (pathname.includes("purchase-invoice") || pathname.includes("purchase/invoice")) return "Purchase Invoice";
    if (pathname.includes("purchase-history") || pathname.includes("purchase/history")) return "Purchase History";
    if (pathname.includes("purchase-entry") || pathname.includes("purchase/entry")) return "Purchase Entry";
    if (pathname.includes("customers")) return "Customers";
    if (pathname.includes("suppliers")) return "Suppliers";
    if (pathname.includes("warehouses")) return "Warehouses";
    if (pathname.includes("products")) return "Products";
    if (pathname.includes("batches")) return "Batches";
    if (pathname.includes("users")) return "User Accounts";
    if (pathname.includes("roles")) return "Roles & Permissions";
    if (pathname.includes("reports")) return "Reports";
    if (pathname.includes("audit-logs")) return "Security & Audit Logs";
    if (pathname.includes("ledger")) return "Account Ledger";
    if (pathname.includes("profile")) return "User Profile";
    return "";
  };

  const currentPathName = getBreadcrumbName(location.pathname);

  //   Clear All Cookies Func
  const clearAllCookies = () => {
    const allCookies = Cookies.get(); // Get all cookies
    Object.keys(allCookies).forEach((cookie) => Cookies.remove(cookie)); // Remove each cookie

    navigate("/");
  };

  return (
    <header className="sticky top-0 flex w-full h-14 items-center bg-slate-50/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 z-999 shadow-2xs">
      <div className="flex items-center justify-between w-full h-full px-2.5 sm:px-4 lg:px-6">
        {/* Left Section: 1. Menu Toggle Button -> 2. Logo -> Breadcrumb */}
        <div className="flex items-center gap-2 sm:gap-3.5 min-w-0">
          {/* 1. Menu Button */}
          <button
            className="flex items-center justify-center w-8 h-8 sm:w-8.5 sm:h-8.5 text-slate-600 bg-white dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-slate-700/80 hover:text-brand-600 border border-slate-200/90 dark:border-slate-700/80 rounded-xl transition-all dark:text-slate-300 shadow-2xs cursor-pointer shrink-0"
            onClick={handleToggle}
            aria-label="Toggle Sidebar"
          >
            {isMobileOpen ? (
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M6.21967 7.28131C5.92678 6.98841 5.92678 6.51354 6.21967 6.22065C6.51256 5.92775 6.98744 5.92775 7.28033 6.22065L11.999 10.9393L16.7176 6.22078C17.0105 5.92789 17.4854 5.92788 17.7782 6.22078C18.0711 6.51367 18.0711 6.98855 17.7782 7.28144L13.0597 12L17.7782 16.7186C18.0711 17.0115 18.0711 17.4863 17.7782 17.7792C17.4854 18.0721 17.0105 18.0721 16.7176 17.7792L11.999 13.0607L7.28033 17.7794C6.98744 18.0722 6.51256 18.0722 6.21967 17.7794C5.92678 17.4865 5.92678 17.0116 6.21967 16.7187L10.9384 12L6.21967 7.28131Z"
                  fill="currentColor"
                />
              </svg>
            ) : (
              <svg
                width="15"
                height="11"
                viewBox="0 0 16 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M0.583252 1C0.583252 0.585788 0.919038 0.25 1.33325 0.25H14.6666C15.0808 0.25 15.4166 0.585786 15.4166 1C15.4166 1.41421 15.0808 1.75 14.6666 1.75L1.33325 1.75C0.919038 1.75 0.583252 1.41422 0.583252 1ZM0.583252 11C0.583252 10.5858 0.919038 10.25 1.33325 10.25L14.6666 10.25C15.0808 10.25 15.4166 10.5858 15.4166 11C15.4166 11.4142 15.0808 11.75 14.6666 11.75L1.33325 11.75C0.919038 11.75 0.583252 11.4142 0.583252 11ZM1.33325 5.25C0.919038 5.25 0.583252 5.58579 0.583252 6C0.583252 6.41421 0.919038 6.75 1.33325 6.75L7.99992 6.75C8.41413 6.75 8.74992 6.41421 8.74992 6C8.74992 5.58579 8.41413 5.25 7.99992 5.25L1.33325 5.25Z"
                  fill="currentColor"
                />
              </svg>
            )}
          </button>

          {/* 2. Logo */}
          <Link to="/" className="flex items-center gap-1.5 shrink-0" title="Go to Dashboard">
            <img
              className="h-6 sm:h-7 w-auto object-contain"
              src={logo}
              alt="MANMED Logo"
              draggable="false"
            />
          </Link>

          {/* Top Navbar Breadcrumb */}
          <div className="hidden md:flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 ml-1 truncate">
            <Link to="/dashboard" className="hover:text-brand-500 transition-colors">
              Dashboard
            </Link>
            {currentPathName && (
              <>
                <span className="text-slate-400 dark:text-slate-500 font-normal">/</span>
                <span className="font-bold text-brand-600 dark:text-brand-400 truncate">
                  {currentPathName}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Right Section: 3. Warehouse Name -> 4. User Profile -> 5. Mode Change Option */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {isInstallable && !isInstalled && (
            <button
              onClick={promptInstall}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
              title="Install CBO Progressive Web App"
            >
              <FaDownload size={11} />
              <span>Install App</span>
            </button>
          )}

                    {/* AI Copilot Quick Launcher */}
          <button
            onClick={() => window.dispatchEvent(new CustomEvent("toggle-cbo-assistant"))}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 dark:bg-blue-950/50 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400 border border-blue-200/60 dark:border-blue-800/60 text-xs font-semibold shadow-2xs transition-all active:scale-95 cursor-pointer shrink-0"
            title="Open CBO AI Assistant (Ctrl+/)"
            aria-label="Open CBO AI Assistant"
          >
            <FaRobot size={13} className="text-blue-600 dark:text-blue-400" />
            <span className="hidden md:inline font-bold">AI Copilot</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
          </button>

          {/* 3. Warehouse Selector */}
          <div className="max-w-[120px] sm:max-w-[190px] md:max-w-none">
            <WarehouseSelector />
          </div>

          {/* 4. User Profile */}
          <UserDropdown
            name={userInfo.name}
            profilePic={"/images/profile_pic/admin.png"}
            email={userInfo.email}
            clearAllCookies={clearAllCookies}
          />

          {/* 5. Mode Change Option */}
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;