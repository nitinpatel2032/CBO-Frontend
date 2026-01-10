import React from 'react';

interface InfoItemProps {
    label: string;
    value: string | React.ReactNode;
    icon?: React.ReactNode;
    className?: string;
}

const InfoItem: React.FC<InfoItemProps> = ({ label, value, icon, className = '' }) => (
    <div className={`flex items-start gap-2 py-1.5 ${className}`}>
        <div className="flex-1">
            <span className="block text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-0.5">
                {label}
            </span>
            <div className="flex items-center gap-2">
                {icon && <span className="text-indigo-600 dark:text-indigo-400">{icon}</span>}
                {typeof value === 'string' ? (
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        {value}
                    </span>
                ) : (
                    value
                )}
            </div>
        </div>
    </div>
);

export default InfoItem;
