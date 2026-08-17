import { useEffect, useRef, useState } from "react";

import { Link, useNavigate, useLocation } from "react-router";

// Components
import ThemeToggleButton from "../components/common/ThemeToggleButton";
import UserDropdown from "../components/header/UserDropdown";
import WarehouseSelector from "../components/common/WarehouseSelector";
import { usePWA } from "../hooks/usePWA";
import { FaDownload } from "react-icons/fa";

// SideBar Context
import { useSidebar } from "../context/SidebarContext";
import logo from "../components/auth/Assets/MANMED_LOGO_TS.png";

// Axios
import axiosInstance from '../helper/axiosInstance';

// Cookies
import Cookies from "js-cookie";

import { STORAGE_KEYS, API_ENDPOINTS } from "../constants";

const AppHeader: React.FC = () => {
  const [isApplicationMenuOpen, setApplicationMenuOpen] = useState(false);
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

  const toggleApplicationMenu = () => {
    setApplicationMenuOpen(!isApplicationMenuOpen);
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
    <header className="sticky top-0 flex w-full h-14 items-center bg-slate-50/90 backdrop-blur-md border-b border-slate-200/80 z-999 dark:border-slate-800/80 dark:bg-slate-900/90 shadow-2xs">
      <div className="flex flex-col lg:flex-row items-center justify-between grow h-full lg:px-6">
        {/* Toogler Menu Icon */}
        <div className="flex items-center justify-between w-full h-full gap-2 px-3 sm:gap-4 lg:justify-normal border-b lg:border-b-0 border-slate-200/80 dark:border-slate-800/80 lg:px-0">
          <button
            className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 text-slate-600 bg-white dark:bg-slate-800 hover:bg-brand-50 dark:hover:bg-slate-700/80 hover:text-brand-600 border border-slate-200/90 dark:border-slate-700/80 rounded-xl transition-all z-99999 dark:text-slate-300 lg:h-9 lg:w-9 shadow-2xs cursor-pointer"
            onClick={handleToggle}
            aria-label="Toggle Sidebar"
          >
            {isMobileOpen ? (
              <svg
                width="24"
                height="24"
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
                width="16"
                height="12"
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

          {/* Top Navbar Breadcrumb */}
          <div className="hidden sm:flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 ml-2">
            <Link to="/dashboard" className="hover:text-brand-500 transition-colors">
              Dashboard
            </Link>
            {currentPathName && (
              <>
                <span className="text-slate-400 dark:text-slate-500 font-normal">/</span>
                <span className="font-bold text-brand-600 dark:text-brand-400">
                  {currentPathName}
                </span>
              </>
            )}
          </div>

          <Link to="/" className="lg:hidden flex-shrink-0">
            <img
              className="dark:hidden w-12 sm:w-15"
              src={logo}
              alt="Logo"
              draggable="false"
            />
            <img
              className="hidden dark:inline-block w-12 sm:w-15"
              src={logo}
              alt="Logo"
              draggable="false"
            />
          </Link>

          <button
            onClick={toggleApplicationMenu}
            className="flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 text-gray-700 rounded-lg z-99999 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:hidden"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M5.99902 10.4951C6.82745 10.4951 7.49902 11.1667 7.49902 11.9951V12.0051C7.49902 12.8335 6.82745 13.5051 5.99902 13.5051C5.1706 13.5051 4.49902 12.8335 4.49902 12.0051V11.9951C4.49902 11.1667 5.1706 10.4951 5.99902 10.4951ZM17.999 10.4951C18.8275 10.4951 19.499 11.1667 19.499 11.9951V12.0051C19.499 12.8335 18.8275 13.5051 17.999 13.5051C17.1706 13.5051 16.499 12.8335 16.499 12.0051V11.9951C16.499 11.1667 17.1706 10.4951 17.999 10.4951ZM13.499 11.9951C13.499 11.1667 12.8275 10.4951 11.999 10.4951C11.1706 10.4951 10.499 11.1667 10.499 11.9951V12.0051C10.499 12.8335 11.1706 13.5051 11.999 13.5051C12.8275 13.5051 13.499 12.8335 13.499 12.0051V11.9951Z"
                fill="currentColor"
              />
            </svg>
          </button>
        </div>
        <div
          className={`${isApplicationMenuOpen ? "flex flex-wrap" : "hidden"
            } items-center justify-between w-full gap-2 sm:gap-3 px-3 sm:px-4 py-2 bg-slate-50 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700 mt-2 lg:mt-0 lg:border-none lg:bg-transparent lg:dark:bg-transparent lg:flex shadow-theme-md lg:justify-end lg:px-0 lg:py-0 lg:shadow-none transition-all`}
        >
          {isInstallable && !isInstalled && (
            <button
              onClick={promptInstall}
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all active:scale-95 cursor-pointer shrink-0"
              title="Install CBO Progressive Web App"
            >
              <FaDownload size={11} />
              <span className="inline">Install App</span>
            </button>
          )}
          <WarehouseSelector />
          <UserDropdown
            name={userInfo.name}
            profilePic={"/images/profile_pic/admin.png"}
            email={userInfo.email}
            clearAllCookies={clearAllCookies}
          />
          <ThemeToggleButton />
        </div>
      </div>
    </header>
  );
};

export default AppHeader;