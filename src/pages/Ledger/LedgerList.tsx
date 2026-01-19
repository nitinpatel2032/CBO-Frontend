import { useState, useEffect } from "react";
import { FaEye, FaSearch } from "react-icons/fa";
import { Link } from "react-router-dom";
import PageMeta from "../../components/common/PageMeta";
import DataTable from "../../components/common/DataTable";
import Toast from "../../components/common/Toast";
import { BACKEND_URL } from "../../helper/BaseUrl";
import axios from "axios";
import Cookies from "js-cookie";

interface Party {
    _id: string;
    name: string;
    partyType: "Customer" | "Supplier";
    phone?: string;
    gstin?: string;
    balance: number;
}

export default function LedgerList() {
    const [parties, setParties] = useState<Party[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [partyTypeFilter, setPartyTypeFilter] = useState<string>("All");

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

    const fetchParties = async () => {
        setLoading(true);
        try {
            const token = Cookies.get("CBO-Token");
            const response = await axios.get(`${BACKEND_URL}/ledger/parties`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (response.data.success) {
                setParties(response.data.data);
            }
        } catch (error: any) {
            showToast(error.response?.data?.message || "Failed to fetch parties", "error");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchParties();
    }, []);

    const filteredParties = parties.filter(party => {
        const matchesSearch = party.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                             party.gstin?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesType = partyTypeFilter === "All" || party.partyType === partyTypeFilter;
        return matchesSearch && matchesType;
    });

    const columns = [
        { key: "name", header: "Party Name", className: "font-medium text-slate-900 dark:text-white" },
        { 
            key: "partyType", 
            header: "Type",
            render: (p: Party) => (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
                    p.partyType === "Customer" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"
                }`}>
                    {p.partyType}
                </span>
            )
        },
        { key: "gstin", header: "GSTIN" },
        { 
            key: "balance", 
            header: "Balance", 
            className: "text-right font-semibold",
            render: (p: Party) => {
                let colorClass = "text-green-600"; // Default: Balanced
                if (p.balance > 0) {
                    // Debit balance
                    colorClass = p.partyType === "Customer" ? "text-red-600" : "text-yellow-600";
                } else if (p.balance < 0) {
                    // Credit balance
                    colorClass = p.partyType === "Supplier" ? "text-red-600" : "text-yellow-600";
                }

                return (
                    <span className={colorClass}>
                        {Math.abs(p.balance).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                        <span className="ml-1 text-[10px]">{p.balance >= 0 ? "Dr" : "Cr"}</span>
                    </span>
                );
            }
        },
        {
            key: "action",
            header: "Action",
            className: "text-center",
            render: (p: Party) => (
                <Link 
                    to={`/ledger/${p._id}`}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-blue-600 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 rounded transition-all font-medium text-xs border border-blue-100 dark:border-blue-900/30"
                >
                    <FaEye size={14} />
                    View Ledger
                </Link>
            )
        }
    ];

    return (
        <>
            <PageMeta title="Account Ledger | CBO - MANMED" description="Manage Customer and Supplier Ledgers" />

            <div className="space-y-6">
                <div>
                    <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
                        Account Ledgers
                    </h1>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                        Track financial transactions for all parties
                    </p>
                </div>

                <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
                    <div className="relative w-full md:w-96">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by name or GSTIN..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-md bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        />
                    </div>
                    
                    <div className="flex gap-2 w-full md:w-auto">
                        {["All", "Customer", "Supplier"].map(type => (
                            <button
                                key={type}
                                onClick={() => setPartyTypeFilter(type)}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                                    partyTypeFilter === type 
                                    ? "bg-blue-600 text-white shadow-md" 
                                    : "bg-white dark:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-600 hover:bg-slate-50"
                                }`}
                            >
                                {type}s
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-lg shadow-md border border-slate-200 dark:border-slate-700 overflow-hidden">
                    <DataTable
                        data={filteredParties}
                        columns={columns}
                        loading={loading}
                        actions={false}
                    />
                </div>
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
