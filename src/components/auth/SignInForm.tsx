import React, { useRef, useState } from "react";
import { useNavigate } from "react-router";
// import { Link } from "react-router-dom";
// Css
import "./SignIn.css";

// Form Components
import Label from "../form/Label";
import Input from "../form/input/InputField";

// Logo
import logo from "./Assets/MANMED_LOGO_TS.png";
// ID Card Icon
import { FaUser } from "react-icons/fa";
// Password Icon
import { FaLock } from "react-icons/fa";
// Eye Open Icon
import { LuEye } from "react-icons/lu";
// Eye Close Icon
import { LuEyeClosed } from "react-icons/lu";

// Cookies
import Cookies from "js-cookie";

// Context
import { useToastContext } from "../../context/ToastContext/ToastContext";
import { usePermission } from "../../context/PermissionContext";

// Axios
import axios from "axios";
// Server
import { BACKEND_URL } from "../../helper/BaseUrl";

export default function SignInForm() {
  // Toast Context
  const { notifyError } = useToastContext();
  const { refreshPermissions } = usePermission();
  const navigate = useNavigate();

  // States
  const [loginData, setLoginData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Refs
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // Validation
  const validate = () => {
    const newErrors = { email: "", password: "" };
    let isValid = true;

    if (!loginData.email.trim()) {
      newErrors.email = "Email is required";
      emailRef.current?.focus();
      isValid = false;
    } else if (!/\S+@\S+\.\S+/.test(loginData.email)) {
      newErrors.email = "Invalid email format";
      emailRef.current?.focus();
      isValid = false;
    }

    if (!loginData.password.trim()) {
      newErrors.password = "Password is required";
      passwordRef.current?.focus();
      isValid = false;
    } else if (loginData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
      passwordRef.current?.focus();
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  // Clear all cookies
  const clearAllCookies = () => {
    Object.keys(Cookies.get()).forEach((cookie) => Cookies.remove(cookie));
  };

  // Input change handler
  const handleLoginChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  // Login submit handler
  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);

    axios
      .post(`${BACKEND_URL}/users/login`, loginData)
      .then((res) => {
        const { token, userId, role, permissions, assignedWarehouse } = res.data;
        Cookies.set("CBO-Token", token);
        Cookies.set("CBO-UserID", userId);
        Cookies.set("CBO-Role", role);
        if (permissions) {
          Cookies.set("CBO-Permissions", JSON.stringify(permissions));
        }
        if (assignedWarehouse) {
          Cookies.set("CBO-AssignedWarehouse", JSON.stringify(assignedWarehouse));
        }
        refreshPermissions(); // Sync permissions
        setLoginData({ email: "", password: "" });
        navigate("/dashboard");
      })
      .catch((err) => {
        setLoginData({ email: "", password: "" });
        notifyError(err.response?.data?.message || "Login failed", "top-right");
        clearAllCookies();
      })
      .finally(() => {
        setLoading(false);
      });
  };

  return (
    <div className="flex flex-col flex-1">
      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="mb-5 sm:mb-8 text-center">
          {/* Logo */}
          <img
            src={logo}
            alt="CBO Logo"
            draggable="false"
            className="w-24 mb-5 mx-auto"
          />
          {/* Heading */}
          <h1 className="loginTitle my-2">CBO - MANMED</h1>
          <p className="text-md text-gray-700 dark:text-gray-300">
            Welcome back! Please sign in to continue
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} noValidate>
          <div className="space-y-6">
            {/* Email Field */}
            <div>
              <Label required>
                <FaUser
                  className="ml-0.5 dark:text-white/90 text-gray-800"
                  size={18}
                />
                Email
              </Label>
              <Input
                ref={emailRef}
                type="email"
                name="email"
                id="email"
                placeholder="Enter Email ID"
                value={loginData.email}
                onChange={handleLoginChange}
                className={`px-4 py-2 rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${errors.email
                  ? "border-red-500 focus:ring-red-500"
                  : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                  }`}
                hint={errors.email}
                error={Boolean(errors.email)}
              />
            </div>

            {/* Password Field */}
            <div>
              <Label required>
                <FaLock
                  className="ml-0.5 dark:text-white/90 text-gray-800"
                  size={18}
                />
                Password
              </Label>
              <div className="relative">
                <Input
                  ref={passwordRef}
                  type={showPassword ? "text" : "password"}
                  name="password"
                  id="password"
                  placeholder="Enter password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  className={`px-4 py-2 rounded-md dark:text-slate-300 bg-white dark:bg-gray-950 focus:ring-1 transition-all duration-200 ${errors.password
                    ? "border-red-500 focus:ring-red-500"
                    : "border-slate-200 dark:border-neutral-700 focus:ring-blue-500 focus:border-blue-500 dark:focus:border-blue-500"
                    }`}
                  hint={errors.password}
                  error={Boolean(errors.password)}
                />
                <span
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute right-4 cursor-pointer transform -translate-y-1/2 ${errors.password ? "top-1/3 " : "top-1/2 "
                    }`}
                >
                  {showPassword ? (
                    <LuEye
                      className="dark:text-white/90 text-gray-800"
                      size={20}
                    />
                  ) : (
                    <LuEyeClosed
                      className="dark:text-white/90 text-gray-800"
                      size={20}
                    />
                  )}
                </span>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className={`w-full bg-gradient-to-r from-indigo-800 to-indigo-500 text-white py-2.5 rounded-lg font-semibold transition-all duration-300 ${loading
                  ? "opacity-70 cursor-not-allowed"
                  : "hover:from-indigo-900 hover:to-indigo-600 cursor-pointer"
                  }`}
              >
                {loading ? "Signing In..." : "Sign In"}
              </button>
            </div>

            {/* Sign Up Link */}
            {/* <div className="text-center text-sm text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <Link to="/signup" className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium">
                Sign Up
              </Link>
            </div> */}
          </div>
        </form>
      </div>
    </div>
  );
}
