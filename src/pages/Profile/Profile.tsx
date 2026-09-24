import { API_ENDPOINTS, STORAGE_KEYS } from "@/constants";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axiosInstance from "../../helper/axiosInstance";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiShield,
  FiMonitor,
  FiSmartphone,
  FiTrash2,
  FiRefreshCw,
  FiCheck,
  FiAlertCircle,
  FiLogOut,
  FiSave,
  FiEye,
  FiEyeOff,
  FiMapPin,
  FiClock,
  FiGlobe,
} from "react-icons/fi";
import PageMeta from "../../components/common/PageMeta";
import Toast from "../../components/common/Toast";
import ConfirmModal from "../../components/common/ConfirmModal";
import { BACKEND_URL } from "../../helper/BaseUrl";
import authService from "../../services/authService";

interface UserProfile {
  _id: string;
  name: string;
  email: string;
  mobileNo: string;
  role: string;
  warehouseName?: string;
}

interface BrowserSession {
  sessionId: string;
  createdAt: string;
  lastUsedAt: string;
  ip?: string;
  userAgent?: string;
  isCurrent: boolean;
}

const describeBrowser = (userAgent = "") => {
  const browser = /Edg\//.test(userAgent)
    ? "Edge"
    : /OPR\//.test(userAgent)
    ? "Opera"
    : /Chrome\//.test(userAgent)
    ? "Chrome"
    : /Firefox\//.test(userAgent)
    ? "Firefox"
    : /Safari\//.test(userAgent)
    ? "Safari"
    : "Web Browser";
  const platform = /Android/.test(userAgent)
    ? "Android"
    : /iPhone|iPad/.test(userAgent)
    ? "iOS"
    : /Windows/.test(userAgent)
    ? "Windows"
    : /Mac OS/.test(userAgent)
    ? "macOS"
    : /Linux/.test(userAgent)
    ? "Linux"
    : "Unknown OS";
  return { browser, platform, mobile: /Android|iPhone|iPad|Mobile/.test(userAgent) };
};

const formatSessionDate = (dateVal?: string | Date) => {
  if (!dateVal) return "-";
  const d = new Date(dateVal);
  if (isNaN(d.getTime())) return "-";
  const day = String(d.getDate()).padStart(2, "0");
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const year = d.getFullYear();
  let hours = d.getHours();
  const minutes = String(d.getMinutes()).padStart(2, "0");
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day}/${month}/${year}, ${String(hours).padStart(2, "0")}:${minutes} ${ampm}`;
};

const getInitials = (name?: string) => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getPasswordStrength = (pwd: string) => {
  if (!pwd) return { score: 0, label: "None", color: "bg-slate-200 dark:bg-slate-700", text: "text-slate-400" };
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 10) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", color: "bg-rose-500", text: "text-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", color: "bg-amber-500", text: "text-amber-500" };
  if (score === 3 || score === 4) return { score: 3, label: "Good", color: "bg-blue-500", text: "text-blue-500" };
  return { score: 4, label: "Strong", color: "bg-emerald-500", text: "text-emerald-500" };
};

export default function Profile() {
  const [loading, setLoading] = useState(false);
  const [sessionsLoading, setSessionsLoading] = useState(true);
  const [sessions, setSessions] = useState<BrowserSession[]>([]);
  const [activeTab, setActiveTab] = useState<"personal" | "security" | "sessions">("personal");

  const [userData, setUserData] = useState<UserProfile>({
    _id: "",
    name: "",
    email: "",
    mobileNo: "",
    role: "",
  });

  // Password change state
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [toast, setToast] = useState<{
    isOpen: boolean;
    message: string;
    type: "success" | "error";
  }>({
    isOpen: false,
    message: "",
    type: "success",
  });

  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "danger" | "warning";
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "warning",
    onConfirm: () => {},
  });

  const userId = Cookies.get(STORAGE_KEYS.USER_ID);

  useEffect(() => {
    fetchProfile();
    fetchSessions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchSessions = async () => {
    try {
      setSessionsLoading(true);
      const response = await axiosInstance.get(API_ENDPOINTS.AUTH.SESSIONS);
      setSessions(response.data?.sessions || []);
    } catch {
      showToast("Failed to load logged-in browsers", "error");
    } finally {
      setSessionsLoading(false);
    }
  };

  const fetchProfile = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const response = await axiosInstance.get(`${BACKEND_URL}/users/${userId}`);
      if (response.data && response.data.data) {
        const user = response.data.data;
        const roleName = typeof user.role === "string" ? user.role : user.role?.name || "";

        let warehouseName = "";
        try {
          const cookie = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE);
          if (cookie) {
            const wh = JSON.parse(cookie);
            if (wh && wh.name) warehouseName = wh.name;
          }
        } catch (e) {
          console.error("Error parsing warehouse cookie", e);
        }

        setUserData({
          ...user,
          role: roleName,
          warehouseName: warehouseName,
        });
      }
    } catch (error) {
      console.error("Error fetching profile", error);
      showToast("Failed to load profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ isOpen: true, message, type });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      await axiosInstance.put(`${BACKEND_URL}/users/${userId}`, {
        name: userData.name,
        mobileNo: userData.mobileNo,
      });
      showToast("Profile details updated successfully", "success");
    } catch {
      showToast("Failed to update profile", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      showToast("New passwords do not match", "error");
      return;
    }

    try {
      setLoading(true);
      await axiosInstance.put(`${BACKEND_URL}/users/${userId}`, {
        password: passwords.newPassword,
      });
      showToast("Password updated successfully", "success");
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch {
      showToast("Failed to update password", "error");
    } finally {
      setLoading(false);
    }
  };

  const clearLocalSession = async () => {
    await authService.logout();
    window.location.href = "/signin";
  };

  const handleLogout = () => {
    setConfirmModal({
      isOpen: true,
      title: "Sign Out",
      message: "Are you sure you want to end your active session on this device?",
      type: "warning",
      onConfirm: clearLocalSession,
    });
  };

  const handleRevokeSession = (session: BrowserSession) => {
    const device = describeBrowser(session.userAgent);
    setConfirmModal({
      isOpen: true,
      title: session.isCurrent ? "Sign out this device" : "Revoke Browser Session",
      message: `Are you sure you want to log out ${device.browser} on ${device.platform}? This will terminate their access immediately.`,
      type: "warning",
      onConfirm: async () => {
        try {
          await axiosInstance.delete(API_ENDPOINTS.AUTH.SESSION_BY_ID(session.sessionId));
          if (session.isCurrent) {
            await authService.logout();
            window.location.href = "/signin";
            return;
          }
          setSessions((current) => current.filter((item) => item.sessionId !== session.sessionId));
          setConfirmModal((current) => ({ ...current, isOpen: false }));
          showToast("Browser logged out and access revoked immediately", "success");
        } catch {
          setConfirmModal((current) => ({ ...current, isOpen: false }));
          showToast("Could not revoke that browser session", "error");
        }
      },
    });
  };

  const isMobileValid = !userData?.mobileNo || /^[6-9]\d{9}$/.test(userData.mobileNo);
  const isProfileInvalid = !userData?.name?.trim() || !userData?.mobileNo?.trim() || !isMobileValid;

  const isNewPasswordValid = Boolean(passwords.newPassword) && passwords.newPassword.length >= 6;
  const isPasswordMatch = Boolean(passwords.confirmPassword) && passwords.newPassword === passwords.confirmPassword;
  const isPasswordFormInvalid = !isNewPasswordValid || !isPasswordMatch;

  const pwdStrength = getPasswordStrength(passwords.newPassword);

  return (
    <>
      <PageMeta title="My Profile | CBO - MANMED" description="Manage your user profile and security preferences" />

      <div className="space-y-4 w-full">
        {/* ===================== COMPACT USER DETAILS CARD WITH SIGN OUT ===================== */}
        <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700/80 p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            {/* Avatar with Initials */}
            <div className="relative shrink-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white text-base sm:text-lg font-bold shadow-2xs">
                {getInitials(userData.name)}
              </div>
              <span
                className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white dark:border-slate-800"
                title="Active Account"
              />
            </div>

            {/* User Details */}
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-slate-800 dark:text-white truncate">
                  {userData.name || "Loading..."}
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 uppercase tracking-wider">
                  <FiShield size={10} className="text-blue-500" />
                  {userData.role ? userData.role.replace(/_/g, " ") : "USER"}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <FiMail size={12} className="text-slate-400 shrink-0" />
                  <span className="truncate">{userData.email || "—"}</span>
                </span>
                {userData.mobileNo && (
                  <span className="flex items-center gap-1">
                    <FiPhone size={12} className="text-slate-400 shrink-0" />
                    <span>+91 {userData.mobileNo}</span>
                  </span>
                )}
              </div>

              {userData.warehouseName && (
                <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 pt-0.5">
                  <FiMapPin size={11} className="text-indigo-500 shrink-0" />
                  <span className="truncate">Warehouse: <strong className="font-semibold text-slate-700 dark:text-slate-300">{userData.warehouseName}</strong></span>
                </p>
              )}
            </div>
          </div>

          {/* Sign Out Button inside card */}
          <button
            type="button"
            onClick={handleLogout}
            className="shrink-0 self-end sm:self-center flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/40 dark:hover:bg-rose-900/40 border border-rose-200 dark:border-rose-900/60 rounded-lg transition-all active:scale-95 cursor-pointer shadow-2xs"
            title="Sign out of your account"
          >
            <FiLogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* ===================== TAB CONTROLS ===================== */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-slate-200 dark:border-slate-700/60 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("personal")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "personal"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <FiUser size={13} />
            <span>Personal Information</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "security"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <FiLock size={13} />
            <span>Password & Security</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sessions")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === "sessions"
                ? "bg-white dark:bg-slate-700 text-blue-600 dark:text-blue-400 shadow-2xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <FiMonitor size={13} />
            <span>Logged-in Browsers</span>
            <span
              className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                activeTab === "sessions"
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                  : "bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
              }`}
            >
              {sessions.length}
            </span>
          </button>
        </div>

        {/* ===================== TAB 1: PERSONAL INFORMATION ===================== */}
        {activeTab === "personal" && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xs border border-slate-200 dark:border-slate-700/80 p-5 space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-700/80 pb-2">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                <FiUser className="text-blue-600 dark:text-blue-400" size={15} />
                Personal Information
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your account details and contact information.
              </p>
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name Field */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <FiUser size={13} />
                    </span>
                    <input
                      type="text"
                      name="name"
                      value={userData.name}
                      onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                      placeholder="Enter full name"
                      required
                      className="w-full pl-8 pr-3 py-2 text-xs border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-2xs"
                    />
                  </div>
                </div>

                {/* Mobile Number Field */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Mobile Number <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <FiPhone size={13} />
                    </span>
                    <input
                      type="tel"
                      name="mobileNo"
                      value={userData.mobileNo}
                      onChange={(e) => {
                        const numeric = e.target.value.replace(/\D/g, "").slice(0, 10);
                        setUserData({ ...userData, mobileNo: numeric });
                      }}
                      placeholder="10-digit mobile number"
                      maxLength={10}
                      required
                      className={`w-full pl-8 pr-3 py-2 text-xs border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all shadow-2xs ${
                        userData.mobileNo && !isMobileValid
                          ? "border-rose-500 focus:ring-rose-500/20"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                  </div>
                  {userData.mobileNo && !isMobileValid && (
                    <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1">
                      <FiAlertCircle size={12} /> Must be a 10-digit number starting with 6-9
                    </p>
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-700/80">
                <button
                  type="submit"
                  disabled={loading || isProfileInvalid}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg shadow-2xs transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <FiSave size={13} />
                  <span>{loading ? "Saving..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ===================== TAB 2: SECURITY & PASSWORD ===================== */}
        {activeTab === "security" && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xs border border-slate-200 dark:border-slate-700/80 p-5 space-y-4">
            <div className="border-b border-slate-100 dark:border-slate-700/80 pb-2">
              <h3 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                <FiLock className="text-blue-600 dark:text-blue-400" size={15} />
                Change Password
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Update your account password. Choose a strong password of at least 6 characters.
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* New Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    New Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <FiLock size={13} />
                    </span>
                    <input
                      type={showNewPassword ? "text" : "password"}
                      name="newPassword"
                      value={passwords.newPassword}
                      onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                      placeholder="Min 6 characters"
                      required
                      className={`w-full pl-8 pr-8 py-2 text-xs border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all shadow-2xs ${
                        passwords.newPassword && passwords.newPassword.length < 6
                          ? "border-rose-500 focus:ring-rose-500/20"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      title={showNewPassword ? "Hide password" : "Show password"}
                    >
                      {showNewPassword ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {passwords.newPassword && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-slate-500 dark:text-slate-400">Strength:</span>
                        <span className={`font-bold ${pwdStrength.text}`}>{pwdStrength.label}</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-700 h-1 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all duration-300 ${pwdStrength.color}`}
                          style={{ width: `${(pwdStrength.score / 4) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Confirm Password <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                      <FiLock size={13} />
                    </span>
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirmPassword"
                      value={passwords.confirmPassword}
                      onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                      placeholder="Re-enter new password"
                      required
                      className={`w-full pl-8 pr-8 py-2 text-xs border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all shadow-2xs ${
                        passwords.confirmPassword && !isPasswordMatch
                          ? "border-rose-500 focus:ring-rose-500/20"
                          : passwords.confirmPassword && isPasswordMatch
                          ? "border-emerald-500 focus:ring-emerald-500/20"
                          : "border-slate-300 dark:border-slate-700 focus:ring-blue-500/20 focus:border-blue-500"
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                      title={showConfirmPassword ? "Hide password" : "Show password"}
                    >
                      {showConfirmPassword ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                    </button>
                  </div>

                  {passwords.confirmPassword && !isPasswordMatch && (
                    <p className="text-[11px] text-rose-500 mt-1 flex items-center gap-1 font-medium">
                      <FiAlertCircle size={12} /> Passwords do not match
                    </p>
                  )}
                  {passwords.confirmPassword && isPasswordMatch && (
                    <p className="text-[11px] text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1 font-medium">
                      <FiCheck size={12} /> Passwords match
                    </p>
                  )}
                </div>
              </div>

              {/* Password Guidelines Card */}
              <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700/60">
                <p className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <FiShield size={12} className="text-blue-500" /> Security Recommendations
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="flex items-center gap-1">
                    <FiCheck className="text-emerald-500 shrink-0" size={12} /> Minimum 6 characters (10+ recommended)
                  </span>
                  <span className="flex items-center gap-1">
                    <FiCheck className="text-emerald-500 shrink-0" size={12} /> Mix uppercase & lowercase letters
                  </span>
                  <span className="flex items-center gap-1">
                    <FiCheck className="text-emerald-500 shrink-0" size={12} /> Include numbers & symbols (@, #, $)
                  </span>
                  <span className="flex items-center gap-1">
                    <FiCheck className="text-emerald-500 shrink-0" size={12} /> Never share credentials across staff
                  </span>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-700/80">
                <button
                  type="submit"
                  disabled={loading || isPasswordFormInvalid}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-slate-800 hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-lg shadow-2xs transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  <FiLock size={13} />
                  <span>{loading ? "Updating..." : "Update Password"}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ===================== TAB 3: LOGGED-IN BROWSERS & SESSIONS ===================== */}
        {activeTab === "sessions" && (
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xs border border-slate-200 dark:border-slate-700/80 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 dark:border-slate-700/80 pb-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                  <FiMonitor className="text-blue-600 dark:text-blue-400" size={15} />
                  Logged-in Browsers
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Active sessions for your account. Log out any browser to revoke access immediately.
                </p>
              </div>
              <button
                type="button"
                onClick={fetchSessions}
                disabled={sessionsLoading}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/30 border border-blue-200/60 dark:border-blue-800/60 transition-all cursor-pointer disabled:opacity-50"
                title="Refresh sessions list"
              >
                <FiRefreshCw size={12} className={sessionsLoading ? "animate-spin" : ""} />
                <span>Refresh</span>
              </button>
            </div>

            {sessionsLoading ? (
              <div className="py-8 text-center space-y-2">
                <FiRefreshCw size={22} className="animate-spin mx-auto text-blue-500" />
                <p className="text-xs text-slate-500 dark:text-slate-400">Loading active browser sessions...</p>
              </div>
            ) : sessions.length === 0 ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center mx-auto text-slate-400">
                  <FiMonitor size={18} />
                </div>
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">No device sessions found.</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Your current browser session will appear here after the next sign-in.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {sessions.map((session) => {
                  const device = describeBrowser(session.userAgent);
                  const isCurrent = session.isCurrent;

                  return (
                    <div
                      key={session.sessionId}
                      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border transition-all ${
                        isCurrent
                          ? "bg-emerald-50/30 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/40"
                          : "bg-slate-50/50 dark:bg-slate-900/30 border-slate-200 dark:border-slate-700/60"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {/* Device Icon */}
                        <div
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                            isCurrent
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300"
                              : "bg-slate-200/70 text-slate-700 dark:bg-slate-700 dark:text-slate-300"
                          }`}
                        >
                          {device.mobile ? <FiSmartphone size={16} /> : <FiMonitor size={16} />}
                        </div>

                        {/* Device Info */}
                        <div className="min-w-0 space-y-0.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-semibold text-slate-800 dark:text-white">
                              {device.browser} on {device.platform}
                            </span>
                            {isCurrent && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300 border border-emerald-300/40">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                This device
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500 dark:text-slate-400">
                            <span className="flex items-center gap-1">
                              <FiClock size={11} className="text-slate-400" />
                              <span>Last active: <strong className="font-semibold text-slate-700 dark:text-slate-300">{formatSessionDate(session.lastUsedAt)}</strong></span>
                            </span>

                            {session.ip && (
                              <span className="flex items-center gap-1">
                                <FiGlobe size={11} className="text-slate-400" />
                                <span className="font-mono text-[10px] px-1 py-0.2 rounded bg-slate-200/60 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300">
                                  {session.ip}
                                </span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Revoke Action */}
                      <button
                        type="button"
                        onClick={() => handleRevokeSession(session)}
                        className="shrink-0 self-end sm:self-center flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 border border-rose-200 dark:border-rose-900/40 rounded-md transition-all active:scale-95 cursor-pointer"
                        title={isCurrent ? "Sign out current device" : "Log out and revoke access"}
                      >
                        <FiTrash2 size={12} />
                        <span>{isCurrent ? "Sign Out" : "Revoke"}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
      />

      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
        message={toast.message}
        type={toast.type}
      />
    </>
  );
}
