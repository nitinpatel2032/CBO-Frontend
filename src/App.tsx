// Context Providers
import LoaderContextProvider from "./context/LoaderContext/LoaderContextProvider";
import ToastContextProvider from "./context/ToastContext/ToastContextProvider";
import { PermissionProvider } from "./context/PermissionContext";

// Components
import LoaderLoad from "./components/LoaderLoad/Loader";
import Toast from "./components/Toast/Toast";
import AppRouter from "./app/AppRouter";
import ScrollToTop from "./components/common/ScrollToTop";

const App = () => {
  return (
    <>
      {/* Loader Context Provider */}
      <LoaderContextProvider>
        {/* Toast Context Provider */}
        <ToastContextProvider>
          {/* Permission Provider */}
          <PermissionProvider>
            {/* AppRouter */}
            <AppRouter />
            {/* Loader Loading API Call */}
            <LoaderLoad />
            {/* Toast */}
            <Toast />
            {/* Scroll To Top */}
            <ScrollToTop />
          </PermissionProvider>
        </ToastContextProvider>
      </LoaderContextProvider>
    </>
  );
};

export default App;
