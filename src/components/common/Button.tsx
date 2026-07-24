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
        primary: 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white shadow-sm hover:shadow-indigo-500/25',
        secondary: 'bg-slate-700 hover:bg-slate-800 active:bg-slate-900 text-white shadow-sm',
        success: 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-sm hover:shadow-emerald-500/25',
        danger: 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-sm hover:shadow-rose-500/25',
        warning: 'bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-white shadow-sm',
        info: 'bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white shadow-sm',
        outline: 'border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800/80',
    };

    const sizeClasses = {
        sm: 'px-3 py-1.5 text-xs rounded-md',
        md: 'px-4 py-2 text-sm rounded-lg',
        lg: 'px-5 py-2.5 text-base rounded-xl',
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
