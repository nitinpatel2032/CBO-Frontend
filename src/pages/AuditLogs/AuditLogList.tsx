import React, { useEffect, useState } from "react";
import PageMeta from "@/components/common/PageMeta";
import DataTable from "@/components/common/DataTable";
import axiosInstance from "@/helper/axiosInstance";
import { FaShieldAlt, FaSyncAlt } from "react-icons/fa";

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

  const columns = [
    {
      key: "createdAt",
      header: "Timestamp",
      render: (row: AuditLogItem) => (
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {new Date(row.createdAt).toLocaleString("en-GB")}
        </span>
      ),
    },
    {
      key: "userEmail",
      header: "User",
      render: (row: AuditLogItem) => (
        <div>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{row.userEmail}</p>
          <span className="text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            {row.userRole}
          </span>
        </div>
      ),
    },
    {
      key: "action",
      header: "Action Event",
      render: (row: AuditLogItem) => (
        <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400 tracking-wide font-mono">
          {row.action}
        </span>
      ),
    },
    {
      key: "resource",
      header: "Resource Path",
      render: (row: AuditLogItem) => (
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
            {row.method}
          </span>
          <span className="text-xs text-slate-600 dark:text-slate-400 font-mono truncate max-w-[200px]">
            {row.resource}
          </span>
        </div>
      ),
    },
    {
      key: "ipAddress",
      header: "IP Address",
      render: (row: AuditLogItem) => (
        <span className="text-xs font-mono text-slate-600 dark:text-slate-400">
          {row.ipAddress}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (row: AuditLogItem) => {
        const isSuccess = row.status === "SUCCESS";
        const isWarning = row.status === "WARNING";
        return (
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
              isSuccess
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
    <div className="space-y-6">
      <PageMeta title="Security & Audit Logs | CBO Enterprise" description="Security audit log monitoring" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-2xl shadow-md">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/20 text-blue-400 border border-blue-400/30 rounded-xl">
            <FaShieldAlt className="text-2xl" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Security & Audit Logs</h1>
            <p className="text-xs text-slate-400">Real-time enterprise event tracking and breach monitoring</p>
          </div>
        </div>
        <button
          onClick={fetchAuditLogs}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition cursor-pointer self-start sm:self-auto"
        >
          <FaSyncAlt className={loading ? "animate-spin" : ""} /> Refresh Logs
        </button>
      </div>

      {/* Filters */}
      <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
        <input
          type="text"
          placeholder="Search by IP, Email, Action..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[220px] px-3.5 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg font-medium cursor-pointer"
        >
          <option value="">All Statuses</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="WARNING">WARNING</option>
          <option value="FAILED">FAILED</option>
        </select>
        <button
          type="submit"
          className="px-4 py-2 text-xs font-bold bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition cursor-pointer"
        >
          Search
        </button>
      </form>

      {/* Audit Log Table */}
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <DataTable columns={columns} data={logs} loading={loading} />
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
