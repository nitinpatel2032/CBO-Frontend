import { useEffect } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from "react-icons/fa";

interface ToastProps {
    isOpen: boolean;
    onClose: () => void;
    message: string;
    type?: "success" | "error" | "info";
    duration?: number;
}

export default function Toast({
    isOpen,
    onClose,
    message,
    type = "success",
    duration = 3000
}: ToastProps) {
    useEffect(() => {
        if (isOpen && duration > 0) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);
            return () => clearTimeout(timer);
        }
    }, [isOpen, duration, onClose]);

    if (!isOpen) return null;

    const typeConfig = {
        success: {
            icon: <FaCheckCircle size={20} />,
            bgColor: "bg-green-600",
            textColor: "text-white"
        },
        error: {
            icon: <FaExclamationCircle size={20} />,
            bgColor: "bg-red-600",
            textColor: "text-white"
        },
        info: {
            icon: <FaInfoCircle size={20} />,
            bgColor: "bg-blue-600",
            textColor: "text-white"
        }
    };

    const config = typeConfig[type];

    return (
        <div className="fixed top-4 right-4 z-[9999] transition-opacity duration-300">
            <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg ${config.bgColor} ${config.textColor} min-w-[300px] max-w-md`}>
                {config.icon}
                <p className="flex-1 text-sm font-medium">{message}</p>
                <button
                    onClick={onClose}
                    className="p-1 hover:bg-white/20 rounded transition-colors"
                >
                    <FaTimes size={14} />
                </button>
            </div>
        </div>
    );
}
