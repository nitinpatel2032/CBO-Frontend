import { STORAGE_KEYS } from "@/constants";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaPlus, FaFileInvoice, FaMoneyBillWave } from "react-icons/fa";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import CollapsibleForm from "../../components/common/CollapsibleForm";
import FormField from "../../components/common/FormField";
import Toast from "../../components/common/Toast";
import Button from "../../components/common/Button";
import { BACKEND_URL } from "@/utils/baseUrl";
import axiosInstance from "@/utils/axiosInstance";
import Cookies from "js-cookie";
import moment from "moment";
import SearchableSelect, { SearchableSelectOption } from "../../components/common/SearchableSelect";
import TableFilterBar from "../../components/common/TableFilterBar";

interface LedgerEntry {
    _id: string;
    date: string;
    transactionType: string;
    referenceNo: string;
    debit: number;
    credit: number;
    balance: number;
    note: string;
}

interface PartyInfo {
    _id: string;
    name: string;
    partyType: "Customer" | "Supplier";
    gstin?: string;
    phone?: string;
    address?: string;
}

export default function LedgerDetail() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [entries, setEntries] = useState<LedgerEntry[]>([]);
    const [party, setParty] = useState<PartyInfo | null>(null);
    const [loading, setLoading] = useState(false);
    const [showForm, setShowForm] = useState(false);

    // Search & Filter States
    const [searchTerm, setSearchTerm] = useState("");
    const [typeFilter, setTypeFilter] = useState("all");

    const [formData, setFormData] = useState({
        date: moment().format("YYYY-MM-DD"),
        transactionType: "RECEIPT",
        referenceNo: "",
        amount: "",
        note: ""
    });
    const [isEditMode, setIsEditMode] = useState(false);
    const [editId, setEditId] = useState<string | null>(null);
    const [isManual, setIsManual] = useState(false);

    const [partyInvoices, setPartyInvoices] = useState<string[]>([]);
    const [fetchingInvoices, setFetchingInvoices] = useState(false);

    const [toast, setToast] = useState<{
        isOpen: boolean;
        message: string;
        type: "success" | "error";
    }>({
        isOpen: false,
        message: "",
        type: "success"
    });

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setToast({ isOpen: true, message, type });
    };

    const fetchLedger = async () => {
        setLoading(true);
        try {
            const res = await axiosInstance.get(`${BACKEND_URL}/ledger/${id}`);
            if (res.data.success && res.data.data) {
                const responseData = res.data.data;
                const entryList = Array.isArray(responseData.entries)
                    ? responseData.entries
                    : Array.isArray(responseData)
                    ? responseData
                    : [];
                
                setEntries(entryList);
                if (responseData.party) {
                    setParty(responseData.party);
                }
            }
        } catch (error: any) {
            showToast(error.response?.data?.message || "Failed to fetch ledger details", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLedger();
    }, [id]);

    const fetchPartyInvoices = async () => {
        if (!party) return;
        setFetchingInvoices(true);
        try {
            const endpoint = party.partyType === "Customer" ? "sells" : "purchases";
            const idParam = party.partyType === "Customer" ? "customerId" : "supplierId";
            
            const res = await axiosInstance.get(`${BACKEND_URL}/${endpoint}?${idParam}=${id}&limit=50`, );

            if (res.data.success) {
                const invoices = res.data.data.map((inv: any) => inv.invoiceNo).filter(Boolean);
                setPartyInvoices(invoices);
            }
        } catch (error) {
            console.error("Failed to fetch party invoices", error);
        } finally {
            setFetchingInvoices(false);
        }
    };

    const invoiceOptions: SearchableSelectOption[] = [
        ...partyInvoices.map(inv => ({ label: inv, value: inv })),
        { label: "-- Manual Entry --", value: "MANUAL" }
    ];

    useEffect(() => {
        if (party) {
            fetchPartyInvoices();
        }
    }, [party]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const warehouseId = Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE) 
                ? JSON.parse(Cookies.get(STORAGE_KEYS.ASSIGNED_WAREHOUSE)!)._id 
                : null;

            if (!warehouseId) {
                showToast("Warehouse not assigned", "error");
                return;
            }

            const payload = {
                partyId: id,
                partyType: party?.partyType,
                warehouseId,
                date: formData.date,
                transactionType: formData.transactionType,
                referenceNo: formData.referenceNo,
                debit: formData.transactionType === "PAYMENT" ? formData.amount : 0,
                credit: formData.transactionType === "RECEIPT" ? formData.amount : 0,
                note: formData.note
            };

            const url = isEditMode 
                ? `${BACKEND_URL}/ledger/${editId}` 
                : `${BACKEND_URL}/ledger/entry`;
            
            const response = isEditMode
                ? await axiosInstance.put(url, payload)
                : await axiosInstance.post(url, payload);

            if (response.data.success) {
                showToast(isEditMode ? "Entry updated successfully" : "Entry added successfully");
                handleCloseForm();
                fetchLedger();
            }
        } catch (error: any) {
            showToast(error.response?.data?.message || `Failed to ${isEditMode ? "update" : "add"} entry`, "error");
        }
    };

    const handleEdit = (entry: LedgerEntry) => {
        setIsEditMode(true);
        setEditId(entry._id);
        const amount = entry.debit > 0 ? entry.debit : entry.credit;
        
        // Determine if it was a manual entry or from dropdown
        const isEntryManual = !!(entry.referenceNo && !partyInvoices.includes(entry.referenceNo));
        setIsManual(isEntryManual);

        setFormData({
            date: moment(entry.date).format("YYYY-MM-DD"),
            transactionType: entry.transactionType,
            referenceNo: entry.referenceNo,
            amount: amount.toString(),
            note: entry.note || ""
        });
        setShowForm(true);
    };

    const handleDelete = async (entry: LedgerEntry) => {
        if (!window.confirm("Are you sure you want to delete this ledger entry? This will recalculate the running balance.")) return;
        
        try {
            const response = await axiosInstance.delete(`${BACKEND_URL}/ledger/${entry._id}`, );

            if (response.data.success) {
                showToast("Entry deleted successfully");
                fetchLedger();
            }
        } catch (error: any) {
            showToast(error.response?.data?.message || "Failed to delete entry", "error");
        }
    };

    const handleCloseForm = () => {
        setShowForm(false);
        setIsEditMode(false);
        setEditId(null);
        setIsManual(false);
        setFormData({
            date: moment().format("YYYY-MM-DD"),
            transactionType: "RECEIPT",
            referenceNo: "",
            amount: "",
            note: ""
        });
    };

    const columns = [
        { 
            key: "date", 
            header: "Date",
            render: (e: LedgerEntry) => moment(e.date).format("DD-MM-YYYY")
        },
        { key: "transactionType", header: "Type" },
        { key: "referenceNo", header: "Ref No." },
        { 
            key: "debit", 
            header: "Debit (Dr)", 
            className: "text-right",
            render: (e: LedgerEntry) => e.debit > 0 ? e.debit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : "-"
        },
        { 
            key: "credit", 
            header: "Credit (Cr)", 
            className: "text-right",
            render: (e: LedgerEntry) => e.credit > 0 ? e.credit.toLocaleString('en-IN', { minimumFractionDigits: 2 }) : "-"
        },
        { 
            key: "balance", 
            header: "Balance", 
            className: "text-right font-semibold",
            render: (e: LedgerEntry) => {
                let colorClass = "text-green-600";
                if (e.balance > 0) {
                    colorClass = party?.partyType === "Customer" ? "text-red-600" : "text-yellow-600";
                } else if (e.balance < 0) {
                    colorClass = party?.partyType === "Supplier" ? "text-red-600" : "text-yellow-600";
                }

                return (
                    <span className={colorClass}>
                        {Math.abs(e.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        <span className="ml-1 text-[10px]">{e.balance >= 0 ? "Dr" : "Cr"}</span>
                    </span>
                );
            }
        }
    ];

    const safeEntries = Array.isArray(entries) ? entries : [];
    const latestEntry = safeEntries.length > 0 ? safeEntries[safeEntries.length - 1] : null;
    const currentBalance = latestEntry ? latestEntry.balance : 0;
    const totalDebit = safeEntries.reduce((sum, e) => sum + (e.debit || 0), 0);
    const totalCredit = safeEntries.reduce((sum, e) => sum + (e.credit || 0), 0);

    // Search and Filter Logic
    const filteredEntries = safeEntries.filter((entry) => {
        const query = searchTerm.toLowerCase().trim();
        const matchesSearch =
            !query ||
            entry.referenceNo?.toLowerCase().includes(query) ||
            entry.transactionType?.toLowerCase().includes(query) ||
            entry.note?.toLowerCase().includes(query) ||
            entry.date?.includes(query);

        const matchesType =
            typeFilter === "all" || entry.transactionType.toUpperCase() === typeFilter.toUpperCase();

        return matchesSearch && matchesType;
    });

    const isAmountValid = formData?.amount !== "" && !isNaN(Number(formData?.amount)) && Number(formData?.amount) > 0;
    const isFormInvalid = !formData?.date || !formData?.transactionType || !formData?.referenceNo?.trim() || !isAmountValid;

    return (
        <>
            <PageMeta title="Ledger Details | CBO - MANMED" description="View Party Ledger History" />

            <div className="space-y-3">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs">
                    <div className="flex items-center gap-2.5">
                        <button 
                            onClick={() => navigate("/ledger")}
                            className="p-1.5 bg-slate-100 dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600 transition-all cursor-pointer"
                            title="Back to Ledgers"
                        >
                            <FaArrowLeft size={13} />
                        </button>
                        <div>
                            <h1 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                {party?.name || "Loading..."}
                                <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-cyan-300 border border-blue-200/70 dark:border-blue-800/40">
                                    {party?.partyType}
                                </span>
                            </h1>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                GSTIN: {party?.gstin || "No GSTIN"}
                            </p>
                        </div>
                    </div>
                    <Button
                        variant="primary"
                        icon={<FaPlus />}
                        onClick={() => setShowForm(true)}
                    >
                        Add Entry
                    </Button>
                </div>

                {/* Compact Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Current Balance</p>
                            <h3 className={`text-lg font-bold mt-0.5 ${
                                currentBalance === 0 
                                ? "text-emerald-600 dark:text-emerald-400" 
                                : currentBalance > 0 
                                    ? (party?.partyType === "Customer" ? "text-rose-600 dark:text-rose-400" : "text-amber-600 dark:text-amber-400")
                                    : (party?.partyType === "Supplier" ? "text-rose-600 dark:text-rose-400" : "text-amber-600 dark:text-amber-400")
                            }`}>
                                ₹{Math.abs(currentBalance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                                <span className="text-xs ml-1 font-semibold">{currentBalance >= 0 ? "Dr" : "Cr"}</span>
                            </h3>
                        </div>
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-cyan-400 rounded-lg">
                            <FaMoneyBillWave size={16} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Debits</p>
                            <h3 className="text-lg font-bold mt-0.5 text-slate-800 dark:text-slate-100">
                                ₹{totalDebit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </h3>
                        </div>
                        <div className="p-2 bg-emerald-50 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-lg">
                            <FaFileInvoice size={16} />
                        </div>
                    </div>

                    <div className="bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 shadow-2xs flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Credits</p>
                            <h3 className="text-lg font-bold mt-0.5 text-slate-800 dark:text-slate-100">
                                ₹{totalCredit.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                            </h3>
                        </div>
                        <div className="p-2 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-lg">
                            <FaMoneyBillWave size={16} />
                        </div>
                    </div>
                </div>

                {/* Search & Filter Bar */}
                <TableFilterBar
                    searchValue={searchTerm}
                    onSearchChange={setSearchTerm}
                    searchPlaceholder="Search reference number, note, date..."
                    filteredCount={filteredEntries.length}
                    totalCount={safeEntries.length}
                    itemName="Entries"
                    filters={[
                        {
                            id: "transactionType",
                            value: typeFilter,
                            onChange: setTypeFilter,
                            options: [
                                { label: "All Types", value: "all" },
                                { label: "Sale", value: "SALE" },
                                { label: "Purchase", value: "PURCHASE" },
                                { label: "Payment", value: "PAYMENT" },
                                { label: "Receipt", value: "RECEIPT" },
                                { label: "Opening", value: "OPENING" },
                                { label: "Journal", value: "JOURNAL" }
                            ]
                        }
                    ]}
                />

                {/* Table */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xs border border-slate-200/80 dark:border-slate-700/80 overflow-hidden">
                    <DataTable
                        data={filteredEntries}
                        columns={columns}
                        loading={loading}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        actions={true}
                    />
                </div>

                {/* Collapsible Form */}
                <CollapsibleForm
                    isOpen={showForm}
                    onClose={handleCloseForm}
                    title={isEditMode ? "Edit Ledger Entry" : "Add Ledger Entry"}
                >
                    <form onSubmit={handleSubmit} className="space-y-3">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <FormField
                                label="Date"
                                name="date"
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                required
                            />
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                    Transaction Type <span className="text-rose-500">*</span>
                                </label>
                                <select
                                    value={formData.transactionType}
                                    onChange={(e) => setFormData(prev => ({ ...prev, transactionType: e.target.value }))}
                                    className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700/80 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    required
                                >
                                    <option value="RECEIPT">Receipt (Money Received)</option>
                                    <option value="PAYMENT">Payment (Money Paid)</option>
                                    <option value="ADJUSTMENT">Adjustment</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                                    Reference No. <span className="text-rose-500">*</span>
                                </label>
                                <SearchableSelect
                                    placeholder={fetchingInvoices ? "Fetching..." : "Select Invoice"}
                                    value={isManual ? "MANUAL" : formData.referenceNo}
                                    onChange={(val) => {
                                        if (val === "MANUAL") {
                                            setIsManual(true);
                                            setFormData(prev => ({ ...prev, referenceNo: "" }));
                                        } else {
                                            setIsManual(false);
                                            setFormData(prev => ({ ...prev, referenceNo: val }));
                                        }
                                    }}
                                    options={invoiceOptions}
                                    isLoading={fetchingInvoices}
                                    className="w-full"
                                />
                                {isManual && (
                                    <input
                                        type="text"
                                        className="mt-2 w-full px-3 py-1.5 text-xs border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Enter Manual Reference No."
                                        value={formData.referenceNo}
                                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData(prev => ({ ...prev, referenceNo: e.target.value }))}
                                        required
                                    />
                                )}
                            </div>
                            <FormField
                                label="Amount (₹)"
                                name="amount"
                                type="number"
                                value={formData.amount}
                                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                                placeholder="Enter amount"
                                required
                                error={formData.amount !== "" && !isAmountValid ? "Amount must be greater than 0" : undefined}
                            />
                        </div>
                        <FormField
                            label="Note"
                            name="note"
                            type="textarea"
                            value={formData.note}
                            onChange={(e) => setFormData(prev => ({ ...prev, note: e.target.value }))}
                            placeholder="Add internal remarks"
                            rows={2}
                        />

                        <div className="flex justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-700 mt-3">
                            <button
                                type="button"
                                onClick={handleCloseForm}
                                className="px-4 py-1.5 text-xs font-medium bg-white dark:bg-slate-700 text-slate-700 dark:text-slate-300 border border-slate-300 dark:border-slate-600 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={isFormInvalid}
                                className={`px-4 py-1.5 text-xs font-semibold rounded-lg shadow-2xs transition-all ${
                                    isFormInvalid
                                        ? "bg-slate-300 dark:bg-slate-700 text-slate-500 dark:text-slate-400 cursor-not-allowed opacity-60"
                                        : "bg-blue-600 text-white hover:bg-blue-700"
                                }`}
                            >
                                Save Entry
                            </button>
                        </div>
                    </form>
                </CollapsibleForm>
            </div>

            <Toast
                isOpen={toast.isOpen}
                onClose={() => setToast(prev => ({ ...prev, isOpen: false }))}
                message={toast.message}
                type={toast.type}
            />
        </>
    );
}
