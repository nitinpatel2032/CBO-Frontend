import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import axiosInstance from '../../helper/axiosInstance';
import { IoMdPartlySunny } from "react-icons/io";
import { BsFillSunsetFill } from "react-icons/bs";
import { FaMoon } from "react-icons/fa";
import {
  FaBoxes,
  FaShoppingCart,
  FaMoneyBillWave,
  FaExclamationTriangle,
  FaClock,
  FaChartLine,
  FaUserCheck,
  FaTruckLoading,
  FaWarehouse,
  FaCreditCard,
} from "react-icons/fa";
import { MdInventory } from "react-icons/md";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { BACKEND_URL } from "../../helper/BaseUrl";

interface DashboardStats {
  inventory: {
    totalMedicines: number;
    totalStock: number;
    totalBatches: number;
    lowStockMedicines: number;
    expiredMedicines: number;
    expiringSoon: number;
  };
  purchases: {
    total: number;
    monthly: number;
    totalAmount: number;
    monthlyAmount: number;
    pendingPOs?: number;
    completedPOs?: number;
    monthlyGst?: number;
  };
  sales: {
    total: number;
    monthly: number;
    totalAmount: number;
    monthlyAmount: number;
    monthlyGst?: number;
  };
  revenue: {
    total: number;
    monthly: number;
  };
  parties?: {
    totalCustomers: number;
    totalSuppliers: number;
  };
  lowStockList?: any[];
  topCustomers?: any[];
  topSuppliers?: any[];
  warehouseStock?: any[];
  paymentTerms?: any[];
  recentTransactions: {
    purchases: any[];
    sales: any[];
  };
}

interface ChartData {
  month: string;
  sales: number;
  purchases: number;
  revenue: number;
}

interface TopMedicine {
  name: string;
  totalQuantity: number;
  totalRevenue: number;
}

export default function Home() {
  const [greet, setGreet] = useState("");
  const [iconData, setIconData] = useState<React.ReactNode>(null);
  const [userName, setUserName] = useState("ADMIN");
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [chartData, setChartData] = useState<ChartData[]>([]);
  const [topMedicines, setTopMedicines] = useState<TopMedicine[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentTime = new Date().getHours();
    let greeting = "";
    let icon;

    if (currentTime >= 5 && currentTime < 12) {
      greeting = "Morning";
      icon = <IoMdPartlySunny size={18} />;
    } else if (currentTime >= 12 && currentTime < 18) {
      greeting = "Afternoon";
      icon = <BsFillSunsetFill size={18} />;
    } else {
      greeting = "Evening";
      icon = <FaMoon size={18} />;
    }
    setGreet(greeting);
    setIconData(icon);

    // Fetch user name for personalized greeting
    import("js-cookie").then((Cookies) => {
      const uid = Cookies.default.get("cbo_userId");
      if (uid) {
        axiosInstance
          .get(`${BACKEND_URL}/users/${uid}`)
          .then((res) => {
            if (res.data?.data?.name) {
              setUserName(res.data.data.name.split(" ")[0].toUpperCase());
            }
          })
          .catch(() => {});
      }
    });
  }, []);

  const [selectedPeriod, setSelectedPeriod] = useState<string>("this_month");
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");

  useEffect(() => {
    fetchDashboardData();
  }, [selectedPeriod]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const params: any = { period: selectedPeriod };
      if (selectedPeriod === "custom" && startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }

      const [statsRes, chartRes, topMedRes] = await Promise.all([
        axiosInstance.get(`${BACKEND_URL}/dashboard/stats`, { params }),
        axiosInstance.get(`${BACKEND_URL}/dashboard/sales-chart`),
        axiosInstance.get(`${BACKEND_URL}/dashboard/top-selling?limit=5`),
      ]);

      setStats(statsRes.data.data);
      setChartData(chartRes.data.data);
      setTopMedicines(topMedRes.data.data);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const StatCard = ({
    title,
    value,
    icon,
    bgColor,
    borderColor,
    iconColor,
    subtext,
  }: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    bgColor: string;
    borderColor: string;
    iconColor: string;
    subtext?: string;
  }) => (
    <div className={`p-3.5 rounded-xl ${bgColor} ${borderColor} border transition-all duration-200 hover:-translate-y-0.5 relative overflow-hidden flex items-center justify-between`}>
      <div className="flex-1 min-w-0 pr-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-0.5 truncate">
          {title}
        </p>
        <p className="text-xl font-bold tracking-tight text-slate-800 dark:text-slate-100">
          {value}
        </p>
        {subtext && (
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-medium truncate">
            {subtext}
          </p>
        )}
      </div>
      <div className={`p-2.5 rounded-lg ${iconColor} bg-white/80 dark:bg-slate-800/80 shadow-2xs shrink-0`}>
        {icon}
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-72">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Dashboard | CBO - MANMED"
        description="Warehouse Management Dashboard"
      />
      <div className="space-y-4">
        {/* Header & Date Filters */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div>
            <h1 className="text-slate-800 dark:text-slate-200 font-bold text-xl flex items-center gap-x-1.5">
              Good {greet} {iconData}, {userName}
            </h1>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Real-time inventory, GST & sales dashboard</p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "today", label: "Today" },
              { id: "this_week", label: "This Week" },
              { id: "this_month", label: "This Month" },
              { id: "this_year", label: "This Year" },
              { id: "custom", label: "Custom" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPeriod(p.id)}
                className={`px-2.5 py-1 text-xs font-semibold rounded transition cursor-pointer ${
                  selectedPeriod === p.id
                    ? "bg-blue-600 text-white shadow-2xs"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}
              >
                {p.label}
              </button>
            ))}

            {selectedPeriod === "custom" && (
              <div className="flex items-center gap-1 ml-1">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-2 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-200"
                />
                <span className="text-xs text-slate-400">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-2 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-200"
                />
                <button
                  onClick={fetchDashboardData}
                  className="px-2 py-1 text-xs font-semibold bg-blue-600 text-white rounded hover:bg-blue-700 transition cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}

            <button
              onClick={fetchDashboardData}
              className="px-2.5 py-1 text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition cursor-pointer"
            >
              🔄
            </button>
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {[
            { label: "New Sales Invoice", path: "/sell-invoice", icon: "🛒", bg: "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-300" },
            { label: "New Purchase Order", path: "/purchase-invoice", icon: "📦", bg: "bg-blue-50/50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40 text-blue-700 dark:text-blue-300" },
            { label: "Product Catalog", path: "/products", icon: "💊", bg: "bg-purple-50/50 dark:bg-purple-950/20 border-purple-100 dark:border-purple-900/40 text-purple-700 dark:text-purple-300" },
            { label: "Executive Reports", path: "/reports", icon: "📊", bg: "bg-amber-50/50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40 text-amber-700 dark:text-amber-300" },
          ].map((act, i) => (
            <Link
              key={i}
              to={act.path}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl border ${act.bg} shadow-2xs hover:shadow-xs transition-all duration-200 hover:-translate-y-0.5 cursor-pointer`}
            >
              <span className="text-base p-1.5 rounded-md bg-white dark:bg-slate-800 shadow-2xs">
                {act.icon}
              </span>
              <span className="text-xs font-semibold tracking-wide">{act.label}</span>
            </Link>
          ))}
        </div>

        {/* Stats Grid (Subtle Pastel Colors, Compact Padding) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          <StatCard
            title="Total Products & Stock"
            value={stats?.inventory.totalMedicines || 0}
            icon={<MdInventory size={20} />}
            bgColor="bg-blue-50/50 dark:bg-blue-950/20"
            borderColor="border-blue-100 dark:border-blue-900/40"
            iconColor="text-blue-600"
            subtext={`${(stats?.inventory.totalStock || 0).toLocaleString()} units across ${stats?.inventory.totalBatches || 0} batches`}
          />
          <StatCard
            title="Active Parties"
            value={(stats?.parties?.totalCustomers || 0) + (stats?.parties?.totalSuppliers || 0)}
            icon={<FaBoxes size={20} />}
            bgColor="bg-indigo-50/50 dark:bg-indigo-950/20"
            borderColor="border-indigo-100 dark:border-indigo-900/40"
            iconColor="text-indigo-600"
            subtext={`${stats?.parties?.totalCustomers || 0} Customers | ${stats?.parties?.totalSuppliers || 0} Suppliers`}
          />
          <StatCard
            title="Period Sales"
            value={formatCurrency(stats?.sales.monthlyAmount || 0)}
            icon={<FaShoppingCart size={20} />}
            bgColor="bg-emerald-50/50 dark:bg-emerald-950/20"
            borderColor="border-emerald-100 dark:border-emerald-900/40"
            iconColor="text-emerald-600"
            subtext={`${stats?.sales.monthly || 0} Sales | GST: ${formatCurrency(stats?.sales.monthlyGst || 0)}`}
          />
          <StatCard
            title="Period Purchases"
            value={formatCurrency(stats?.purchases.monthlyAmount || 0)}
            icon={<FaMoneyBillWave size={20} />}
            bgColor="bg-sky-50/50 dark:bg-sky-950/20"
            borderColor="border-sky-100 dark:border-sky-900/40"
            iconColor="text-sky-600"
            subtext={`${stats?.purchases.monthly || 0} Orders | GST: ${formatCurrency(stats?.purchases.monthlyGst || 0)}`}
          />
          <StatCard
            title="Period Revenue (Net Margin)"
            value={formatCurrency(stats?.revenue.monthly || 0)}
            icon={<FaChartLine size={20} />}
            bgColor="bg-purple-50/50 dark:bg-purple-950/20"
            borderColor="border-purple-100 dark:border-purple-900/40"
            iconColor="text-purple-600"
            subtext={`Net Margin for selected period`}
          />
          <StatCard
            title="Low Stock & Expiry Alerts"
            value={stats?.inventory.lowStockMedicines || 0}
            icon={<FaExclamationTriangle size={20} />}
            bgColor="bg-rose-50/50 dark:bg-rose-950/20"
            borderColor="border-rose-100 dark:border-rose-900/40"
            iconColor="text-rose-600"
            subtext={`${stats?.inventory.expiringSoon || 0} expiring | ${stats?.inventory.expiredMedicines || 0} expired`}
          />
        </div>

        {/* PO Order Pipeline Status Banner (Subtle Blue Box) */}
        <div className="bg-blue-50/60 dark:bg-blue-950/30 rounded-xl p-3.5 border border-blue-100 dark:border-blue-900/40 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-300">
              <FaShoppingCart size={18} />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Purchase Orders Pipeline</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Track pending reorders and completed supplier fulfillments
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-white dark:bg-slate-800 px-3 py-1 rounded-md border border-blue-100 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
              <span className="text-slate-600 dark:text-slate-300">Pending:</span>
              <span className="text-amber-600 font-mono font-bold">{stats?.purchases.pendingPOs || 0}</span>
            </div>
            <div className="bg-white dark:bg-slate-800 px-3 py-1 rounded-md border border-blue-100 dark:border-slate-700 text-xs font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-slate-600 dark:text-slate-300">Completed:</span>
              <span className="text-emerald-600 font-mono font-bold">{stats?.purchases.completedPOs || 0}</span>
            </div>
            <Link
              to="/purchase-invoice"
              className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded transition-colors"
            >
              + Create PO
            </Link>
          </div>
        </div>

        {/* Top Customers & Top Suppliers Leaderboards (2-Column Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Top Customers */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <FaUserCheck className="text-emerald-600 text-sm" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Top Customers (Sales Volume)
                </h3>
              </div>
              <Link to="/customers" className="text-[11px] font-semibold text-emerald-600 hover:text-emerald-700">
                View All &rarr;
              </Link>
            </div>
            <div className="space-y-2">
              {stats?.topCustomers && stats.topCustomers.length > 0 ? (
                stats.topCustomers.map((cust: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded-lg bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-[10px] shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {cust._id || "Walk-in Customer"}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold text-emerald-600 block">
                        {formatCurrency(cust.totalSpent)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {cust.totalInvoices} sales
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-3 text-center">No sales recorded for period</p>
              )}
            </div>
          </div>

          {/* Top Suppliers */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <FaTruckLoading className="text-blue-600 text-sm" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Top Suppliers (PO Volume)
                </h3>
              </div>
              <Link to="/suppliers" className="text-[11px] font-semibold text-blue-600 hover:text-blue-700">
                View All &rarr;
              </Link>
            </div>
            <div className="space-y-2">
              {stats?.topSuppliers && stats.topSuppliers.length > 0 ? (
                stats.topSuppliers.map((supp: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded-lg bg-blue-50/40 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 flex items-center justify-center rounded-full bg-blue-100 text-blue-700 font-bold text-[10px] shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                        {supp._id || "Supplier"}
                      </span>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-xs font-extrabold text-blue-600 block">
                        {formatCurrency(supp.totalPurchased)}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {supp.totalOrders} orders
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-3 text-center">No orders recorded for period</p>
              )}
            </div>
          </div>
        </div>

        {/* Warehouse Stock & Payment Terms Distribution (2-Column Grid) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Warehouse Stock */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center gap-1.5 mb-3">
              <FaWarehouse className="text-purple-600 text-sm" />
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Warehouse Stock Distribution
              </h3>
            </div>
            <div className="space-y-2">
              {stats?.warehouseStock && stats.warehouseStock.length > 0 ? (
                stats.warehouseStock.map((wh: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded-lg bg-purple-50/40 dark:bg-purple-950/20 border border-purple-100 dark:border-purple-900/30 text-xs"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {wh._id}
                    </span>
                    <div className="text-right">
                      <span className="font-bold text-purple-700 dark:text-purple-300">
                        {wh.totalStock.toLocaleString()} units
                      </span>
                      <span className="text-[10px] text-slate-400 ml-2">
                        ({wh.totalBatches} batches)
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-3 text-center">No stock available</p>
              )}
            </div>
          </div>

          {/* Payment Terms Breakdown */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center gap-1.5 mb-3">
              <FaCreditCard className="text-amber-600 text-sm" />
              <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                Sales Payment Terms Breakdown
              </h3>
            </div>
            <div className="space-y-2">
              {stats?.paymentTerms && stats.paymentTerms.length > 0 ? (
                stats.paymentTerms.map((pt: any, index: number) => (
                  <div
                    key={index}
                    className="flex items-center justify-between p-2 rounded-lg bg-amber-50/40 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 text-xs"
                  >
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {pt._id || "Standard"}
                    </span>
                    <div className="text-right">
                      <span className="font-bold text-amber-700 dark:text-amber-300">
                        {formatCurrency(pt.totalAmount)}
                      </span>
                      <span className="text-[10px] text-slate-400 ml-2">
                        ({pt.count} sales)
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-slate-400 py-3 text-center">No payment terms recorded</p>
              )}
            </div>
          </div>
        </div>

        {/* Charts Row (Compact Height 240px) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Sales & Purchase Trend */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
              <FaChartLine className="text-blue-600" />
              Sales & Purchase Trend ({new Date().getFullYear()})
            </h2>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: any) => formatCurrency(Number(value || 0))}
                  contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Line
                  type="monotone"
                  dataKey="sales"
                  stroke="#10b981"
                  strokeWidth={2}
                  name="Sales"
                />
                <Line
                  type="monotone"
                  dataKey="purchases"
                  stroke="#ef4444"
                  strokeWidth={2}
                  name="Purchases"
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#2563eb"
                  strokeWidth={2}
                  name="Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Selling Medicines */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3 flex items-center gap-1.5">
              <FaChartLine className="text-emerald-600" />
              Top Selling Medicines
            </h2>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={topMedicines}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis dataKey="name" angle={-30} textAnchor="end" height={60} tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value: any, name: any) =>
                    name === "totalRevenue"
                      ? formatCurrency(value)
                      : `${value} units`
                  }
                  contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="totalQuantity" fill="#2563eb" radius={[4, 4, 0, 0]} name="Quantity Sold" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts & Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Alerts */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">
              Stock Alerts
            </h2>
            <div className="space-y-2.5">
              <div className="flex items-center gap-3 p-2.5 bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-lg">
                <FaExclamationTriangle className="text-rose-600 text-base shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-white">
                    Low Stock Alert
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {stats?.inventory.lowStockMedicines || 0} items need restock
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 bg-amber-50/60 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30 rounded-lg">
                <FaClock className="text-amber-600 text-base shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-white">
                    Expiring Soon
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {stats?.inventory.expiringSoon || 0} items in 30 days
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-2.5 bg-slate-50 dark:bg-slate-700/40 border border-slate-200 dark:border-slate-600 rounded-lg">
                <FaBoxes className="text-slate-500 text-base shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-800 dark:text-white">
                    Expired Stock
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {stats?.inventory.expiredMedicines || 0} items expired
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Sales */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">
              Recent Sales
            </h2>
            <div className="space-y-2">
              {stats?.recentTransactions.sales.slice(0, 5).map((sale: any) => (
                <div
                  key={sale._id}
                  className="flex items-center justify-between p-2.5 bg-slate-50/60 dark:bg-slate-700/30 border border-slate-100 dark:border-slate-700/50 rounded-lg"
                >
                  <div>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                      {sale.invoiceNo}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {sale.customerInfo?.name || "Walk-in"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-emerald-600">
                      {formatCurrency(sale.netAmount)}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(sale.invoiceDate).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Purchases */}
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <h2 className="text-sm font-bold text-slate-800 dark:text-slate-200 mb-3">
              Recent Purchases
            </h2>
            <div className="space-y-2">
              {stats?.recentTransactions.purchases.slice(0, 5).map((purchase: any) => (
                <div
                  key={purchase._id}
                  className="flex items-center justify-between p-2.5 bg-slate-50/60 dark:bg-slate-700/30 border border-slate-100 dark:border-slate-700/50 rounded-lg"
                >
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {purchase.purchaseEntryNo || "N/A"}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {purchase.purchaseOrderId?.supplierId?.name || "Supplier"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-blue-600">
                      {formatCurrency(purchase.netAmount)}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(purchase.entryDate).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Priority Restock Alert List (Subtle & Compact Table) */}
        {stats?.lowStockList && stats.lowStockList.length > 0 && (
          <div className="bg-white dark:bg-slate-800 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5">
                <FaExclamationTriangle className="text-rose-500 text-sm" />
                <h3 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                  Priority Restock Needed (Low Stock Batches)
                </h3>
              </div>
              <Link
                to="/purchase-invoice"
                className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400"
              >
                Create PO &rarr;
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-700/50 text-slate-500 dark:text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-700">
                    <th className="py-2 px-3">Medicine / Product</th>
                    <th className="py-2 px-3">Batch No</th>
                    <th className="py-2 px-3">Pack Size</th>
                    <th className="py-2 px-3">Available Stock</th>
                    <th className="py-2 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-slate-700 dark:text-slate-300">
                  {stats.lowStockList.map((batch: any) => (
                    <tr key={batch._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30">
                      <td className="py-2 px-3 font-semibold text-slate-800 dark:text-slate-100">
                        {batch.productId?.brandName || "Unknown Product"}
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-slate-600 dark:text-slate-400">{batch.batchNumber}</td>
                      <td className="py-2 px-3 text-slate-500">{batch.productId?.packSize || "-"}</td>
                      <td className="py-2 px-3 font-bold text-rose-600">
                        {batch.quantityAvailable} units
                      </td>
                      <td className="py-2 px-3 text-right">
                        <Link
                          to="/purchase-invoice"
                          className="px-2 py-0.5 text-[11px] font-semibold bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/30 dark:text-blue-300 rounded transition-colors"
                        >
                          Reorder
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Summary Cards (Subtle Pastel Backgrounds, Compact Padding) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-blue-50/60 border border-blue-100 dark:bg-blue-950/20 dark:border-blue-900/40 rounded-xl p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300 mb-1">
              Total Sales (All Time)
            </h3>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {formatCurrency(stats?.sales.totalAmount || 0)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {stats?.sales.total || 0} transactions
            </p>
          </div>
          <div className="bg-amber-50/60 border border-amber-100 dark:bg-amber-950/20 dark:border-amber-900/40 rounded-xl p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300 mb-1">
              Total Purchases (All Time)
            </h3>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {formatCurrency(stats?.purchases.totalAmount || 0)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {stats?.purchases.total || 0} orders
            </p>
          </div>
          <div className="bg-emerald-50/60 border border-emerald-100 dark:bg-emerald-950/20 dark:border-emerald-900/40 rounded-xl p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300 mb-1">
              Total Revenue (All Time)
            </h3>
            <p className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {formatCurrency(stats?.revenue.total || 0)}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 font-medium">Net profit</p>
          </div>
        </div>
      </div>
    </>
  );
}
