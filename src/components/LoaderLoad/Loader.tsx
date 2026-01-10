import "./Loader.css";

// UseLoaderContext Custom Hook
import { useLoaderContext } from "../../context/LoaderContext/LoaderContext";

const Loader = () => {
  // Data from UseLoaderContext Hook
  const { openLoader } = useLoaderContext();

  if (openLoader) {
    return (
      <>
        {/* BackDrop */}
        <div className="loader-cont">
          {/* Loader Dot */}
          <div className="loader"></div>
        </div>
      </>
    );
  }
};

export default Loader;

/* HTML: <div class="loader"></div> */
