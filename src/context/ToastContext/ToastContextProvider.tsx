import React, { ReactNode } from "react";

// Toast Context Hook
import { ToastContext } from "./ToastContext";

/* ------------- React Toast ------------- */
import { toast, ToastPosition } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Define the type for the ToastContextProvider's props
interface ToastContextProviderProps {
  children: ReactNode;
}

const ToastContextProvider: React.FC<ToastContextProviderProps> = ({
  children,
}) => {
  const notifyWarn = (msg: string, pos: ToastPosition = "top-right") =>
    toast.warn(`${msg}`, {
      position: pos,
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    });

  const notifySuccess = (msg: string, pos: ToastPosition = "top-right") =>
    toast.success(`${msg}`, {
      position: pos,
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    });

  const notifyError = (msg: string, pos: ToastPosition = "top-right") =>
    toast.error(`${msg}`, {
      position: pos,
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      theme: "dark",
    });

  return (
    // ToastContext Provider with typed value
    <ToastContext.Provider value={{ notifySuccess, notifyWarn, notifyError }}>
      {children}
    </ToastContext.Provider>
  );
};

export default ToastContextProvider;
