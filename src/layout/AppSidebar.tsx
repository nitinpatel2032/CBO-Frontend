import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";

// Assume these icons are imported from an icon library
import { ChevronDownIcon, HorizontaLDots } from "../icons";
// Dashboard
import { LuLayoutDashboard } from "react-icons/lu";
// Purchase Icon
import { BiPurchaseTagAlt } from "react-icons/bi";
// Invoice Icon
import { PiInvoiceFill } from "react-icons/pi";
// Sell Icon
import { MdShoppingCartCheckout } from "react-icons/md";
// History Icon
import { MdFormatListBulleted } from "react-icons/md";

// Reports Icon
import { FaChartLine, FaCog, FaUserShield, FaWarehouse, FaTruck, FaUsers, FaCapsules, FaLayerGroup, FaShieldAlt } from "react-icons/fa";
import { FiFileText } from "react-icons/fi";

import { useSidebar } from "../context/SidebarContext";
// import SidebarWidget from "./SidebarWidget";

// Logo
import logo from "../components/auth/Assets/MANMED_LOGO_TS.png";

// Permission
import { usePermission } from "../context/PermissionContext";
import { Permission } from "../config/permissions";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  permission?: Permission;
  subItems?: {
    icon: React.ReactNode;
    name: string;
    path: string;
    permission?: Permission;
  }[];
};

const navItems: NavItem[] = [
  {
    icon: <LuLayoutDashboard size={20} />,
    name: "Dashboard",
    path: "/dashboard",
    permission: "dashboard.read"
  },
  {
    icon: <BiPurchaseTagAlt size={20} />,
    name: "Purchases",
    permission: "purchase.read",
    subItems: [
      {
        icon: <PiInvoiceFill size={20} />,
        name: "Purchase Invoice",
        path: "/purchase-invoice",
      },
      {
        icon: <MdFormatListBulleted size={20} />,
        name: "Purchase History",
        path: "/purchase-history",
      },
      {
        icon: <FiFileText size={20} />,
        name: "Purchase Entry",
        path: "/purchase-entry",
      },
    ],
  },
  {
    icon: <MdShoppingCartCheckout size={20} />,
    name: "Sales",
    permission: "sales.read",
    subItems: [
      {
        icon: <PiInvoiceFill size={20} />,
        name: "Sales Invoice",
        path: "/sales-invoice",
      },
      {
        icon: <MdFormatListBulleted size={20} />,
        name: "Sales History",
        path: "/sales-history",
      },
    ],
  },
  {
    icon: <FaCapsules size={20} />,
    name: "Products",
    permission: "product.read",
    path: "/products",
  },
  {
    icon: <FaLayerGroup size={20} />,
    name: "Batches",
    permission: "batch.read",
    path: "/batches",
  },
  {
    icon: <FiFileText size={20} />,
    name: "Account Ledger",
    path: "/ledger",
    permission: "ledger.read"
  },
  {
    icon: <FaChartLine size={20} />,
    name: "Reports",
    path: "/reports",
    permission: "report.read"
  },
];

const adminItems: NavItem[] = [
  {
    icon: <FaCog size={20} />,
    name: "Managements",
    subItems: [
      {
        icon: <FaWarehouse size={20} />,
        name: "Warehouses",
        path: "/warehouses",
        permission: "warehouse.read"
      },
      {
        icon: <FaTruck size={20} />,
        name: "Suppliers",
        path: "/suppliers",
        permission: "supplier.read"
      },
      {
        icon: <FaUsers size={20} />,
        name: "Customers",
        path: "/customers",
        permission: "customer.read"
      }
    ]
  },
  {
    icon: <FaUserShield size={20} />,
    name: "User Accounts",
    path: "/users",
    permission: "user.read"
  },
  {
    icon: <FaUserShield size={20} />,
    name: "Roles & Permissions",
    path: "/roles",
    permission: "role.read"
  },
  {
    icon: <FaShieldAlt size={20} />,
    name: "Security Audit Logs",
    path: "/audit-logs",
    permission: "user.read"
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const location = useLocation();
  const { hasPermission } = usePermission();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "admin";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  // const isActive = (path: string) => location.pathname === path;
  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  useEffect(() => {
    let submenuMatched = false;
    ["main", "admin"].forEach((menuType) => {
      let items: NavItem[] = [];
      if (menuType === "main") items = navItems;
      if (menuType === "admin") items = adminItems;

      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "admin",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "admin") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "admin") => (
    <ul className="flex flex-col gap-2">
      {items.filter(item => !item.permission || hasPermission(item.permission)).map((nav, index) => {
        // Filter subItems if they exist
        const visibleSubItems = nav.subItems?.filter(sub => !sub.permission || hasPermission(sub.permission));

        if (nav.subItems && (!visibleSubItems || visibleSubItems.length === 0)) return null;

        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={`menu-item group ${openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
                  } cursor-pointer ${!isExpanded && !isHovered
                    ? "lg:justify-center"
                    : "lg:justify-start"
                  }`}
              >
                <span
                  className={`${openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                    }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
                {(isExpanded || isHovered || isMobileOpen) && (
                  <ChevronDownIcon
                    className={`ml-auto w-5 h-5 transition-transform duration-200 ${openSubmenu?.type === menuType &&
                      openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                      }`}
                  />
                )}
              </button>
            ) : (
              nav.path && (
                <Link
                  to={nav.path}
                  className={`menu-item group ${isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                    }`}
                >
                  <span
                    className={`${isActive(nav.path)
                      ? "menu-item-icon-active"
                      : "menu-item-icon-inactive"
                      }`}
                  >
                    {nav.icon}
                  </span>
                  {(isExpanded || isHovered || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
              <div
                ref={(el) => {
                  subMenuRefs.current[`${menuType}-${index}`] = el;
                }}
                className="overflow-hidden transition-all duration-300"
                style={{
                  height:
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? `${subMenuHeight[`${menuType}-${index}`]}px`
                      : "0px",
                }}
              >
                <ul className="mt-2 space-y-1 ml-9">
                  {visibleSubItems?.map((subItem) => (
                    <li key={subItem.name}>
                      <Link
                        to={subItem.path}
                        className={`menu-dropdown-item ${isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                          }`}
                      >
                        <span
                          className={`${isActive(subItem.path)
                            ? "menu-item-icon-active"
                            : "menu-item-icon-inactive"
                            }`}
                        >
                          {subItem.icon}
                        </span>

                        {subItem.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-14 sm:mt-16 lg:mt-0 flex flex-col top-0 px-4 sm:px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 pb-4 sm:pb-5
        ${isExpanded || isMobileOpen
          ? "w-[290px]"
          : isHovered
            ? "w-[290px]"
            : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div
        className={`py-6 sm:py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"
          }`}
      >
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <>
              <div className="flex justify-center items-center gap-x-2">
                <img
                  src={logo}
                  alt="Logo"
                  width={45}
                  height={40}
                  draggable="false"
                />
                <span className="text-xl sm:text-2xl font-bold text-slate-700 dark:text-slate-200 space-x-0.5">
                  CBO - MANMED
                </span>
              </div>
            </>
          ) : (
            <img
              src={logo}
              alt="Logo"
              width={45}
              height={40}
              draggable="false"
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-300 dark:[&::-webkit-scrollbar-thumb]:bg-gray-600">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-3 sm:mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Main Menu"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(navItems, "main")}
            </div>

            {/* Administration Section */}
            <div>
              <h2
                className={`mb-3 sm:mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isHovered || isMobileOpen ? (
                  "Administration"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(adminItems, "admin")}
            </div>
          </div>
        </nav>
        {/* {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null} */}
      </div>
    </aside>
  );
};

export default AppSidebar;
