import React, { useState, useEffect } from "react";
import { FaPlus, FaUsers, FaBullseye, FaTrophy, FaClipboardList, FaTrash } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Toast from "../../components/common/Toast";
import Button from "../../components/common/Button";
import Badge from "../../components/common/Badge";
import TableFilterBar from "../../components/common/TableFilterBar";
import SearchableSelect from "../../components/common/SearchableSelect";
import axiosInstance from "../../helper/axiosInstance";
import { BACKEND_URL } from "../../helper/BaseUrl";

interface MRStats {
  visitsThisMonth: number;
  achievedAmount: number;
  achievementPercent: number;
  totalCollections: number;
  commissionEarned: number;
}

interface MedicalRep {
  _id: string;
  name: string;
  empCode: string;
  phone: string;
  email?: string;
  headquarters: string;
  assignedTerritory: string;
  monthlyTargetAmount: number;
  monthlyTargetUnits: number;
  commissionPercent: number;
  assignedWarehouse?: { _id: string; name: string };
  assignedCustomers?: Array<{ _id: string; name: string }>;
  isActive?: boolean;
  stats?: MRStats;
}

interface DCRLog {
  _id: string;
  mrId: { _id: string; name: string; empCode: string; headquarters: string };
  visitDate: string;
  targetType: "CHEMIST" | "DOCTOR";
  doctorOrPartyName: string;
  purpose: "ORDER_BOOKING" | "PAYMENT_COLLECTION" | "SAMPLING" | "REGULAR_VISIT";
  orderBookedAmount: number;
  collectionAmount: number;
  notes: string;
  location: string;
  sampleItems?: Array<{ productName: string; quantity: number }>;
  isActive?: boolean;
}

interface CustomerOption {
  _id: string;
  name: string;
  address?: string;
  pincode?: string;
}

interface ProductOption {
  _id: string;
  brandName: string;
  packSize?: string;
  category?: string;
}

export default function MRTracking() {
  const [activeTab, setActiveTab] = useState<"leaderboard" | "dcr">("leaderboard");
  const [reps, setReps] = useState<MedicalRep[]>([]);
  const [dcrLogs, setDcrLogs] = useState<DCRLog[]>([]);
  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // DCR Form Visibility
  const [showDCRForm, setShowDCRForm] = useState(false);

  // Form States
  const [dcrFormData, setDcrFormData] = useState({
    mrId: "",
    visitDate: new Date().toISOString().split("T")[0],
    targetType: "CHEMIST" as "CHEMIST" | "DOCTOR",
    doctorOrPartyName: "",
    purpose: "ORDER_BOOKING" as "ORDER_BOOKING" | "PAYMENT_COLLECTION" | "SAMPLING" | "REGULAR_VISIT",
    orderBookedAmount: 0,
    collectionAmount: 0,
    location: "",
    notes: "",
    sampleItems: [] as Array<{ productName: string; quantity: number }>,
  });
  const [dcrErrors, setDcrErrors] = useState<Record<string, string>>({});

  // Modal & Toast States
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "danger" | "warning";
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "warning",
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

  const fetchData = async () => {
    setLoading(true);
    try {
      const [repsRes, dcrRes, custRes, prodRes] = await Promise.all([
        axiosInstance.get(`${BACKEND_URL}/field-reps`),
        axiosInstance.get(`${BACKEND_URL}/field-reps/dcr`),
        axiosInstance.get(`${BACKEND_URL}/customers?minimal=true`),
        axiosInstance.get(`${BACKEND_URL}/products?active=true`),
      ]);

      if (repsRes.data?.data) {
        setReps(repsRes.data.data);
      }
      if (dcrRes.data?.data) {
        setDcrLogs(dcrRes.data.data);
      }
      if (custRes.data?.data && Array.isArray(custRes.data.data)) {
        setCustomers(custRes.data.data);
      } else if (Array.isArray(custRes.data)) {
        setCustomers(custRes.data);
      }
      if (prodRes.data?.data && Array.isArray(prodRes.data.data)) {
        setProducts(prodRes.data.data);
      } else if (Array.isArray(prodRes.data)) {
        setProducts(prodRes.data);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to load Field Force data", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerSelect = (customerName: string) => {
    const selected = customers.find((c) => c.name === customerName);
    const autofilledLocation = selected
      ? [selected.address, selected.pincode].filter(Boolean).join(", ")
      : "";

    setDcrFormData((prev) => ({
      ...prev,
      doctorOrPartyName: customerName,
      location: autofilledLocation || prev.location,
    }));
    if (dcrErrors.doctorOrPartyName) setDcrErrors((prev) => ({ ...prev, doctorOrPartyName: "" }));
    if (dcrErrors.location) setDcrErrors((prev) => ({ ...prev, location: "" }));
  };

  // Sample items manipulation
  const handleAddSampleItem = () => {
    setDcrFormData((prev) => ({
      ...prev,
      sampleItems: [...prev.sampleItems, { productName: "", quantity: 1 }],
    }));
  };

  const handleUpdateSampleItem = (index: number, field: "productName" | "quantity", value: any) => {
    setDcrFormData((prev) => {
      const updated = [...prev.sampleItems];
      updated[index] = { ...updated[index], [field]: value };
      return { ...prev, sampleItems: updated };
    });
  };

  const handleRemoveSampleItem = (index: number) => {
    setDcrFormData((prev) => ({
      ...prev,
      sampleItems: prev.sampleItems.filter((_, i) => i !== index),
    }));
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Aggregated KPIs
  const totalTarget = reps.reduce((sum, r) => sum + (Number(r.monthlyTargetAmount) || 0), 0);
  const totalAchieved = reps.reduce((sum, r) => sum + (Number(r.stats?.achievedAmount) || 0), 0);
  const overallPercent = totalTarget > 0 ? Math.round((totalAchieved / totalTarget) * 100) : 0;
  const totalVisitsToday = dcrLogs.filter(
    (l) => new Date(l.visitDate).toDateString() === new Date().toDateString()
  ).length;

  const validateDCRForm = () => {
    const errors: Record<string, string> = {};

    if (!dcrFormData.mrId) {
      errors.mrId = "Please select a medical representative";
    }

    if (!dcrFormData.visitDate) {
      errors.visitDate = "Visit date is required";
    }

    if (!dcrFormData.doctorOrPartyName.trim()) {
      errors.doctorOrPartyName = dcrFormData.targetType === "CHEMIST" ? "Please select a chemist store" : "Doctor name is required";
    } else if (dcrFormData.doctorOrPartyName.trim().length < 2) {
      errors.doctorOrPartyName = "Name must be at least 2 characters";
    }

    if (!dcrFormData.location.trim()) {
      errors.location = "Location / area is required";
    }

    if (Number(dcrFormData.orderBookedAmount) < 0) {
      errors.orderBookedAmount = "Order amount cannot be negative";
    }

    if (Number(dcrFormData.collectionAmount) < 0) {
      errors.collectionAmount = "Collection amount cannot be negative";
    }

    for (let i = 0; i < dcrFormData.sampleItems.length; i++) {
      const item = dcrFormData.sampleItems[i];
      if (item.productName && Number(item.quantity) <= 0) {
        errors[`sample_${i}`] = "Sample quantity must be at least 1";
      }
    }

    setDcrErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle DCR Form Submit
  const handleDCRSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateDCRForm()) {
      showToast("Please fix the validation errors in the DCR form", "error");
      return;
    }

    try {
      const validSamples = dcrFormData.sampleItems
        .filter((s) => s.productName.trim() && Number(s.quantity) > 0)
        .map((s) => ({ productName: s.productName.trim(), quantity: Number(s.quantity) }));

      const payload = {
        ...dcrFormData,
        sampleItems: validSamples,
      };
      await axiosInstance.post(`${BACKEND_URL}/field-reps/dcr`, payload);
      showToast("Daily Call Report logged successfully!", "success");
      handleCloseDCRForm();
      fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to log DCR call", "error");
    }
  };

  const handleCloseDCRForm = () => {
    setShowDCRForm(false);
    setDcrErrors({});
    setDcrFormData({
      mrId: "",
      visitDate: new Date().toISOString().split("T")[0],
      targetType: "CHEMIST",
      doctorOrPartyName: "",
      purpose: "ORDER_BOOKING",
      orderBookedAmount: 0,
      collectionAmount: 0,
      location: "",
      notes: "",
      sampleItems: [],
    });
  };

  // Filtered Lists
  const filteredReps = reps.filter((r) => {
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !query ||
      r.name.toLowerCase().includes(query) ||
      r.empCode.toLowerCase().includes(query) ||
      r.headquarters.toLowerCase().includes(query) ||
      r.assignedTerritory.toLowerCase().includes(query) ||
      r.phone.includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && r.isActive !== false) ||
      (statusFilter === "inactive" && r.isActive === false);

    return matchesSearch && matchesStatus;
  });

  const filteredDcrLogs = dcrLogs.filter((l) => {
    const query = searchTerm.toLowerCase().trim();
    return (
      !query ||
      l.doctorOrPartyName?.toLowerCase().includes(query) ||
      l.mrId?.name?.toLowerCase().includes(query) ||
      l.mrId?.empCode?.toLowerCase().includes(query) ||
      l.location?.toLowerCase().includes(query) ||
      l.purpose?.toLowerCase().includes(query)
    );
  });

  // Table Columns for MR Leaderboard
  const mrColumns = [
    {
      key: "name",
      header: "Representative",
      className: "min-w-[180px]",
      render: (r: MedicalRep) => (
        <div>
          <span className="font-semibold text-slate-900 dark:text-white block">{r.name}</span>
          <span className="text-[11px] text-slate-400 font-mono">{r.empCode} • 📞 {r.phone}</span>
        </div>
      ),
    },
    {
      key: "assignedTerritory",
      header: "Assigned Territory",
      className: "min-w-[170px]",
      render: (r: MedicalRep) => (
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block">📍 {r.assignedTerritory}</span>
          <span className="text-[11px] text-slate-400 block truncate max-w-[180px]">{r.assignedWarehouse?.name || "Assigned Facility"}</span>
        </div>
      ),
    },
    {
      key: "monthlyTargetAmount",
      header: "Monthly Target",
      className: "min-w-[130px]",
      render: (r: MedicalRep) => (
        <span className="font-semibold text-slate-700 dark:text-slate-300">
          ₹{Number(r.monthlyTargetAmount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "achievedAmount",
      header: "Achieved Sales",
      className: "min-w-[130px]",
      render: (r: MedicalRep) => (
        <span className="font-bold text-emerald-600 dark:text-emerald-400">
          ₹{Number(r.stats?.achievedAmount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "achievementPercent",
      header: "Target Progress",
      className: "min-w-[170px]",
      render: (r: MedicalRep) => {
        const percent = r.stats?.achievementPercent || 0;
        const target = r.monthlyTargetAmount || 1;
        const achieved = r.stats?.achievedAmount || 0;
        return (
          <div className="w-36">
            <div className="flex items-center justify-between text-[11px] font-bold mb-1">
              <span className={percent >= 80 ? "text-emerald-600 dark:text-emerald-400" : percent >= 50 ? "text-blue-600 dark:text-blue-400" : "text-amber-600 dark:text-amber-400"}>
                {percent}%
              </span>
              <span className="text-slate-400 text-[10px]">₹{(target - achieved > 0 ? target - achieved : 0).toLocaleString("en-IN")} left</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-700 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  percent >= 80 ? "bg-emerald-500" : percent >= 50 ? "bg-blue-500" : "bg-amber-500"
                }`}
                style={{ width: `${Math.min(100, percent)}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: "visitsThisMonth",
      header: "DCR Calls",
      className: "min-w-[110px]",
      render: (r: MedicalRep) => (
        <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-300 font-bold text-[11px]">
          {r.stats?.visitsThisMonth || 0} Visits
        </span>
      ),
    },
    {
      key: "commissionEarned",
      header: "Commission",
      className: "min-w-[120px]",
      render: (r: MedicalRep) => (
        <div>
          <span className="font-bold text-blue-600 dark:text-cyan-400 block">
            ₹{Number(r.stats?.commissionEarned || 0).toLocaleString("en-IN")}
          </span>
          <span className="text-[10px] text-slate-400 font-normal">({r.commissionPercent}%)</span>
        </div>
      ),
    },
    {
      key: "isActive",
      header: "Status",
      className: "min-w-[100px]",
      render: (r: MedicalRep) => (
        <Badge variant={r.isActive !== false ? "green" : "red"} dot>
          {r.isActive !== false ? "Active" : "Inactive"}
        </Badge>
      ),
    },
  ];

  // Table Columns for DCR Logs
  const dcrColumns = [
    {
      key: "visitDate",
      header: "Date & Location",
      className: "min-w-[160px]",
      render: (l: DCRLog) => (
        <div>
          <span className="font-semibold text-slate-900 dark:text-slate-200 block">
            📅 {new Date(l.visitDate).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
          </span>
          <span className="text-[11px] text-slate-400 truncate max-w-[140px] block">📍 {l.location || "On-Field"}</span>
        </div>
      ),
    },
    {
      key: "mrId",
      header: "Representative",
      className: "min-w-[160px]",
      render: (l: DCRLog) => (
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block">{l.mrId?.name}</span>
          <span className="text-[11px] text-slate-400 font-mono">{l.mrId?.empCode} • {l.mrId?.headquarters}</span>
        </div>
      ),
    },
    {
      key: "doctorOrPartyName",
      header: "Doctor / Chemist Party",
      className: "min-w-[220px]",
      render: (l: DCRLog) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Badge variant={l.targetType === "DOCTOR" ? "purple" : "blue"}>
            {l.targetType}
          </Badge>
          <span className="font-semibold text-slate-900 dark:text-slate-100">{l.doctorOrPartyName}</span>
        </div>
      ),
    },
    {
      key: "purpose",
      header: "Call Purpose",
      className: "min-w-[140px]",
      render: (l: DCRLog) => (
        <Badge variant="gray">
          {l.purpose?.replace("_", " ")}
        </Badge>
      ),
    },
    {
      key: "orderBookedAmount",
      header: "Order Booked",
      className: "min-w-[120px]",
      render: (l: DCRLog) => (
        <span className="font-bold text-blue-600 dark:text-cyan-400">
          ₹{Number(l.orderBookedAmount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "collectionAmount",
      header: "Collection",
      className: "min-w-[120px]",
      render: (l: DCRLog) => (
        <span className="font-bold text-emerald-600 dark:text-emerald-400">
          ₹{Number(l.collectionAmount || 0).toLocaleString("en-IN")}
        </span>
      ),
    },
    {
      key: "notes",
      header: "Sampling & Notes",
      className: "min-w-[220px]",
      render: (l: DCRLog) => (
        <div className="max-w-xs">
          {l.sampleItems && l.sampleItems.length > 0 && (
            <span className="text-[11px] text-purple-600 dark:text-purple-300 font-medium block">
              🎁 Samples: {l.sampleItems.map((s) => `${s.productName} (${s.quantity})`).join(", ")}
            </span>
          )}
          <span className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">{l.notes || "—"}</span>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageMeta title="Field Force & MR Tracking | CBO - MANMED" description="Field Reps, DCR Calls and Targets" />

      <div className="w-full max-w-full min-w-0 overflow-x-hidden space-y-3.5">
        <PageBreadcrumb
          pageTitle="Field Force & MR Tracking"
          subTitle="Live Medical Representative Performance Scorecard, Leaderboard, and Daily Call Reports (DCR)"
          rightAction={
            <Button
              variant="primary"
              icon={<FaClipboardList />}
              onClick={() => {
                if (reps.length > 0) {
                  setDcrFormData((prev) => ({ ...prev, mrId: reps[0]._id }));
                }
                setShowDCRForm(true);
              }}
            >
              Log DCR Visit
            </Button>
          }
        />

        {/* Top Metric Cards (Fully Responsive Grid) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 w-full">
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-base font-bold shrink-0">
              <FaUsers />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block truncate">Active Field Force</span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{reps.length} Reps</h3>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-base font-bold shrink-0">
              <FaBullseye />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block truncate">Monthly Target</span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">₹{totalTarget.toLocaleString("en-IN")}</h3>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-base font-bold shrink-0">
              <FaTrophy />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block truncate">Revenue Achieved</span>
              <h3 className="text-base font-bold text-emerald-600 dark:text-emerald-400 truncate">
                ₹{totalAchieved.toLocaleString("en-IN")}{" "}
                <span className="text-xs font-normal text-slate-500 dark:text-slate-400">({overallPercent}%)</span>
              </h3>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center text-base font-bold shrink-0">
              <FaClipboardList />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium block truncate">DCR Calls Today</span>
              <h3 className="text-base font-bold text-slate-900 dark:text-white truncate">{totalVisitsToday} Visits</h3>
            </div>
          </div>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-700 pb-2 flex-wrap">
          <button
            type="button"
            onClick={() => setActiveTab("leaderboard")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "leaderboard"
                ? "bg-brand-500 text-white shadow-2xs"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            <FaTrophy className={activeTab === "leaderboard" ? "text-amber-300" : "text-amber-500"} /> MR Performance & Targets
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("dcr")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
              activeTab === "dcr"
                ? "bg-brand-500 text-white shadow-2xs"
                : "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700"
            }`}
          >
            <FaClipboardList /> Daily Call Reports (DCR Feed)
          </button>
        </div>

        {/* Table Filter Bar */}
        <TableFilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder={
            activeTab === "leaderboard"
              ? "Search representative name, emp code, HQ, territory, phone..."
              : "Search doctor or chemist party, MR name, location..."
          }
          filteredCount={activeTab === "leaderboard" ? filteredReps.length : filteredDcrLogs.length}
          totalCount={activeTab === "leaderboard" ? reps.length : dcrLogs.length}
          itemName={activeTab === "leaderboard" ? "Representatives" : "DCR Calls"}
          filters={
            activeTab === "leaderboard"
              ? [
                  {
                    id: "status",
                    value: statusFilter,
                    onChange: setStatusFilter,
                    options: [
                      { label: "All Status", value: "all" },
                      { label: "Active", value: "active" },
                      { label: "Inactive", value: "inactive" },
                    ],
                  },
                ]
              : []
          }
        />

        {/* Collapsible Form: Log Daily Call Report (DCR) */}
        <CollapsibleForm
          isOpen={showDCRForm}
          onClose={handleCloseDCRForm}
          title="Log Daily Call Report (DCR Visit)"
        >
          <form onSubmit={handleDCRSubmit} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Representative <span className="text-rose-500">*</span>
                </label>
                <select
                  required
                  value={dcrFormData.mrId}
                  onChange={(e) => {
                    setDcrFormData({ ...dcrFormData, mrId: e.target.value });
                    if (dcrErrors.mrId) setDcrErrors({ ...dcrErrors, mrId: "" });
                  }}
                  className={`w-full px-3 py-2 text-xs font-normal border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-all ${
                    dcrErrors.mrId
                      ? "border-rose-500 dark:border-rose-500 focus:border-rose-500 focus:ring-rose-500/20"
                      : "border-slate-300 dark:border-slate-700 focus:ring-brand-500/20"
                  }`}
                >
                  <option value="">Select Representative...</option>
                  {reps.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name} ({r.assignedTerritory})
                    </option>
                  ))}
                </select>
                {dcrErrors.mrId && <span className="text-[11px] text-rose-500 mt-1 block">{dcrErrors.mrId}</span>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Target Type <span className="text-rose-500">*</span>
                </label>
                <select
                  value={dcrFormData.targetType}
                  onChange={(e) => {
                    const nextType = e.target.value as "CHEMIST" | "DOCTOR";
                    setDcrFormData((prev) => ({
                      ...prev,
                      targetType: nextType,
                      doctorOrPartyName: "",
                      location: "",
                    }));
                    if (dcrErrors.doctorOrPartyName) setDcrErrors((prev) => ({ ...prev, doctorOrPartyName: "" }));
                  }}
                  className="w-full px-3 py-2 text-xs font-normal border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="CHEMIST">Chemist / Retail Pharmacy</option>
                  <option value="DOCTOR">Doctor / Specialist Clinic</option>
                </select>
              </div>

              <FormField
                label="Visit Date"
                name="visitDate"
                type="date"
                value={dcrFormData.visitDate}
                onChange={(e) => {
                  setDcrFormData({ ...dcrFormData, visitDate: e.target.value });
                  if (dcrErrors.visitDate) setDcrErrors({ ...dcrErrors, visitDate: "" });
                }}
                required
                error={dcrErrors.visitDate}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start">
              {dcrFormData.targetType === "CHEMIST" ? (
                <div>
                  <SearchableSelect
                    label="Chemist Store Name"
                    required
                    placeholder="Search & Select Chemist from Customer Master..."
                    searchPlaceholder="Search chemist store name or address..."
                    value={dcrFormData.doctorOrPartyName}
                    onChange={handleCustomerSelect}
                    options={customers.map((c) => ({
                      value: c.name,
                      label: `${c.name}${c.address ? " — " + c.address.slice(0, 35) : ""}`,
                    }))}
                  />
                  {dcrErrors.doctorOrPartyName && (
                    <span className="text-[11px] text-rose-500 mt-1 block">{dcrErrors.doctorOrPartyName}</span>
                  )}
                </div>
              ) : (
                <FormField
                  label="Doctor Name"
                  name="doctorOrPartyName"
                  value={dcrFormData.doctorOrPartyName}
                  onChange={(e) => {
                    setDcrFormData({ ...dcrFormData, doctorOrPartyName: e.target.value });
                    if (dcrErrors.doctorOrPartyName) setDcrErrors({ ...dcrErrors, doctorOrPartyName: "" });
                  }}
                  required
                  placeholder="e.g. Dr. A.K. Srivastava (MD)"
                  error={dcrErrors.doctorOrPartyName}
                />
              )}

              <FormField
                label={`Location / Area ${dcrFormData.targetType === "CHEMIST" ? "(Autofilled)" : "(Manual)"}`}
                name="location"
                value={dcrFormData.location}
                onChange={(e) => {
                  setDcrFormData({ ...dcrFormData, location: e.target.value });
                  if (dcrErrors.location) setDcrErrors({ ...dcrErrors, location: "" });
                }}
                required
                placeholder={
                  dcrFormData.targetType === "CHEMIST"
                    ? "Autofilled from Customer Master..."
                    : "e.g. Medical College Road, Clinic 4"
                }
                error={dcrErrors.location}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Visit Purpose
                </label>
                <select
                  value={dcrFormData.purpose}
                  onChange={(e) => setDcrFormData({ ...dcrFormData, purpose: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs font-normal border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                >
                  <option value="ORDER_BOOKING">Order Booking</option>
                  <option value="PAYMENT_COLLECTION">Payment Collection</option>
                  <option value="SAMPLING">Sampling / Detailing</option>
                  <option value="REGULAR_VISIT">Regular Visit</option>
                </select>
              </div>

              <FormField
                label="Order Booked (₹)"
                name="orderBookedAmount"
                type="number"
                value={dcrFormData.orderBookedAmount}
                onChange={(e) => {
                  setDcrFormData({ ...dcrFormData, orderBookedAmount: Number(e.target.value) });
                  if (dcrErrors.orderBookedAmount) setDcrErrors({ ...dcrErrors, orderBookedAmount: "" });
                }}
                placeholder="0"
                error={dcrErrors.orderBookedAmount}
              />
              <FormField
                label="Collection (₹)"
                name="collectionAmount"
                type="number"
                value={dcrFormData.collectionAmount}
                onChange={(e) => {
                  setDcrFormData({ ...dcrFormData, collectionAmount: Number(e.target.value) });
                  if (dcrErrors.collectionAmount) setDcrErrors({ ...dcrErrors, collectionAmount: "" });
                }}
                placeholder="0"
                error={dcrErrors.collectionAmount}
              />
            </div>

            {/* Multiple Sample Medicines Section */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/80 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 block">
                    🎁 Sample Medicines Given (Optional)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Add one or more sample products handed over during this visit
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddSampleItem}
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-brand-50 hover:bg-brand-100 dark:bg-brand-950/60 dark:hover:bg-brand-900 text-brand-700 dark:text-brand-300 rounded-lg border border-brand-200 dark:border-brand-800 transition cursor-pointer self-start sm:self-auto"
                >
                  <FaPlus size={10} /> Add Sample Medicine
                </button>
              </div>

              {dcrFormData.sampleItems.length === 0 ? (
                <div className="text-center py-3 border border-dashed border-slate-300 dark:border-slate-700 rounded-lg text-xs text-slate-400">
                  No sample medicines added. Click &ldquo;+ Add Sample Medicine&rdquo; if samples were provided.
                </div>
              ) : (
                <div className="space-y-2">
                  {dcrFormData.sampleItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white dark:bg-slate-800 p-2.5 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                      <div className="flex-1 min-w-0">
                        <SearchableSelect
                          placeholder="Select sample product from catalog..."
                          searchPlaceholder="Search product by brand name..."
                          value={item.productName}
                          onChange={(val) => handleUpdateSampleItem(idx, "productName", val)}
                          options={products.map((p) => ({
                            value: p.brandName,
                            label: `${p.brandName}${p.packSize ? " (" + p.packSize + ")" : ""}${p.category ? " - " + p.category : ""}`,
                          }))}
                        />
                      </div>
                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <div className="w-full sm:w-28 flex-1 sm:flex-none">
                          <input
                            type="number"
                            min={1}
                            value={item.quantity || ""}
                            onChange={(e) =>
                              handleUpdateSampleItem(idx, "quantity", Math.max(1, Number(e.target.value) || 1))
                            }
                            placeholder="Qty"
                            className="w-full px-3 py-1.5 text-xs font-normal border rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-1 focus:ring-brand-500"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveSampleItem(idx)}
                          className="p-2 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition cursor-pointer flex-shrink-0"
                          title="Remove sample"
                        >
                          <FaTrash size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <FormField
              label="Visit Notes / Feedback"
              name="notes"
              type="textarea"
              value={dcrFormData.notes}
              onChange={(e) => setDcrFormData({ ...dcrFormData, notes: e.target.value })}
              placeholder="Doctor reactions, discussion points, or chemist stock requirements..."
              rows={2}
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <Button type="button" variant="outline" onClick={handleCloseDCRForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Submit DCR Log
              </Button>
            </div>
          </form>
        </CollapsibleForm>

        {/* Shared DataTable */}
        {activeTab === "leaderboard" ? (
          <DataTable<MedicalRep>
            data={filteredReps}
            columns={mrColumns}
            loading={loading}
            actions={false}
            enableExport={true}
            exportFileName="MR_Leaderboard"
            minWidth="min-w-[1050px]"
          />
        ) : (
          <DataTable<DCRLog>
            data={filteredDcrLogs}
            columns={dcrColumns}
            loading={loading}
            actions={false}
            enableExport={true}
            exportFileName="DCR_Visit_Logs"
            minWidth="min-w-[1050px]"
          />
        )}
      </div>

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Shared Toast */}
      <Toast
        isOpen={toast.isOpen}
        message={toast.message}
        type={toast.type}
        onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
      />
    </>
  );
}
