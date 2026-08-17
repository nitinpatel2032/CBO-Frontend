import React, { useState, useEffect } from "react";
import { FaPlus, FaHistory, FaBullseye } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import PageBreadcrumb from "../../components/common/PageBreadCrumb";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import ConfirmModal from "../../components/common/ConfirmModal";
import Modal from "../../components/common/Modal";
import Toast from "../../components/common/Toast";
import Button from "../../components/common/Button";
import TableFilterBar from "../../components/common/TableFilterBar";
import axiosInstance from "../../helper/axiosInstance";
import { BACKEND_URL } from "../../helper/BaseUrl";

interface HistoryEntry {
  _id?: string;
  effectiveDate: string;
  assignedTerritory: string;
  monthlyTargetAmount: number;
  commissionPercent: number;
  reason?: string;
  createdAt: string;
}

interface MedicalRep {
  _id: string;
  name: string;
  empCode: string;
  phone: string;
  email?: string;
  headquarters?: string;
  assignedTerritory: string;
  monthlyTargetAmount: number;
  monthlyTargetUnits?: number;
  commissionPercent: number;
  assignedWarehouse?: { _id: string; name: string };
  isActive?: boolean;
  history?: HistoryEntry[];
}

export default function RepresentativeList() {
  const [reps, setReps] = useState<MedicalRep[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // 1. General Profile Form State & Errors
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    empCode: "",
    phone: "",
    email: "",
    assignedTerritory: "",
    monthlyTargetAmount: 300000,
    commissionPercent: 2.5,
    isActive: true,
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  // 2. Periodic Revision Modal State & Errors
  const [revisingRep, setRevisingRep] = useState<MedicalRep | null>(null);
  const [revisionData, setRevisionData] = useState({
    assignedTerritory: "",
    monthlyTargetAmount: 300000,
    commissionPercent: 2.5,
    effectiveDate: new Date().toISOString().split("T")[0],
    changeReason: "",
  });
  const [revisionErrors, setRevisionErrors] = useState<Record<string, string>>({});

  // 3. View Revision History Modal State
  const [selectedRepHistory, setSelectedRepHistory] = useState<MedicalRep | null>(null);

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
      const res = await axiosInstance.get(`${BACKEND_URL}/field-reps`);
      if (res.data?.data) {
        setReps(res.data.data);
      }
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to load representatives", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Validation for Profile Form
  const validateProfileForm = () => {
    const errors: Record<string, string> = {};

    // Name validation
    if (!formData.name.trim()) {
      errors.name = "Full name is required";
    } else if (formData.name.trim().length < 2) {
      errors.name = "Name must be at least 2 characters";
    } else if (!/^[a-zA-Z\s.]+$/.test(formData.name.trim())) {
      errors.name = "Name should contain only letters";
    }

    // Employee Code validation
    if (!formData.empCode.trim()) {
      errors.empCode = "Employee code is required";
    } else if (formData.empCode.trim().length < 2) {
      errors.empCode = "Employee code must be at least 2 characters";
    }

    // Phone validation (10-digit Indian Mobile)
    const cleanPhone = formData.phone.replace(/\D/g, "");
    if (!cleanPhone) {
      errors.phone = "Phone number is required";
    } else if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      errors.phone = "Enter a valid 10-digit mobile number starting with 6-9";
    }

    // Email validation (optional)
    if (formData.email.trim()) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        errors.email = "Enter a valid email address";
      }
    }

    // Territory validation
    if (!formData.assignedTerritory.trim()) {
      errors.assignedTerritory = "Assigned territory is required";
    } else if (formData.assignedTerritory.trim().length < 2) {
      errors.assignedTerritory = "Territory must be at least 2 characters";
    }

    // Monthly Target validation
    if (formData.monthlyTargetAmount === undefined || formData.monthlyTargetAmount === null || isNaN(formData.monthlyTargetAmount)) {
      errors.monthlyTargetAmount = "Monthly target amount is required";
    } else if (Number(formData.monthlyTargetAmount) <= 0) {
      errors.monthlyTargetAmount = "Monthly target must be greater than 0";
    }

    // Commission % validation
    if (formData.commissionPercent === undefined || formData.commissionPercent === null || isNaN(formData.commissionPercent)) {
      errors.commissionPercent = "Commission rate is required";
    } else if (Number(formData.commissionPercent) < 0 || Number(formData.commissionPercent) > 100) {
      errors.commissionPercent = "Commission must be between 0% and 100%";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Validation for Periodic Revision Modal
  const validateRevisionForm = () => {
    const errors: Record<string, string> = {};

    if (!revisionData.effectiveDate) {
      errors.effectiveDate = "Effective date is required";
    }

    if (!revisionData.changeReason.trim()) {
      errors.changeReason = "Revision reason is required (e.g. Q3 Target Revision)";
    } else if (revisionData.changeReason.trim().length < 3) {
      errors.changeReason = "Reason must be at least 3 characters";
    }

    if (!revisionData.assignedTerritory.trim()) {
      errors.assignedTerritory = "Assigned territory is required";
    } else if (revisionData.assignedTerritory.trim().length < 2) {
      errors.assignedTerritory = "Territory must be at least 2 characters";
    }

    if (revisionData.monthlyTargetAmount === undefined || revisionData.monthlyTargetAmount === null || isNaN(revisionData.monthlyTargetAmount)) {
      errors.monthlyTargetAmount = "Monthly target amount is required";
    } else if (Number(revisionData.monthlyTargetAmount) <= 0) {
      errors.monthlyTargetAmount = "Target amount must be greater than 0";
    }

    if (revisionData.commissionPercent === undefined || revisionData.commissionPercent === null || isNaN(revisionData.commissionPercent)) {
      errors.commissionPercent = "Commission rate is required";
    } else if (Number(revisionData.commissionPercent) < 0 || Number(revisionData.commissionPercent) > 100) {
      errors.commissionPercent = "Commission must be between 0% and 100%";
    }

    setRevisionErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCloseForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormErrors({});
    setFormData({
      name: "",
      empCode: "",
      phone: "",
      email: "",
      assignedTerritory: "",
      monthlyTargetAmount: 300000,
      commissionPercent: 2.5,
      isActive: true,
    });
  };

  const handleEditProfile = (rep: MedicalRep) => {
    setEditingId(rep._id);
    setFormErrors({});
    setFormData({
      name: rep.name,
      empCode: rep.empCode,
      phone: rep.phone,
      email: rep.email || "",
      assignedTerritory: rep.assignedTerritory,
      monthlyTargetAmount: rep.monthlyTargetAmount,
      commissionPercent: rep.commissionPercent,
      isActive: rep.isActive !== false,
    });
    setShowForm(true);
  };

  // Open focused Periodic Revision Modal for a Representative
  const handleOpenRevision = (rep: MedicalRep) => {
    setRevisingRep(rep);
    setRevisionErrors({});
    setRevisionData({
      assignedTerritory: rep.assignedTerritory,
      monthlyTargetAmount: rep.monthlyTargetAmount,
      commissionPercent: rep.commissionPercent,
      effectiveDate: new Date().toISOString().split("T")[0],
      changeReason: "",
    });
  };

  // Submit General Form (Add or Edit Profile)
  const handleSubmitProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateProfileForm()) {
      showToast("Please fix the errors in the form", "error");
      return;
    }

    try {
      if (editingId) {
        await axiosInstance.put(`${BACKEND_URL}/field-reps/${editingId}`, formData);
        showToast("Representative profile updated successfully!", "success");
      } else {
        await axiosInstance.post(`${BACKEND_URL}/field-reps`, formData);
        showToast("Representative registered successfully!", "success");
      }
      handleCloseForm();
      fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to save representative", "error");
    }
  };

  // Submit Periodic Revision specifically (Targets, Territory, Commission)
  const handleSubmitRevision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!revisingRep) return;

    if (!validateRevisionForm()) {
      showToast("Please fix the errors in the revision form", "error");
      return;
    }

    try {
      await axiosInstance.put(`${BACKEND_URL}/field-reps/${revisingRep._id}`, revisionData);
      showToast("Targets & Territory revised and logged into history successfully!", "success");
      setRevisingRep(null);
      fetchData();
    } catch (err: any) {
      showToast(err?.response?.data?.message || "Failed to submit revision", "error");
    }
  };

  const handleDelete = (rep: MedicalRep) => {
    setConfirmModal({
      isOpen: true,
      title: "Delete Representative",
      message: `Are you sure you want to remove representative "${rep.name}" (${rep.empCode})?`,
      type: "danger",
      onConfirm: async () => {
        try {
          await axiosInstance.delete(`${BACKEND_URL}/field-reps/${rep._id}`);
          showToast("Representative deleted successfully", "success");
          fetchData();
        } catch (err: any) {
          showToast(err?.response?.data?.message || "Failed to delete representative", "error");
        }
      },
    });
  };

  const handleToggleStatus = (rep: MedicalRep) => {
    const nextStatus = rep.isActive === false;
    setConfirmModal({
      isOpen: true,
      title: `${nextStatus ? "Activate" : "Deactivate"} Representative`,
      message: `Are you sure you want to ${nextStatus ? "activate" : "deactivate"} "${rep.name}"?`,
      type: "warning",
      onConfirm: async () => {
        try {
          await axiosInstance.put(`${BACKEND_URL}/field-reps/${rep._id}`, {
            isActive: nextStatus,
          });
          showToast(`Representative ${nextStatus ? "activated" : "deactivated"} successfully`, "success");
          fetchData();
        } catch (err: any) {
          showToast(err?.response?.data?.message || "Failed to update status", "error");
        }
      },
    });
  };

  // Filtered Reps
  const filteredReps = reps.filter((r) => {
    const query = searchTerm.toLowerCase().trim();
    const matchesSearch =
      !query ||
      r.name.toLowerCase().includes(query) ||
      r.empCode.toLowerCase().includes(query) ||
      r.assignedTerritory.toLowerCase().includes(query) ||
      (r.headquarters && r.headquarters.toLowerCase().includes(query)) ||
      r.phone.includes(query);

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && r.isActive !== false) ||
      (statusFilter === "inactive" && r.isActive === false);

    return matchesSearch && matchesStatus;
  });

  const columns = [
    {
      key: "name",
      header: "Representative",
      className: "min-w-[180px]",
      render: (r: MedicalRep) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{r.name}</span>
          <span className="text-[11px] text-slate-400 font-mono">{r.empCode} • 📞 {r.phone}</span>
        </div>
      ),
    },
    {
      key: "assignedTerritory",
      header: "Assigned Territory",
      className: "min-w-[180px]",
      render: (r: MedicalRep) => (
        <div>
          <span className="font-semibold text-slate-800 dark:text-slate-200 block">📍 {r.assignedTerritory}</span>
          <span className="text-[11px] text-slate-400">{r.assignedWarehouse?.name || "Assigned Facility"}</span>
        </div>
      ),
    },
    {
      key: "monthlyTargetAmount",
      header: "Monthly Target",
      className: "min-w-[140px]",
      render: (r: MedicalRep) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-slate-100 block">
            ₹{Number(r.monthlyTargetAmount || 0).toLocaleString("en-IN")}
          </span>
        </div>
      ),
    },
    {
      key: "commissionPercent",
      header: "Commission",
      className: "min-w-[100px]",
      render: (r: MedicalRep) => (
        <span className="font-bold text-blue-600 dark:text-cyan-400">
          {r.commissionPercent || 0}%
        </span>
      ),
    },
    {
      key: "revisionAction",
      header: "Periodic Revisions",
      className: "min-w-[180px]",
      render: (r: MedicalRep) => {
        const count = (r.history && r.history.length) || 1;
        return (
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleOpenRevision(r)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900 transition cursor-pointer"
              title="Revise Territory, Target, or Commission"
            >
              <FaBullseye /> Revise
            </button>
            <button
              type="button"
              onClick={() => setSelectedRepHistory(r)}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-600 dark:text-slate-300 transition cursor-pointer"
              title="View History Timeline"
            >
              <FaHistory /> {count} Log{count > 1 ? "s" : ""}
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <>
      <PageMeta title="Representative Master | CBO - MANMED" description="Manage Medical Representatives" />

      <div className="w-full max-w-full min-w-0 overflow-x-hidden space-y-3.5">
        <PageBreadcrumb
          pageTitle="Representatives Management"
          subTitle="Manage Medical Representatives (MR) profiles, territories, periodic targets, and commission revisions"
          rightAction={
            <Button
              variant="primary"
              icon={<FaPlus />}
              onClick={() => {
                setEditingId(null);
                setFormErrors({});
                setFormData({
                  name: "",
                  empCode: `MR-${String(reps.length + 101).padStart(4, "0")}`,
                  phone: "",
                  email: "",
                  assignedTerritory: "",
                  monthlyTargetAmount: 300000,
                  commissionPercent: 2.5,
                  isActive: true,
                });
                setShowForm(true);
              }}
            >
              Add Representative
            </Button>
          }
        />

        {/* Table Filter Bar */}
        <TableFilterBar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search representative name, emp code, territory, phone..."
          filteredCount={filteredReps.length}
          totalCount={reps.length}
          itemName="Representatives"
          filters={[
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
          ]}
        />

        {/* Collapsible Form: Add / Edit Representative Profile */}
        <CollapsibleForm
          isOpen={showForm}
          onClose={handleCloseForm}
          title={editingId ? "Edit Representative Profile" : "Register Medical Representative"}
        >
          <form onSubmit={handleSubmitProfile} className="space-y-3" noValidate>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField
                label="Full Name"
                name="name"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                  if (formErrors.name) setFormErrors({ ...formErrors, name: "" });
                }}
                required
                placeholder="e.g. Rahul Sharma"
                error={formErrors.name}
              />
              <FormField
                label="Employee Code"
                name="empCode"
                value={formData.empCode}
                onChange={(e) => {
                  setFormData({ ...formData, empCode: e.target.value });
                  if (formErrors.empCode) setFormErrors({ ...formErrors, empCode: "" });
                }}
                required
                placeholder="e.g. MR-0101"
                error={formErrors.empCode}
              />
              <FormField
                label="Phone Number"
                name="phone"
                type="text"
                value={formData.phone}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "");
                  setFormData({ ...formData, phone: val });
                  if (formErrors.phone) setFormErrors({ ...formErrors, phone: "" });
                }}
                required
                placeholder="10-digit mobile"
                maxLength={10}
                error={formErrors.phone}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField
                label="Email Address"
                name="email"
                type="email"
                value={formData.email}
                onChange={(e) => {
                  setFormData({ ...formData, email: e.target.value });
                  if (formErrors.email) setFormErrors({ ...formErrors, email: "" });
                }}
                placeholder="rep@cbo.com"
                error={formErrors.email}
              />
              <FormField
                label="Assigned Territory"
                name="assignedTerritory"
                value={formData.assignedTerritory}
                onChange={(e) => {
                  setFormData({ ...formData, assignedTerritory: e.target.value });
                  if (formErrors.assignedTerritory) setFormErrors({ ...formErrors, assignedTerritory: "" });
                }}
                required
                placeholder="e.g. East Zone & Medical Road"
                error={formErrors.assignedTerritory}
              />
              <FormField
                label="Monthly Sales Target (₹)"
                name="monthlyTargetAmount"
                type="number"
                value={formData.monthlyTargetAmount}
                onChange={(e) => {
                  setFormData({ ...formData, monthlyTargetAmount: Number(e.target.value) });
                  if (formErrors.monthlyTargetAmount) setFormErrors({ ...formErrors, monthlyTargetAmount: "" });
                }}
                required
                placeholder="300000"
                error={formErrors.monthlyTargetAmount}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField
                label="Commission Rate (%)"
                name="commissionPercent"
                type="number"
                value={formData.commissionPercent}
                onChange={(e) => {
                  setFormData({ ...formData, commissionPercent: Number(e.target.value) });
                  if (formErrors.commissionPercent) setFormErrors({ ...formErrors, commissionPercent: "" });
                }}
                placeholder="2.5"
                error={formErrors.commissionPercent}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-700">
              <Button type="button" variant="outline" onClick={handleCloseForm}>
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                {editingId ? "Update Profile" : "Save Representative"}
              </Button>
            </div>
          </form>
        </CollapsibleForm>

        {/* Shared DataTable */}
        <DataTable<MedicalRep>
          data={filteredReps}
          columns={columns}
          loading={loading}
          onEdit={handleEditProfile}
          onDelete={handleDelete}
          onToggleStatus={handleToggleStatus}
          actions={true}
          enableExport={true}
          exportFileName="Representatives_Master"
          minWidth="min-w-[950px]"
        />
      </div>

      {/* 2. DEDICATED PERIODIC REVISION MODAL */}
      {revisingRep && (
        <Modal
          isOpen={!!revisingRep}
          onClose={() => {
            setRevisingRep(null);
            setRevisionErrors({});
          }}
          title={`Revise Periodic Targets & Territory — ${revisingRep.name} (${revisingRep.empCode})`}
          size="2xl"
        >
          <form onSubmit={handleSubmitRevision} className="space-y-4" noValidate>
            {/* Representative Summary Card */}
            <div className="p-3 bg-blue-50 dark:bg-blue-950/40 rounded-xl border border-blue-200 dark:border-blue-800 text-xs flex justify-between items-center">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">{revisingRep.name} ({revisingRep.empCode})</span>
                <span className="text-slate-500 dark:text-slate-400">📍 Territory: {revisingRep.assignedTerritory} • Facility: {revisingRep.assignedWarehouse?.name || "Assigned Facility"}</span>
              </div>
              <div className="text-right">
                <span className="font-bold text-blue-700 dark:text-cyan-300 block">Current Target: ₹{Number(revisingRep.monthlyTargetAmount || 0).toLocaleString("en-IN")}</span>
                <span className="text-slate-500 dark:text-slate-400">Commission: {revisingRep.commissionPercent}%</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <FormField
                label="Effective Date"
                name="effectiveDate"
                type="date"
                value={revisionData.effectiveDate}
                onChange={(e) => {
                  setRevisionData({ ...revisionData, effectiveDate: e.target.value });
                  if (revisionErrors.effectiveDate) setRevisionErrors({ ...revisionErrors, effectiveDate: "" });
                }}
                required
                error={revisionErrors.effectiveDate}
              />
              <FormField
                label="Reason / Revision Note"
                name="changeReason"
                value={revisionData.changeReason}
                onChange={(e) => {
                  setRevisionData({ ...revisionData, changeReason: e.target.value });
                  if (revisionErrors.changeReason) setRevisionErrors({ ...revisionErrors, changeReason: "" });
                }}
                required
                placeholder="e.g. Q3 Target Increment, Territory Reassignment"
                error={revisionErrors.changeReason}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <FormField
                label="Assigned Territory"
                name="assignedTerritory"
                value={revisionData.assignedTerritory}
                onChange={(e) => {
                  setRevisionData({ ...revisionData, assignedTerritory: e.target.value });
                  if (revisionErrors.assignedTerritory) setRevisionErrors({ ...revisionErrors, assignedTerritory: "" });
                }}
                required
                placeholder="e.g. Medical College & East Zone"
                error={revisionErrors.assignedTerritory}
              />
              <FormField
                label="Monthly Sales Target (₹)"
                name="monthlyTargetAmount"
                type="number"
                value={revisionData.monthlyTargetAmount}
                onChange={(e) => {
                  setRevisionData({ ...revisionData, monthlyTargetAmount: Number(e.target.value) });
                  if (revisionErrors.monthlyTargetAmount) setRevisionErrors({ ...revisionErrors, monthlyTargetAmount: "" });
                }}
                required
                placeholder="350000"
                error={revisionErrors.monthlyTargetAmount}
              />
              <FormField
                label="Commission Rate (%)"
                name="commissionPercent"
                type="number"
                value={revisionData.commissionPercent}
                onChange={(e) => {
                  setRevisionData({ ...revisionData, commissionPercent: Number(e.target.value) });
                  if (revisionErrors.commissionPercent) setRevisionErrors({ ...revisionErrors, commissionPercent: "" });
                }}
                placeholder="3.0"
                error={revisionErrors.commissionPercent}
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setRevisingRep(null);
                  setRevisionErrors({});
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary">
                Save & Log Revision
              </Button>
            </div>
          </form>
        </Modal>
      )}

      {/* 3. REVISION HISTORY AUDIT TIMELINE MODAL */}
      {selectedRepHistory && (
        <Modal
          isOpen={!!selectedRepHistory}
          onClose={() => setSelectedRepHistory(null)}
          title={`Target & Territory Revision History — ${selectedRepHistory.name} (${selectedRepHistory.empCode})`}
          size="3xl"
        >
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700 text-xs">
              <div className="font-bold text-slate-900 dark:text-white">
                Representative: {selectedRepHistory.name} ({selectedRepHistory.empCode})
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                Current Territory: {selectedRepHistory.assignedTerritory} • Facility: {selectedRepHistory.assignedWarehouse?.name || "Assigned Facility"}
              </div>
            </div>

            <div className="overflow-x-auto custom-scrollbar border border-slate-200 dark:border-slate-700 rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 dark:bg-slate-800 text-[11px] font-bold uppercase text-slate-600 dark:text-slate-400">
                  <tr>
                    <th className="px-3.5 py-2.5">Effective Date</th>
                    <th className="px-3.5 py-2.5">Assigned Territory</th>
                    <th className="px-3.5 py-2.5">Monthly Target (₹)</th>
                    <th className="px-3.5 py-2.5">Commission</th>
                    <th className="px-3.5 py-2.5">Revision Reason</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                  {selectedRepHistory.history && selectedRepHistory.history.length > 0 ? (
                    selectedRepHistory.history
                      .slice()
                      .reverse()
                      .map((h, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                          <td className="px-3.5 py-2.5 font-semibold text-slate-800 dark:text-slate-200 whitespace-nowrap">
                            📅 {new Date(h.effectiveDate || h.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}
                          </td>
                          <td className="px-3.5 py-2.5 font-medium text-slate-900 dark:text-white">
                            📍 {h.assignedTerritory}
                          </td>
                          <td className="px-3.5 py-2.5 font-bold text-slate-900 dark:text-slate-100">
                            ₹{Number(h.monthlyTargetAmount || 0).toLocaleString("en-IN")}
                          </td>
                          <td className="px-3.5 py-2.5 font-semibold text-blue-600 dark:text-cyan-400">
                            {h.commissionPercent || 0}%
                          </td>
                          <td className="px-3.5 py-2.5 text-slate-600 dark:text-slate-300">
                            <span className="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-700 text-[11px]">
                              {h.reason || "Periodic Revision"}
                            </span>
                          </td>
                        </tr>
                      ))
                  ) : (
                    <tr>
                      <td colSpan={5} className="text-center py-4 text-slate-400">
                        No previous revisions recorded.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex justify-end pt-2">
              <Button variant="outline" onClick={() => setSelectedRepHistory(null)}>
                Close
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmModal.isOpen}
        title={confirmModal.title}
        message={confirmModal.message}
        type={confirmModal.type}
        onConfirm={confirmModal.onConfirm}
        onClose={() => setConfirmModal((prev) => ({ ...prev, isOpen: false }))}
      />

      {/* Toast Notification */}
      {toast.isOpen && (
        <Toast
          isOpen={toast.isOpen}
          message={toast.message}
          type={toast.type}
          onClose={() => setToast((prev) => ({ ...prev, isOpen: false }))}
        />
      )}
    </>
  );
}
