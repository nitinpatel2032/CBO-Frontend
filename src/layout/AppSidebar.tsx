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
import { FaChartLine, FaCog, FaUserShield, FaWarehouse, FaTruck, FaUsers, FaCapsules, FaLayerGroup, FaShieldAlt, FaUserTie } from "react-icons/fa";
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
      {
        icon: <FaUsers size={20} />,
        name: "Field Force (MR)",
        path: "/mr-tracking",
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
      },
      {
        icon: <FaUserTie size={20} />,
        name: "Representatives",
        path: "/representatives",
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
  const { isExpanded, isMobileOpen, toggleSidebar } = useSidebar();
  const location = useLocation();
  const { hasPermission } = usePermission();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "admin";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<{ [key: string]: number }>(
    {}
  );
  const subMenuRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  useEffect(() => {
    let submenuMatched = false;
    ["main", "admin"].forEach((menuType) => {
      const items = menuType === "main" ? navItems : adminItems;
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
    if (!isExpanded) {
      toggleSidebar();
    }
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
        const visibleSubItems = nav.subItems?.filter(sub => !sub.permission || hasPermission(sub.permission));

        if (nav.subItems && (!visibleSubItems || visibleSubItems.length === 0)) return null;

        return (
          <li key={nav.name}>
            {nav.subItems ? (
              <button
                title={!isExpanded ? nav.name : undefined}
                onClick={() => handleSubmenuToggle(index, menuType)}
                className={`menu-item group ${openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
                  } cursor-pointer ${!isExpanded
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
                {(isExpanded || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
                {(isExpanded || isMobileOpen) && (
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
                  title={!isExpanded ? nav.name : undefined}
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
                  {(isExpanded || isMobileOpen) && (
                    <span className="menu-item-text">{nav.name}</span>
                  )}
                </Link>
              )
            )}
            {nav.subItems && (isExpanded || isMobileOpen) && (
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
      className={`fixed mt-14 lg:mt-0 flex flex-col top-0 px-2.5 sm:px-3 left-0 bg-slate-50/90 dark:bg-slate-900/95 text-slate-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-slate-200/80 dark:border-slate-800/90 pb-4 backdrop-blur-md shadow-2xs
        ${isExpanded || isMobileOpen ? "w-[260px]" : "w-[68px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
    >
      <div
        className={`h-14 min-h-[56px] flex items-center border-b border-slate-200/80 dark:border-slate-800/80 mb-3 shrink-0 ${
          !isExpanded ? "lg:justify-center" : "justify-start"
        }`}
      >
        <Link to="/dashboard">
          {isExpanded || isMobileOpen ? (
            <div className="flex items-center gap-x-2">
              <img
                src={logo}
                alt="Logo"
                width={32}
                height={28}
                draggable="false"
              />
              <span className="text-sm font-bold tracking-tight text-brand-600 dark:text-brand-400">
                CBO - MANMED
              </span>
            </div>
          ) : (
            <img
              src={logo}
              alt="Logo"
              width={30}
              height={26}
              draggable="false"
            />
          )}
        </Link>
      </div>
      <div className="flex flex-col overflow-y-auto duration-300 ease-linear [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            <div>
              <h2
                className={`mb-2.5 text-[10px] font-extrabold uppercase tracking-wider flex leading-[20px] text-slate-400 dark:text-slate-500 ${!isExpanded
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isMobileOpen ? (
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
                className={`mb-2.5 text-[10px] font-extrabold uppercase tracking-wider flex leading-[20px] text-slate-400 dark:text-slate-500 ${!isExpanded
                  ? "lg:justify-center"
                  : "justify-start"
                  }`}
              >
                {isExpanded || isMobileOpen ? (
                  "Administration"
                ) : (
                  <HorizontaLDots className="size-6" />
                )}
              </h2>
              {renderMenuItems(adminItems, "admin")}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default AppSidebar;
