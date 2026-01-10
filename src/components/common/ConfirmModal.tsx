import { FaCheckCircle, FaExclamationTriangle, FaInfoCircle, FaTimes } from "react-icons/fa";

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    type?: "danger" | "warning" | "success" | "info";
    confirmText?: string;
    cancelText?: string;
}

export default function ConfirmModal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    type = "warning",
    confirmText = "Confirm",
    cancelText = "Cancel"
}: ConfirmModalProps) {
    if (!isOpen) return null;

    const typeConfig = {
        danger: {
            icon: <FaExclamationTriangle className="text-red-600" size={24} />,
            bgColor: "bg-red-50 dark:bg-red-900/20",
            borderColor: "border-red-200 dark:border-red-800",
            buttonColor: "bg-red-600 hover:bg-red-700"
        },
        warning: {
            icon: <FaExclamationTriangle className="text-yellow-600" size={24} />,
            bgColor: "bg-yellow-50 dark:bg-yellow-900/20",
            borderColor: "border-yellow-200 dark:border-yellow-800",
            buttonColor: "bg-yellow-600 hover:bg-yellow-700"
        },
        success: {
            icon: <FaCheckCircle className="text-green-600" size={24} />,
            bgColor: "bg-green-50 dark:bg-green-900/20",
            borderColor: "border-green-200 dark:border-green-800",
            buttonColor: "bg-green-600 hover:bg-green-700"
        },
        info: {
            icon: <FaInfoCircle className="text-blue-600" size={24} />,
            bgColor: "bg-blue-50 dark:bg-blue-900/20",
            borderColor: "border-blue-200 dark:border-blue-800",
            buttonColor: "bg-blue-600 hover:bg-blue-700"
        }
    };

    const config = typeConfig[type];

    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <div className="fixed inset-0 z-1000 flex items-center justify-center p-3 sm:p-4 bg-white/60 backdrop-blur-sm">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-md w-full border border-slate-200 dark:border-slate-700 animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className={`flex items-center gap-2 sm:gap-3 p-3 sm:p-4 border-b ${config.borderColor} ${config.bgColor}`}>
                    {config.icon}
                    <h3 className="text-base sm:text-lg font-semibold text-slate-900 dark:text-slate-100 flex-1">
                        {title}
                    </h3>
                    <button
                        onClick={onClose}
                        className="p-1 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded transition-colors"
                    >
                        <FaTimes size={16} />
                    </button>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-6">
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                        {message}
                    </p>
                </div>

                {/* Footer */}
                <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 p-3 sm:p-4 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-700">
                    <button
                        onClick={onClose}
                        className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-md hover:bg-slate-50 dark:hover:bg-slate-600 transition-colors"
                    >
                        {cancelText}
                    </button>
                    <button
                        onClick={handleConfirm}
                        className={`w-full sm:w-auto px-4 py-2 text-sm font-medium text-white rounded-md shadow-sm hover:shadow transition-all ${config.buttonColor}`}
                    >
                        {confirmText}
                    </button>
                </div>
            </div>
        </div>
    );
}
