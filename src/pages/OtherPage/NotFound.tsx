import GridShape from "../../components/common/GridShape";
import { Link } from "react-router";
import PageMeta from "../../components/common/PageMeta";

export default function NotFound() {
  return (
    <>
      <PageMeta
        title="Page Not Found | PowerSheet"
        description="The Page you are looking for.That is not exists."
      />
      <div className="relative flex flex-col items-center justify-center min-h-screen p-6 overflow-hidden z-1 dark:bg-white/[0.03] bg-white">
        <GridShape />
        <div className="mx-auto w-full max-w-[242px] text-center sm:max-w-[472px] dark:bg-white/[0.03] bg-white">
          <h1 className="mb-8 font-bold text-gray-800 text-title-md dark:text-white/90 xl:text-title-2xl">
            ERROR
          </h1>

          <img
            src="/images/error/404.svg"
            alt="404"
            className="dark:hidden"
            draggable="false"
          />
          <img
            src="/images/error/404-dark.svg"
            alt="404"
            className="hidden dark:block"
            draggable="false"
          />

          <p className="mt-10 mb-6 text-base text-gray-700 sm:text-lg">
            We can’t seem to find the page you are looking for!
          </p>

          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-3.5 text-sm font-medium text-gray-700 shadow-theme-xs hover:bg-gray-50 hover:text-gray-800"
          >
            Back to Home Page
          </Link>
        </div>
      </div>
    </>
  );
}
