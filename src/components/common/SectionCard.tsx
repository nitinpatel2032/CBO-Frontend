import React from 'react';

interface SectionCardProps {
    title: string;
    icon?: React.ReactNode;
    iconColor?: 'blue' | 'indigo' | 'purple' | 'green' | 'orange' | 'red';
    badge?: string;
    badgeColor?: 'blue' | 'indigo' | 'purple' | 'green' | 'orange' | 'red';
    headerActions?: React.ReactNode;
    children: React.ReactNode;
    className?: string;
}

const SectionCard: React.FC<SectionCardProps> = ({
    title,
    icon,
    iconColor = 'blue',
    badge,
    badgeColor = 'blue',
    headerActions,
    children,
    className = '',
}) => {
    const iconColorClasses = {
        blue: 'bg-blue-600 dark:bg-blue-700',
        indigo: 'bg-indigo-600 dark:bg-indigo-700',
        purple: 'bg-purple-600 dark:bg-purple-700',
        green: 'bg-green-600 dark:bg-green-700',
        emerald: 'bg-emerald-600 dark:bg-emerald-700',
        orange: 'bg-orange-600 dark:bg-orange-700',
        red: 'bg-red-600 dark:bg-red-700',
    };

    const badgeColorClasses = {
        blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300',
        purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300',
        green: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
        emerald: 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300',
        orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
        red: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
    };

    return (
        <div className={`bg-white dark:bg-gray-900 p-2.5 sm:p-3 rounded-lg border border-gray-200 dark:border-gray-800 mb-2.5 shadow-sm ${className}`}>
            <h3 className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-gray-100 mb-1.5 flex items-center justify-between pb-1 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2">
                    {icon && (
                        <div className={`${iconColorClasses[iconColor]} p-1 rounded`}>
                            {icon}
                        </div>
                    )}
                    {title}
                    {badge && (
                        <span className={`${badgeColorClasses[badgeColor]} px-2 py-0.5 rounded-full text-xs font-medium`}>
                            {badge}
                        </span>
                    )}
                </div>
                {headerActions && (
                    <div className="flex items-center gap-2">
                        {headerActions}
                    </div>
                )}
            </h3>
            {children}
        </div>
    );
};

export default SectionCard;
