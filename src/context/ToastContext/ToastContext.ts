import { createContext, useContext } from "react";

/* ------------- React Toast ------------- */
import { ToastPosition } from "react-toastify";

// Define the type for the context value
interface ToastContextType {
  notifySuccess: (msg: string, pos?: ToastPosition) => void;
  notifyWarn: (msg: string, pos?: ToastPosition) => void;
  notifyError: (msg: string, pos?: ToastPosition) => void;
}

// Creating ToastContext with undefined as initial value, which will be handled later
export const ToastContext = createContext<ToastContextType | undefined>(
  undefined
);

// Creating useToastContext Hook
export const useToastContext = (): ToastContextType => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToastContext must be used within a ToastProvider");
  }
  return context;
};
