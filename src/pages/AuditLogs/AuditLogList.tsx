import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import PageBreadcrumb from "@/components/common/PageBreadCrumb";
import Button from "@/components/common/Button";
import DataTable from "@/components/common/DataTable";
import axiosInstance from "@/helper/axiosInstance";
import { FaSyncAlt } from "react-icons/fa";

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
  const [logs, setLogs] = useState<AuditLogItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);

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
          <Button
            variant="primary"
            icon={<FaSyncAlt className={loading ? "animate-spin" : ""} />}
            onClick={fetchAuditLogs}
          >
            Refresh Logs
          </Button>
        }
      />

      {/* Filters */}
      <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200/90 dark:border-slate-700/80 shadow-2xs">
        <input
          type="text"
          placeholder="Search by IP, Email, Action..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700/80 rounded-lg font-semibold cursor-pointer focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-slate-700 dark:text-slate-200"
        >
          <option value="">All Statuses</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="WARNING">WARNING</option>
          <option value="FAILED">FAILED</option>
        </select>
        <Button type="submit" variant="primary">
          Search
        </Button>
      </form>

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
    </div>
  );
};

export default AuditLogList;
