import React, { useEffect, useState } from "react";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import reportService from "../../services/reportService";
import { useToastContext } from "../../context/ToastContext/ToastContext";

type ReportTab = "sales" | "purchases" | "inventory" | "profit-loss";

export const Reports: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ReportTab>("sales");
  const [loading, setLoading] = useState<boolean>(false);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  // Report Data States
  const [reportData, setReportData] = useState<any>(null);

  const { notifyError } = useToastContext();

  const fetchReport = async () => {
    setLoading(true);
    try {
      let data = null;
      const params = { startDate, endDate };

      if (activeTab === "sales") {
        data = await reportService.getSalesReport(params);
      } else if (activeTab === "purchases") {
        data = await reportService.getPurchaseReport(params);
      } else if (activeTab === "inventory") {
        data = await reportService.getInventoryReport(params);
      } else if (activeTab === "profit-loss") {
        data = await reportService.getProfitLossReport(params);
      }

      setReportData(data);
    } catch (err: any) {
      console.error("Failed to load report data:", err);
      notifyError("Failed to fetch report data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [activeTab]);

  const handleFilter = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReport();
  };

  return (
    <>
      <PageMeta title="Executive Reports | CBO - MANMED" description="Business reports and analytics" />
      <PageBreadcrumb pageTitle="Executive Reports" />

      <div className="space-y-2.5">
        {/* Top Filters & Tabs Header */}
        <div className="bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5">
          {/* Tab Selection */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: "sales", label: "📊 Sales" },
              { id: "purchases", label: "📦 Purchase" },
              { id: "inventory", label: "🏷️ Inventory" },
              { id: "profit-loss", label: "💰 Profit & Loss" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ReportTab)}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "bg-slate-100 dark:bg-slate-700/60 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Date Filter Form */}
          <form onSubmit={handleFilter} className="flex flex-wrap items-center gap-1.5 w-full md:w-auto">
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200"
            />
            <span className="text-xs text-slate-400 font-medium">to</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="px-2.5 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-md text-slate-700 dark:text-slate-200"
            />
            <button
              type="submit"
              className="px-3 py-1 text-xs font-semibold bg-blue-600 text-white rounded-md hover:bg-blue-700 transition cursor-pointer"
            >
              Filter
            </button>
            {(startDate || endDate) && (
              <button
                type="button"
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  reportService.getSalesReport({}).then(data => setReportData(data)).catch(() => {});
                }}
                className="px-2 py-1 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 cursor-pointer"
              >
                Clear
              </button>
            )}
          </form>
        </div>

        {/* Report Content */}
        {loading ? (
          <div className="flex items-center justify-center h-36 bg-white dark:bg-slate-800 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <>
            {/* Summary Metrics Cards */}
            {reportData?.summary && (
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {Object.entries(reportData.summary).map(([key, value]: [string, any]) => (
                  <div
                    key={key}
                    className="bg-white dark:bg-slate-800 px-3 py-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs"
                  >
                    <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
                      {key.replace(/([A-Z])/g, " $1").trim()}
                    </p>
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mt-0.5">
                      {typeof value === "number"
                        ? key.toLowerCase().includes("amount") ||
                          key.toLowerCase().includes("total") ||
                          key.toLowerCase().includes("value") ||
                          key.toLowerCase().includes("gst")
                          ? `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`
                          : value.toLocaleString("en-IN")
                        : String(value)}
                    </h3>
                  </div>
                ))}
              </div>
            )}

            {/* Sales Table Report */}
            {activeTab === "sales" && reportData?.transactions && (
              <div className="bg-white dark:bg-slate-800 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Sales Invoice Transactions ({reportData.transactions.length})
                  </h3>
                </div>
                <DataTable
                  data={reportData.transactions.map((t: any) => ({
                    ...t,
                    _id: t._id || Math.random().toString(),
                    customerName: t.customerId?.name || t.customerInfo?.name || "Walk-in Customer",
                    formattedDate: t.saleDate ? new Date(t.saleDate).toLocaleDateString("en-IN") : "",
                    netAmountFormatted: `₹${(t.netAmount || 0).toLocaleString("en-IN")}`,
                  }))}
                  columns={[
                    { key: "invoiceNo", header: "Invoice No" },
                    { key: "formattedDate", header: "Date" },
                    { key: "customerName", header: "Customer" },
                    { key: "paymentMode", header: "Payment Mode" },
                    { key: "netAmountFormatted", header: "Total Amount" },
                  ]}
                  actions={false}
                  enableExport={true}
                  exportFileName="Sales_Report"
                />
              </div>
            )}

            {/* Purchase Table Report */}
            {activeTab === "purchases" && reportData?.transactions && (
              <div className="bg-white dark:bg-slate-800 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Purchase Order Transactions ({reportData.transactions.length})
                  </h3>
                </div>
                <DataTable
                  data={reportData.transactions.map((t: any) => ({
                    ...t,
                    _id: t._id || Math.random().toString(),
                    supplierName: t.supplierId?.name || "Supplier",
                    formattedDate: t.invoiceDate ? new Date(t.invoiceDate).toLocaleDateString("en-IN") : "",
                    netAmountFormatted: `₹${(t.netAmount || 0).toLocaleString("en-IN")}`,
                  }))}
                  columns={[
                    { key: "poNumber", header: "PO / Invoice No" },
                    { key: "formattedDate", header: "Date" },
                    { key: "supplierName", header: "Supplier" },
                    { key: "status", header: "Status" },
                    { key: "netAmountFormatted", header: "Total Amount" },
                  ]}
                  actions={false}
                  enableExport={true}
                  exportFileName="Purchase_Report"
                />
              </div>
            )}

            {/* Inventory Table Report */}
            {activeTab === "inventory" && reportData?.products && (
              <div className="bg-white dark:bg-slate-800 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                    Inventory Stock Valuation & Expiry Breakdown ({reportData.products.length})
                  </h3>
                </div>
                <DataTable
                  data={reportData.products.map((item: any) => ({
                    ...item,
                    _id: item._id || Math.random().toString(),
                    stockValuation: `₹${(item.totalValue || 0).toLocaleString("en-IN")}`,
                  }))}
                  columns={[
                    { key: "brandName", header: "Brand Name" },
                    { key: "category", header: "Category" },
                    { key: "totalQuantity", header: "Available Stock" },
                    { key: "stockValuation", header: "Total MRP Value" },
                    { key: "expiryStatus", header: "Expiry Status" },
                  ]}
                  actions={false}
                  enableExport={true}
                  exportFileName="Inventory_Report"
                />
              </div>
            )}

            {/* Profit & Loss Report */}
            {activeTab === "profit-loss" && (
              <div className="bg-white dark:bg-slate-800 px-3 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs space-y-2">
                <h3 className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Financial Profit & Loss Statement
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div className="p-3 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">Total Sales Revenue</p>
                    <h4 className="text-base sm:text-lg font-bold text-emerald-700 dark:text-emerald-300 mt-0.5">
                      ₹{(reportData?.totalRevenue || 0).toLocaleString("en-IN")}
                    </h4>
                  </div>
                  <div className="p-3 bg-rose-50/80 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 rounded-lg">
                    <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">Total Purchase Cost</p>
                    <h4 className="text-base sm:text-lg font-bold text-rose-700 dark:text-rose-300 mt-0.5">
                      ₹{(reportData?.totalCost || 0).toLocaleString("en-IN")}
                    </h4>
                  </div>
                  <div className="p-3 bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <p className="text-[10px] font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider">Gross Net Profit Margin</p>
                    <h4 className="text-base sm:text-lg font-bold text-blue-700 dark:text-blue-300 mt-0.5">
                      ₹{(reportData?.grossProfit || 0).toLocaleString("en-IN")}
                    </h4>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
};

export default Reports;
