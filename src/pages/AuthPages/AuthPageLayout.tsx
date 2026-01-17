import React from "react";
import GridShape from "../../components/common/GridShape";
import ThemeTogglerTwo from "../../components/common/ThemeTogglerTwo";
import backImg from "./Assets/back.jpg";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen flex bg-white dark:bg-gray-800">
      {/* Left Side - Image & Branding (Hidden on mobile) */}
      <div
        className="hidden lg:flex lg:w-1/2 relative items-center justify-center"
        style={{
          background: `linear-gradient(rgba(35, 1, 39, 0.404), rgba(0, 32, 58, 0.356)),
          url("${backImg}") no-repeat center center/cover`,
        }}
      >
        <div className="relative z-10 flex flex-col items-center max-w-xs p-12 text-center">
          <GridShape />
          <p className="mt-6 text-white font-semibold text-lg leading-relaxed">
            Log in to manage pharmacy operations, and stay connected with the CBO.
          </p>
        </div>
      </div>

      {/* Right Side - Form Content */}
      <div className="flex-1 flex flex-col justify-center items-center w-full p-6 sm:p-12 lg:w-1/2">
        <div className="w-full max-w-md">
          {children}
        </div>
      </div>

      {/* Theme Toggler - Fixed Position */}
      <div className="fixed bottom-6 right-6 z-50">
        <ThemeTogglerTwo />
      </div>
    </div>
  );
}
