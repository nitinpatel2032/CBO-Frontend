import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    icon?: React.ReactNode;
    iconPosition?: 'left' | 'right';
    children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({
    variant = 'primary',
    size = 'md',
    icon,
    iconPosition = 'left',
    children,
    className = '',
    disabled,
    ...props
}) => {
    const variantClasses = {
        primary: 'bg-brand-500 hover:bg-brand-600 active:bg-brand-700 text-white shadow-xs hover:shadow-brand-500/20 focus:ring-2 focus:ring-brand-500/30',
        secondary: 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 border border-slate-300/80 dark:border-slate-700/80 shadow-2xs',
        success: 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-xs hover:shadow-emerald-500/20 focus:ring-2 focus:ring-emerald-500/30',
        danger: 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-xs hover:shadow-rose-500/20 focus:ring-2 focus:ring-rose-500/30',
        warning: 'bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white shadow-xs focus:ring-2 focus:ring-amber-500/30',
        info: 'bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white shadow-xs focus:ring-2 focus:ring-sky-500/30',
        outline: 'border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/80 focus:ring-2 focus:ring-slate-400/20',
    };

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-xs font-semibold rounded-lg',
        md: 'px-4 py-2 text-xs font-semibold rounded-lg',
        lg: 'px-5 py-2.5 text-sm font-semibold rounded-xl',
    };

    return (
        <button
            disabled={disabled}
            className={`inline-flex items-center justify-center gap-2 font-medium transition-all duration-200 active:scale-[0.98] ${variantClasses[variant]} ${sizeClasses[size]} ${disabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'cursor-pointer'} ${className}`}
            {...props}
        >
            {icon && iconPosition === 'left' && <span className="inline-flex shrink-0">{icon}</span>}
            <span>{children}</span>
            {icon && iconPosition === 'right' && <span className="inline-flex shrink-0">{icon}</span>}
        </button>
    );
};

export default Button;
