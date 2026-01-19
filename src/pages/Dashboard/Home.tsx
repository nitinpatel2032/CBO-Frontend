import { useEffect, useState } from "react";
import PageMeta from "../../components/common/PageMeta";
import axios from "axios";
import Cookies from "js-cookie";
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

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = Cookies.get("CBO-Token");
      const config = { headers: { Authorization: `Bearer ${token}` } };

      const [statsRes, chartRes, topMedRes] = await Promise.all([
        axios.get(`${BACKEND_URL}/dashboard/stats`, config),
        axios.get(`${BACKEND_URL}/dashboard/sales-chart`, config),
        axios.get(`${BACKEND_URL}/dashboard/top-selling?limit=5`, config),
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
    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 mb-1">
            {title}
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white">
            {value}
          </p>
          {subtext && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {subtext}
            </p>
          )}
        </div>
        <div
          className={`p-4 rounded-full ${color} bg-opacity-10 dark:bg-opacity-20`}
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
        {/* Header */}
        <div className="flex items-center justify-between">
          <h1 className="text-slate-800 dark:text-slate-200 font-bold text-3xl flex items-center gap-x-2">
            Good {greet} {iconData}, ADMIN
          </h1>
          <button
            onClick={fetchDashboardData}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Refresh Data
          </button>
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
