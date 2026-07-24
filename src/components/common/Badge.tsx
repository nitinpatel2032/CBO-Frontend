import React from 'react';

interface BadgeProps {
    children: React.ReactNode;
    variant?: 'blue' | 'indigo' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'gray';
    size?: 'sm' | 'md' | 'lg';
    dot?: boolean;
    className?: string;
}

const Badge: React.FC<BadgeProps> = ({
    children,
    variant = 'blue',
    size = 'md',
    dot = false,
    className = '',
}) => {
    const variantClasses = {
        blue: 'bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200/60 dark:border-blue-800/40',
        indigo: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200/60 dark:border-indigo-800/40',
        purple: 'bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200/60 dark:border-purple-800/40',
        green: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/40',
        orange: 'bg-orange-50 dark:bg-orange-950/40 text-orange-700 dark:text-orange-300 border border-orange-200/60 dark:border-orange-800/40',
        red: 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200/60 dark:border-rose-800/40',
        yellow: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/60 dark:border-amber-800/40',
        gray: 'bg-slate-100 dark:bg-slate-800/60 text-slate-700 dark:text-slate-300 border border-slate-200/60 dark:border-slate-700/40',
    };

    const dotColorClasses = {
        blue: 'bg-blue-500',
        indigo: 'bg-indigo-500',
        purple: 'bg-purple-500',
        green: 'bg-emerald-500',
        orange: 'bg-orange-500',
        red: 'bg-rose-500',
        yellow: 'bg-amber-500',
        gray: 'bg-slate-400',
    };

    const sizeClasses = {
        sm: 'px-2 py-0.5 text-[11px]',
        md: 'px-2.5 py-0.5 text-xs',
        lg: 'px-3 py-1 text-sm',
    };

    return (
        <span className={`inline-flex items-center gap-1.5 ${variantClasses[variant]} ${sizeClasses[size]} rounded-full font-medium transition-colors ${className}`}>
            {dot && <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColorClasses[variant]}`}></span>}
            <span>{children}</span>
        </span>
    );
};

export default Badge;
