import { useState, ReactNode } from "react";

// Loader Context Hook
import { LoaderContext } from "./LoaderContext";

// Define the props type for the provider
interface LoaderContextProviderProps {
  children: ReactNode;
}

const LoaderContextProvider = ({ children }: LoaderContextProviderProps) => {
  // Loader Data UseState
  const [openLoader, setOpenLoader] = useState<boolean>(false);

  return (
    // LoaderContext Provider
    <LoaderContext.Provider value={{ openLoader, setOpenLoader }}>
      {/* Children Node */}
      {children}
    </LoaderContext.Provider>
  );
};

export default LoaderContextProvider;
