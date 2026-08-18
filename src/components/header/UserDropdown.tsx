import { useState } from "react";
import { DropdownItem } from "../ui/dropdown/DropdownItem";
import { Dropdown } from "../ui/dropdown/Dropdown";
import { FaRegUser } from "react-icons/fa";
import { BiLogOut } from "react-icons/bi";
import { authService } from "../../services/authService";

interface UserProps {
  name: string;
  profilePic: string;
  email: string;
  clearAllCookies?: () => void;
}

const UserDropdown: React.FC<UserProps> = ({
  name,
  profilePic,
  email,
  clearAllCookies,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  function toggleDropdown() {
    setIsOpen(!isOpen);
  }

  function closeDropdown() {
    setIsOpen(false);
  }
  return (
    <div className="relative">
      <button
        onClick={toggleDropdown}
        className="flex items-center gap-1.5 p-1 sm:px-2.5 sm:py-1.5 rounded-xl transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800/60 cursor-pointer"
        aria-label="User Menu"
      >
        <span className="overflow-hidden rounded-full h-8 w-8 sm:h-9 sm:w-9 ring-2 ring-indigo-500/20 dark:ring-indigo-400/20 shrink-0">
          <img src={profilePic} alt="User" draggable="false" className="w-full h-full object-cover" />
        </span>

        <span className="hidden md:block font-semibold text-xs sm:text-sm text-slate-700 dark:text-slate-200">
          {name?.split(" ")[0]}
        </span>
        <svg
          className={`stroke-gray-500 dark:stroke-gray-400 transition-transform duration-200 hidden sm:block ${isOpen ? "rotate-180" : ""
            }`}
          width="16"
          height="16"
          viewBox="0 0 18 20"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.3125 8.65625L9 13.3437L13.6875 8.65625"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <Dropdown
        isOpen={isOpen}
        onClose={closeDropdown}
        className="absolute right-0 mt-2 flex w-60 flex-col rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-900"
      >
        {/* User Info Section */}
        <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3">
            <div className="overflow-hidden rounded-full h-10 w-10 ring-2 ring-indigo-500/30 dark:ring-indigo-400/30">
              <img src={profilePic} alt="User" draggable="false" className="w-full h-full object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">
                {name}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                {email}
              </p>
            </div>
          </div>
        </div>

        {/* Menu Items */}
        <ul className="py-2 px-2">
          <li>
            <DropdownItem
              onItemClick={closeDropdown}
              tag="a"
              to="/profile"
              className="flex items-center gap-3 px-3 py-1.5 font-medium text-sm text-gray-700 rounded-lg transition-all duration-200 hover:bg-indigo-50 hover:text-indigo-700 dark:text-gray-300 dark:hover:bg-indigo-900/30 dark:hover:text-indigo-400"
            >
              <FaRegUser size={18} className="text-gray-500 dark:text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
              My Profile
            </DropdownItem>
          </li>
        </ul>

        {/* Logout Section */}
        <div className="border-t border-gray-200 dark:border-gray-700 px-2 py-2">
          <button
            type="button"
            className="w-full flex items-center gap-3 px-3 py-1.5 font-medium text-sm text-red-600 rounded-lg transition-all duration-200 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 text-left"
            onClick={() => {
              clearAllCookies?.();
              authService.logout();
            }}
          >
            <BiLogOut size={18} />
            Sign Out
          </button>
        </div>
      </Dropdown>
    </div>
  );
};

export default UserDropdown;