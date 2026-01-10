import { Link } from "react-router-dom";
import { FaWarehouse, FaTruck, FaUsers, FaCapsules } from "react-icons/fa";

export default function Settings() {
    const settingsCards = [
        {
            title: "Warehouses",
            description: "Manage warehouse locations and stock",
            icon: <FaWarehouse size={32} />,
            path: "/warehouses",
            color: "bg-blue-500"
        },
        {
            title: "Suppliers",
            description: "Manage supplier information",
            icon: <FaTruck size={32} />,
            path: "/suppliers",
            color: "bg-green-500"
        },
        {
            title: "Customers",
            description: "Manage customer database",
            icon: <FaUsers size={32} />,
            path: "/customers",
            color: "bg-purple-500"
        },
        {
            title: "Products",
            description: "Manage product catalog",
            icon: <FaCapsules size={32} />,
            path: "/products",
            color: "bg-orange-500"
        },
    ];

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800 dark:text-slate-200">
                Settings & Management
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {settingsCards.map((card) => (
                    <Link
                        key={card.path}
                        to={card.path}
                        className="bg-white dark:bg-slate-800 rounded-lg shadow-md p-6 border border-slate-200 dark:border-slate-700 hover:shadow-lg transition-shadow"
                    >
                        <div className={`${card.color} w-16 h-16 rounded-lg flex items-center justify-center text-white mb-4`}>
                            {card.icon}
                        </div>
                        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">
                            {card.title}
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                            {card.description}
                        </p>
                    </Link>
                ))}
            </div>
        </div>
    );
}
