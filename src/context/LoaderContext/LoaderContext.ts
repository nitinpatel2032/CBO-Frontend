import { createContext, useContext } from "react";

// Define the type for LoaderContext value
interface LoaderContextType {
  openLoader: boolean;
  setOpenLoader: (loading: boolean) => void;
}

// Creating LoaderContext with an initial value of undefined or the appropriate type
export const LoaderContext = createContext<LoaderContextType | undefined>(
  undefined
);

// Creating useLoaderContext Hook
export const useLoaderContext = (): LoaderContextType => {
  const context = useContext(LoaderContext);
  if (!context) {
    throw new Error("useLoaderContext must be used within a LoaderProvider");
  }
  return context;
};
