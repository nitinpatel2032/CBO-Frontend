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
    <div className="relative p-6 bg-white z-1 dark:bg-gray-800 sm:p-0">
      <div className="relative flex flex-col justify-center w-full h-screen lg:flex-row dark:bg-gray-800 sm:p-0">
        <div
          className="items-center hidden w-full h-full lg:w-1/2 lg:grid"
          style={{
            background: `linear-gradient(rgba(35, 1, 39, 0.404), rgba(0, 32, 58, 0.356)),
          url("${backImg}") no-repeat center center/cover`,
          }}
        >
          <div className="relative flex items-center justify-center z-1">
            {/* <!-- ===== Common Grid Shape Start ===== --> */}
            <GridShape />
            <div className="flex flex-col items-center max-w-xs">
              <p className="text-center text-white font-semibold text-lg">
                Log in to manage pharmacy operations, and stay connected with
                the CBO.
              </p>
            </div>
          </div>
        </div>
        <div className="fixed z-50 hidden bottom-6 right-6 sm:block">
          <ThemeTogglerTwo />
        </div>
        {children}
      </div>
    </div>
  );
}
