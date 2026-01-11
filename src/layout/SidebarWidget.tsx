import { Link } from "react-router";

export default function SidebarWidget() {
  return (
    <div
      className={`
        w-full px-4 py-2 text-center fixed bottom-0 left-0 bg-white dark:bg-slate-900`}
    >
      <p className="text-gray-500 text-theme-sm dark:text-gray-400 text-center">
        Developed by{" "}
        <Link
          to={"https://nitinpatel.me"}
          className="text-blue-600 hover:underline"
          target="_blank"
        >
          Nitin
        </Link>
      </p>
    </div>
  );
}
