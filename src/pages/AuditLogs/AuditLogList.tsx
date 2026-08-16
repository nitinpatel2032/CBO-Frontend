import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Button from "@/components/common/Button";
import DataTable from "@/components/common/DataTable";
import TableFilterBar from "@/components/common/TableFilterBar";
import axiosInstance from "@/helper/axiosInstance";
import { FaSyncAlt, FaTrash } from "react-icons/fa";
import ConfirmModal from "@/components/common/ConfirmModal";
import Toast from "@/components/common/Toast";
import { usePermission } from "@/context/PermissionContext";

interface AuditLogItem {
  _id: string;
  userEmail: string;
  userRole: string;
  action: string;
  resource: string;
  method: string;
  ipAddress: string;
  status: "SUCCESS" | "FAILED" | "WARNING";
  createdAt: string;
  isActive?: boolean;
}

export const AuditLogList: React.FC = () => {
  const { hasPermission } = usePermission();
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [clearing, setClearing] = useState<boolean>(false);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

  // Modal and Toast state
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {},
  });

  const [toast, setToast] = useState<{
    isOpen: boolean;
    message: string;
    type: "success" | "error";
  }>({
    isOpen: false,
    message: "",
    type: "success",
  });

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ isOpen: true, message, type });
  };

  const handleClearLogs = () => {
    setConfirmModal({
      isOpen: true,
      title: "Clear All Audit Logs",
      message: "Are you sure you want to permanently delete all security and audit logs? This action cannot be undone.",
      onConfirm: async () => {
        setClearing(true);
        try {
          const res = await axiosInstance.delete("/audit-logs/clear");
          showToast(res.data?.message || "Audit logs cleared successfully", "success");
          setPage(1);
          fetchAuditLogs();
        } catch (err: any) {
          showToast(err.response?.data?.message || "Failed to clear audit logs", "error");
        } finally {
          setClearing(false);
          setConfirmModal((prev) => ({ ...prev, isOpen: false }));
        }
      },
    });
  };

  const fetchAuditLogs = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.get("/audit-logs", {
        params: { page, limit: 15, search, status: statusFilter },
      });
      if (response.data.success) {
        setLogs(response.data.logs || []);
        setTotalPages(response.data.pagination?.pages || 1);
      }
    } catch (err) {
      console.error("Failed to load audit logs:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, [page, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    fetchAuditLogs();
  };

  const truncateString = (str: string, maxLength: number = 20) => {
    if (!str) return "";
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength) + "...";
  };

  const columns = [
    {
      key: "createdAt",
      header: "Timestamp",
      className: "w-[160px]",
      render: (row: AuditLogItem) => (
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400 block truncate" title={new Date(row.createdAt).toLocaleString("en-GB")}>
          {new Date(row.createdAt).toLocaleString("en-GB")}
        </span>
      ),
    },
    {
      key: "userEmail",
      header: "User",
      className: "w-[160px]",
      render: (row: AuditLogItem) => (
        <div className="truncate min-w-0" title={row.userEmail}>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate cursor-help">
            {truncateString(row.userEmail, 20)}
          </p>
          <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 inline-block mt-0.5">
            {row.userRole}
          </span>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action Event",
      className: "w-[220px]",
      render: (row: AuditLogItem) => (
        <span
          title={row.action}
          className="text-xs font-extrabold text-brand-600 dark:text-brand-400 tracking-wide font-mono block truncate cursor-help"
        >
          {truncateString(row.action, 20)}
        </span>
      ),
    },
    {
      key: "ipAddress",
      header: "IP Address",
      className: "w-[150px]",
      render: (row: AuditLogItem) => (
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400 block truncate cursor-help" title={row.ipAddress}>
          {truncateString(row.ipAddress, 20)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "w-[110px]",
      render: (row: AuditLogItem) => {
        const isSuccess = row.status === "SUCCESS";
        const isWarning = row.status === "WARNING";
        return (
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap ${isSuccess
                ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300"
                : isWarning
                  ? "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300"
                  : "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300"
              }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isSuccess ? "bg-emerald-500" : isWarning ? "bg-amber-500" : "bg-rose-500"}`}></span>
            {row.status}
          </span>
        );
      },
    },
  ];

  return (
    <div className="space-y-3.5">
      <PageMeta title="Security & Audit Logs | CBO Enterprise" description="Security audit log monitoring" />

      <PageBreadcrumb
        pageTitle="Security & Audit Logs"
        subTitle="Real-time enterprise event tracking and security monitoring"
        rightAction={
          <div className="flex items-center gap-2">
            {hasPermission("user.delete") && (
              <Button
                variant="danger"
                icon={<FaTrash />}
                onClick={handleClearLogs}
                disabled={clearing || logs.length === 0}
              >
                Clear Logs
              </Button>
            )}
            <Button
              variant="primary"
              icon={<FaSyncAlt className={loading ? "animate-spin" : ""} />}
              onClick={fetchAuditLogs}
            >
              Refresh Logs
            </Button>
          </div>
        }
      />

      {/* Unified Filters Bar */}
      <TableFilterBar
        searchValue={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        searchPlaceholder="Search by IP, Email, Action, Resource..."
        filteredCount={logs.length}
        totalCount={logs.length}
        itemName="Logs"
        filters={[
          {
            id: "status",
            value: statusFilter,
            onChange: (val) => {
              setStatusFilter(val);
              setPage(1);
            },
            options: [
              { label: "All Statuses", value: "" },
              { label: "SUCCESS", value: "SUCCESS" },
              { label: "WARNING", value: "WARNING" },
              { label: "FAILED", value: "FAILED" }
            ]
          }
        ]}
        customFilters={
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setPage(1);
              fetchAuditLogs();
            }}
          >
            Filter
          </Button>
        }
      />

      {/* Audit Log Table */}
      <div className="w-full">
        <DataTable columns={columns} data={logs} loading={loading} actions={false} />
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="px-3 py-1.5 font-bold rounded bg-slate-100 dark:bg-slate-700 disabled:opacity-50 cursor-pointer"
          >
            Previous
          </button>
          <span className="font-semibold text-slate-600 dark:text-slate-300">
            Page {page} of {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="px-3 py-1.5 font-bold rounded bg-slate-100 dark:bg-slate-700 disabled:opacity-50 cursor-pointer"
          >
            Next
          </button>
        </div>
      )}

      {/* Confirm Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={confirmModal.onConfirm}
        title={confirmModal.title}
        message={confirmModal.message}
        type="danger"
        confirmText="Clear All"
      />

      {/* Toast Notification */}
      <Toast
        isOpen={toast.isOpen}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
        message={toast.message}
        type={toast.type}
      />
    </div>
  );
};

export default AuditLogList;
