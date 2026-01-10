import { FC, ReactNode } from "react";
import { twMerge } from "tailwind-merge";
import { clsx } from "clsx";

interface LabelProps {
  htmlFor?: string;
  children: ReactNode;
  className?: string;
  required?: boolean;
}

const Label: FC<LabelProps> = ({ htmlFor, children, className, required }) => {
  return (
    <label
      htmlFor={htmlFor}
      className={clsx(
        twMerge(
          "mb-1 text-sm font-medium text-gray-700 dark:text-white flex gap-x-2 justify-start items-center",
          className,
        ),
      )}
    >
      {children}

      {
        required && <span className="text-red-500">*</span>
      }
    </label>
  );
};

export default Label;
