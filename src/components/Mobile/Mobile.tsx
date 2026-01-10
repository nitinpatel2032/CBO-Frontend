import sadIcon from "./Assets/sad.webp";

const Mobile = () => {
  return (
    <>
      <div className="flex items-center justify-center flex-col w-full h-screen text-center p-4 bg-white dark:bg-boxdark">
        <h1 className="text-3xl font-bold text-[var(--main-color)] mb-4">
          Welcome To CBO MANMED
        </h1>
        <p className="text-slate-700 dark:text-slate-300 text-lg font-semibold">
          Oops! This dashboard is not available on mobile devices. Please open
          it on a tablet or desktop view.
        </p>
        <div className="mt-4">
          <img
            src={sadIcon}
            alt="Tablet or Desktop View"
            className="mx-auto mb-2 w-30"
            draggable="false"
          />
        </div>
      </div>
    </>
  );
};

export default Mobile;
