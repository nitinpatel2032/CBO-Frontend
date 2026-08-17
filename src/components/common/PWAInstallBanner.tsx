import React, { useState } from "react";
import { usePWA } from "../../hooks/usePWA";
import { FaDownload, FaTimes, FaWifi, FaSyncAlt } from "react-icons/fa";
import { HiSparkles } from "react-icons/hi";

export const PWAInstallBanner: React.FC = () => {
  const { isInstallable, isInstalled, isOffline, updateAvailable, promptInstall, applyUpdate } = usePWA();
  const [isDismissed, setIsDismissed] = useState(false);

  return (
    <>
      {/* 1. Offline Notification Bar */}
      {isOffline && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-rose-600 text-white text-xs font-semibold px-4 py-2 flex items-center justify-center gap-2 shadow-md animate-pulse">
          <FaWifi className="text-rose-200" />
          <span>You are currently offline. Viewing cached local data.</span>
        </div>
      )}

      {/* 2. New Version Available Update Toast */}
      {updateAvailable && (
        <div className="fixed bottom-20 left-4 right-4 sm:left-auto sm:right-6 sm:bottom-24 z-50 bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-3.5 rounded-2xl shadow-xl border border-blue-400/40 flex items-center justify-between gap-3 max-w-md animate-bounce">
          <div className="flex items-center gap-2.5">
            <span className="p-2 bg-white/20 rounded-xl">
              <FaSyncAlt className="animate-spin" />
            </span>
            <div>
              <h4 className="text-xs font-bold">New CBO Version Available</h4>
              <p className="text-[11px] text-blue-100">Update now for the latest features & fixes.</p>
            </div>
          </div>
          <button
            onClick={applyUpdate}
            className="px-3 py-1.5 bg-white text-blue-700 font-bold text-xs rounded-xl shadow-sm hover:bg-blue-50 cursor-pointer shrink-0 transition-all active:scale-95"
          >
            Update Now
          </button>
        </div>
      )}

      {/* 3. Sleek Floating Install Prompt Banner (Mobile & Desktop) */}
      {isInstallable && !isInstalled && !isDismissed && (
        <div className="fixed bottom-20 sm:bottom-6 left-3 right-3 sm:left-6 sm:right-auto z-40 bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl border border-blue-500/40 shadow-2xl flex items-center justify-between gap-3 max-w-sm transition-all animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shrink-0">
              <span className="text-base font-black text-white">CBO</span>
            </div>
            <div>
              <h4 className="text-xs font-bold flex items-center gap-1">
                Install CBO App <HiSparkles className="text-amber-400" />
              </h4>
              <p className="text-[10px] text-slate-300">Fast 1-click access from your Home Screen & offline support.</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              onClick={promptInstall}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-1 cursor-pointer transition-all active:scale-95"
            >
              <FaDownload size={11} /> Install
            </button>
            <button
              onClick={() => setIsDismissed(true)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
              title="Dismiss"
            >
              <FaTimes size={12} />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default PWAInstallBanner;
