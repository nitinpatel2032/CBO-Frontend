import { API_ENDPOINTS, STORAGE_KEYS } from "@/constants";
import { useState, useEffect } from "react";
import Cookies from "js-cookie";
import axiosInstance from '../../helper/axiosInstance';
import { FaUserCircle, FaSave, FaSignOutAlt, FaKey, FaEye, FaEyeSlash, FaDesktop, FaMobileAlt, FaTrash } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import FormField from "../../components/common/FormField";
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
    const browser = /Edg\//.test(userAgent) ? "Edge" : /OPR\//.test(userAgent) ? "Opera" : /Chrome\//.test(userAgent) ? "Chrome" : /Firefox\//.test(userAgent) ? "Firefox" : /Safari\//.test(userAgent) ? "Safari" : "Browser";
    const platform = /Android/.test(userAgent) ? "Android" : /iPhone|iPad/.test(userAgent) ? "iOS" : /Windows/.test(userAgent) ? "Windows" : /Mac OS/.test(userAgent) ? "macOS" : /Linux/.test(userAgent) ? "Linux" : "Unknown device";
    return { browser, platform, mobile: /Android|iPhone|iPad|Mobile/.test(userAgent) };
};

export default function Profile() {
    const [loading, setLoading] = useState(false);
    const [sessionsLoading, setSessionsLoading] = useState(true);
    const [sessions, setSessions] = useState<BrowserSession[]>([]);
    const [userData, setUserData] = useState<UserProfile>({
        _id: "",
        name: "",
        email: "",
        mobileNo: "",
        role: ""
    });

    // Password change state
    const [passwords, setPasswords] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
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
        type: "success"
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
        onConfirm: () => { }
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
                const roleName = typeof user.role === 'string' ? user.role : user.role?.name || '';
                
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
                    warehouseName: warehouseName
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
                mobileNo: userData.mobileNo
            });
            showToast("Profile updated successfully", "success");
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
                password: passwords.newPassword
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
            title: "Logout",
            message: "Are you sure you want to sign out?",
            type: "warning",
            onConfirm: clearLocalSession
        });
    };

    const handleRevokeSession = (session: BrowserSession) => {
        const device = describeBrowser(session.userAgent);
        setConfirmModal({
            isOpen: true,
            title: session.isCurrent ? "Sign out this device" : "Log out browser",
            message: `Log out ${device.browser} on ${device.platform}?`,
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
                    showToast("Browser logged out successfully", "success");
                } catch {
                    setConfirmModal((current) => ({ ...current, isOpen: false }));
                    showToast("Could not log out that browser", "error");
                }
            }
        });
    };

    const isMobileValid = !userData?.mobileNo || /^[6-9]\d{9}$/.test(userData.mobileNo);
    const isProfileInvalid = !userData?.name?.trim() || !userData?.mobileNo?.trim() || !isMobileValid;

    const isNewPasswordValid = Boolean(passwords.newPassword) && passwords.newPassword.length >= 6;
    const isPasswordMatch = passwords.newPassword === passwords.confirmPassword;
    const isPasswordFormInvalid = !isNewPasswordValid || !passwords.confirmPassword || !isPasswordMatch;

    return (
        <>
            <PageMeta title="My Profile | CBO - MANMED" description="Manage your profile" />

            <div className="space-y-6 max-w-4xl mx-auto">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
                            My Profile
                        </h1>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Manage your personal information and security
                        </p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/30 rounded-md transition-colors"
                    >
                        <FaSignOutAlt />
                        Sign Out
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Profile Card */}
                    <div className="md:col-span-1">
                        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 h-full flex flex-col items-center justify-center text-center">
                            <div className="w-24 h-24 bg-blue-100 dark:bg-blue-900/50 rounded-full flex items-center justify-center mb-4 text-blue-600 dark:text-blue-400">
                                <FaUserCircle size={64} />
                            </div>
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">
                                {userData.name}
                            </h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-2">
                                {userData.email}
                            </p>
                            <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                                {userData.role.replace(/_/g, " ")}
                            </span>
                            {userData.warehouseName && (
                                <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                                    {userData.warehouseName}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Edit Details */}
                    <div className="md:col-span-2 space-y-6">
                        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-700 pb-2">
                                Personal Information
                            </h3>
                            <form onSubmit={handleUpdateProfile} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField
                                        label="Full Name"
                                        name="name"
                                        value={userData.name}
                                        onChange={(e) => setUserData({ ...userData, name: e.target.value })}
                                        required
                                    />
                                    <FormField
                                        label="Mobile Number"
                                        name="mobileNo"
                                        value={userData.mobileNo}
                                        onChange={(e) => {
                                            const numeric = e.target.value.replace(/\D/g, "").slice(0, 10);
                                            setUserData({ ...userData, mobileNo: numeric });
                                        }}
                                        required
                                        maxLength={10}
                                        error={userData.mobileNo && !isMobileValid ? "Must be 10 digits starting with 6-9" : undefined}
                                    />
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormField
                                        label="Email (Read Only)"
                                        name="email"
                                        value={userData.email}
                                        onChange={() => { }}
                                        disabled
                                    />
                                    <FormField
                                        label="Role (Read Only)"
                                        name="role"
                                        value={userData.role}
                                        onChange={() => { }}
                                        disabled
                                    />
                                </div>
                                <div className="flex justify-end pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading || isProfileInvalid}
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FaSave />
                                        {loading ? "Saving..." : "Save Changes"}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
                            <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-4 border-b border-slate-100 dark:border-slate-700 pb-2 flex items-center gap-2">
                                <FaKey className="text-slate-400" />
                                Change Password
                            </h3>
                            <form onSubmit={handleChangePassword} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {/* New Password Field with Toggle */}
                                    <div className="relative">
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                            New Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showNewPassword ? "text" : "password"}
                                                name="newPassword"
                                                value={passwords.newPassword}
                                                onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                                                placeholder="Min 6 characters"
                                                className={`w-full px-3 py-1.5 text-sm border rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-colors pr-10 ${
                                                    passwords.newPassword && passwords.newPassword.length < 6
                                                        ? "border-red-500 focus:ring-red-500"
                                                        : "border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowNewPassword(!showNewPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                            >
                                                {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                                            </button>
                                        </div>
                                        {passwords.newPassword && passwords.newPassword.length < 6 && (
                                            <p className="text-xs text-red-500 mt-1">
                                                Password must be at least 6 characters
                                            </p>
                                        )}
                                    </div>

                                    {/* Confirm Password Field with Toggle and Instant Validation */}
                                    <div className="relative">
                                        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                            Confirm Password
                                        </label>
                                        <div className="relative">
                                            <input
                                                type={showConfirmPassword ? "text" : "password"}
                                                name="confirmPassword"
                                                value={passwords.confirmPassword}
                                                onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                                                placeholder="Re-enter new password"
                                                className={`w-full px-3 py-1.5 text-sm border rounded-md bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:border-transparent transition-colors pr-10 ${
                                                    passwords.confirmPassword && passwords.newPassword !== passwords.confirmPassword
                                                        ? "border-red-500 focus:ring-red-500"
                                                        : "border-slate-300 dark:border-slate-600 focus:ring-blue-500"
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                                            >
                                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                                            </button>
                                        </div>
                                        {passwords.confirmPassword && passwords.newPassword !== passwords.confirmPassword && (
                                            <p className="text-xs text-red-500 mt-1">
                                                Passwords do not match
                                            </p>
                                        )}
                                    </div>
                                </div>
                                <div className="flex justify-end pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading || isPasswordFormInvalid}
                                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-slate-800 text-white rounded-md hover:bg-slate-900 dark:bg-slate-700 dark:hover:bg-slate-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <FaSave />
                                        Update Password
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
                            <div className="flex items-start justify-between gap-3 mb-4 border-b border-slate-100 dark:border-slate-700 pb-3">
                                <div>
                                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                                        <FaDesktop className="text-slate-400" />
                                        Logged-in browsers
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Review and log out devices that have access to your account.</p>
                                </div>
                                <button type="button" onClick={fetchSessions} disabled={sessionsLoading} className="text-xs font-medium text-blue-600 hover:text-blue-700 disabled:opacity-50">
                                    Refresh
                                </button>
                            </div>

                            {sessionsLoading ? (
                                <p className="text-sm text-slate-500 py-4">Loading browsers...</p>
                            ) : sessions.length === 0 ? (
                                <p className="text-sm text-slate-500 py-4">No device sessions found. Your current session will appear after the next sign-in.</p>
                            ) : (
                                <div className="divide-y divide-slate-100 dark:divide-slate-700">
                                    {sessions.map((session) => {
                                        const device = describeBrowser(session.userAgent);
                                        const DeviceIcon = device.mobile ? FaMobileAlt : FaDesktop;
                                        return (
                                            <div key={session.sessionId} className="flex items-center gap-3 py-3">
                                                <div className="w-10 h-10 shrink-0 rounded-full bg-slate-100 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300">
                                                    <DeviceIcon />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex items-center gap-2">
                                                        <p className="text-sm font-medium text-slate-800 dark:text-white">{device.browser} on {device.platform}</p>
                                                        {session.isCurrent && <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">This device</span>}
                                                    </div>
                                                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                                        Last active {new Date(session.lastUsedAt).toLocaleString()}{session.ip ? ` · ${session.ip}` : ""}
                                                    </p>
                                                </div>
                                                <button type="button" onClick={() => handleRevokeSession(session)} aria-label={`Log out ${device.browser} on ${device.platform}`} className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors">
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={confirmModal.isOpen}
                onClose={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
                onConfirm={confirmModal.onConfirm}
                title={confirmModal.title}
                message={confirmModal.message}
                type={confirmModal.type}
            />

            <Toast
                isOpen={toast.isOpen}
                onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
                message={toast.message}
                type={toast.type}
            />
        </>
    );
}
