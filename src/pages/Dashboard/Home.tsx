import { useEffect, useState } from "react";
import { Link } from "react-router";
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
    lowStockMedicines: number;
    expiredMedicines: number;
    expiringSoon: number;
  };
  purchases: {
    total: number;
    monthly: number;
    totalAmount: number;
    monthlyAmount: number;
  };
  sales: {
    total: number;
    monthly: number;
    totalAmount: number;
    monthlyAmount: number;
  };
  revenue: {
    total: number;
    monthly: number;
  };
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
      icon = <IoMdPartlySunny size={20} />;
    } else if (currentTime >= 12 && currentTime < 18) {
      greeting = "Afternoon";
      icon = <BsFillSunsetFill size={20} />;
    } else {
      greeting = "Evening";
      icon = <FaMoon size={20} />;
    }
    setGreet(greeting);
    setIconData(icon);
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
    color,
    subtext,
  }: {
    title: string;
    value: string | number;
    icon: React.ReactNode;
    color: string;
    subtext?: string;
  }) => (
    <div className="group bg-white dark:bg-slate-800/90 rounded-2xl shadow-xs hover:shadow-md p-5 border border-slate-200/80 dark:border-slate-700/80 transition-all duration-200 hover:-translate-y-0.5 backdrop-blur-xs relative overflow-hidden">
      <div className="absolute top-0 left-0 w-1.5 h-full bg-blue-600 rounded-l-2xl group-hover:w-2 transition-all"></div>
      <div className="flex items-center justify-between pl-2">
        <div className="flex-1">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1">
            {title}
          </p>
          <p className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 font-medium">
              {subtext}
            </p>
          )}
        </div>
        <div
          className={`p-3.5 rounded-xl ${color} bg-opacity-15 dark:bg-opacity-25 shadow-xs group-hover:scale-105 transition-transform`}
        >
          <div className={`${color.replace("bg-", "text-")}`}>{icon}</div>
        </div>
      </div>
    </div>
  );



  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <>
      <PageMeta
        title="Dashboard | CBO - MANMED"
        description="Warehouse Management Dashboard"
      />
      <div className="space-y-6">
        {/* Header & Date Filters */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700 shadow-xs">
          <div>
            <h1 className="text-slate-800 dark:text-slate-200 font-bold text-2xl flex items-center gap-x-2">
              Good {greet} {iconData}, ADMIN
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Real-time inventory & sales dashboard</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "today", label: "Today" },
              { id: "this_week", label: "This Week" },
              { id: "this_month", label: "This Month" },
              { id: "this_year", label: "This Year" },
              { id: "custom", label: "Custom Range" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPeriod(p.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                  selectedPeriod === p.id
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
                }`}
              >
                {p.label}
              </button>
            ))}

            {selectedPeriod === "custom" && (
              <div className="flex items-center gap-1.5 ml-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-2 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-200"
                />
                <span className="text-xs text-slate-500">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-2 py-1 text-xs bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded text-slate-700 dark:text-slate-200"
                />
                <button
                  onClick={fetchDashboardData}
                  className="px-2.5 py-1 text-xs font-semibold bg-emerald-600 text-white rounded hover:bg-emerald-700 transition cursor-pointer"
                >
                  Apply
                </button>
              </div>
            )}

            <button
              onClick={fetchDashboardData}
              className="px-3 py-1.5 text-xs font-semibold bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 transition cursor-pointer"
            >
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* Quick Action Shortcuts */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: "New Sales Invoice", path: "/sell-invoice", icon: "🛒", bg: "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300" },
            { label: "New Purchase Order", path: "/purchase-invoice", icon: "📦", bg: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300" },
            { label: "Product Catalog", path: "/products", icon: "💊", bg: "bg-purple-50 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300" },
            { label: "Executive Reports", path: "/reports", icon: "📊", bg: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300" },
          ].map((act, i) => (
            <Link
              key={i}
              to={act.path}
              className={`flex items-center gap-3 p-3.5 rounded-xl border ${act.bg} shadow-xs hover:shadow-md transition-all duration-200 hover:-translate-y-0.5 group cursor-pointer`}
            >
              <span className="text-xl p-2 rounded-lg bg-white dark:bg-slate-800 shadow-xs group-hover:scale-110 transition-transform">
                {act.icon}
              </span>
              <span className="text-xs font-bold tracking-wide">{act.label}</span>
            </Link>
          ))}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Medicines"
            value={stats?.inventory.totalMedicines || 0}
            icon={<MdInventory size={24} />}
            color="bg-blue-500"
            subtext={`${stats?.inventory.totalStock || 0} units in stock`}
          />
          <StatCard
            title="Monthly Sales"
            value={formatCurrency(stats?.sales.monthlyAmount || 0)}
            icon={<FaShoppingCart size={24} />}
            color="bg-green-500"
            subtext={`${stats?.sales.monthly || 0} transactions`}
          />
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(stats?.revenue.monthly || 0)}
            icon={<FaMoneyBillWave size={24} />}
            color="bg-purple-500"
            subtext="Profit this month"
          />
          <StatCard
            title="Low Stock Items"
            value={stats?.inventory.lowStockMedicines || 0}
            icon={<FaExclamationTriangle size={24} />}
            color="bg-red-500"
            subtext={`${stats?.inventory.expiringSoon || 0} expiring soon`}
          />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales & Purchase Trend */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
              <FaChartLine className="text-blue-600" />
              Sales & Purchase Trend ({new Date().getFullYear()})
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(value: any) => formatCurrency(Number(value || 0))}
                />
                <Legend />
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
                  stroke="#3b82f6"
                  strokeWidth={2}
                  name="Revenue"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Top Selling Medicines */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4 flex items-center gap-2">
              <FaChartLine className="text-green-600" />
              Top Selling Medicines
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topMedicines}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip
                  formatter={(value: any, name: any) =>
                    name === "totalRevenue"
                      ? formatCurrency(value)
                      : `${value} units`
                  }
                />
                <Legend />
                <Bar dataKey="totalQuantity" fill="#3b82f6" name="Quantity Sold" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alerts & Recent Transactions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Alerts */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
              Alerts
            </h2>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <FaExclamationTriangle className="text-red-600 text-xl" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Low Stock
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {stats?.inventory.lowStockMedicines || 0} items need restock
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <FaClock className="text-orange-600 text-xl" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Expiring Soon
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {stats?.inventory.expiringSoon || 0} items in 30 days
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
                <FaBoxes className="text-gray-600 text-xl" />
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    Expired
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    {stats?.inventory.expiredMedicines || 0} items expired
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Sales */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
              Recent Sales
            </h2>
            <div className="space-y-3">
              {stats?.recentTransactions.sales.slice(0, 5).map((sale: any) => (
                <div
                  key={sale._id}
                  className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {sale.invoiceNo}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {sale.customerInfo?.name || "Walk-in"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-green-600">
                      {formatCurrency(sale.netAmount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(sale.invoiceDate).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Purchases */}
          <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700">
            <h2 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-4">
              Recent Purchases
            </h2>
            <div className="space-y-3">
              {stats?.recentTransactions.purchases.slice(0, 5).map((purchase: any) => (
                <div
                  key={purchase._id}
                  className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-lg"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        {purchase.purchaseEntryNo || "N/A"}
                      </span>
                      {/* Optional: Show PO Ref */}
                      <span className="text-xs text-slate-400">
                        (PO: {purchase.purchaseOrderId?.invoiceNo})
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                      {purchase.purchaseOrderId?.supplierId?.name || "Unknown"}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-red-600">
                      {formatCurrency(purchase.netAmount)}
                    </p>
                    <p className="text-xs text-slate-500">
                      {new Date(purchase.entryDate).toLocaleDateString('en-GB')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-sm font-medium opacity-90 mb-2">
              Total Sales (All Time)
            </h3>
            <p className="text-3xl font-bold">
              {formatCurrency(stats?.sales.totalAmount || 0)}
            </p>
            <p className="text-sm opacity-75 mt-2">
              {stats?.sales.total || 0} transactions
            </p>
          </div>
          <div className="bg-gradient-to-br from-red-500 to-red-600 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-sm font-medium opacity-90 mb-2">
              Total Purchases (All Time)
            </h3>
            <p className="text-3xl font-bold">
              {formatCurrency(stats?.purchases.totalAmount || 0)}
            </p>
            <p className="text-sm opacity-75 mt-2">
              {stats?.purchases.total || 0} orders
            </p>
          </div>
          <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-lg shadow-md p-6 text-white">
            <h3 className="text-sm font-medium opacity-90 mb-2">
              Total Revenue (All Time)
            </h3>
            <p className="text-3xl font-bold">
              {formatCurrency(stats?.revenue.total || 0)}
            </p>
            <p className="text-sm opacity-75 mt-2">Net profit</p>
          </div>
        </div>
      </div>
    </>
  );
}
