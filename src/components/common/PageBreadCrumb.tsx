import React from "react";

interface BreadcrumbProps {
  pageTitle?: string;
  subTitle?: string;
  rightAction?: React.ReactNode;
}

const PageBreadcrumb: React.FC<BreadcrumbProps> = ({ rightAction }) => {
  if (!rightAction) return null;
  return (
    <div className="flex items-center justify-end gap-2.5 mb-2 shrink-0">
      {rightAction}
    </div>
  );
};

export default PageBreadcrumb;
