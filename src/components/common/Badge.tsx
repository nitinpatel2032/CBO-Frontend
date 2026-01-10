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
        blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300',
        indigo: 'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-800 dark:text-indigo-300',
        purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300',
        green: 'bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-300',
        orange: 'bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300',
        red: 'bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-300',
        yellow: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-300',
        gray: 'bg-gray-100 dark:bg-gray-900/30 text-gray-800 dark:text-gray-300',
    };

    const dotColorClasses = {
        blue: 'bg-blue-600',
        indigo: 'bg-indigo-600',
        purple: 'bg-purple-600',
        green: 'bg-green-600',
        orange: 'bg-orange-600',
        red: 'bg-red-600',
        yellow: 'bg-yellow-600',
        gray: 'bg-gray-600',
    };

    const sizeClasses = {
        sm: 'px-1.5 py-0.5 text-xs',
        md: 'px-2 py-0.5 text-xs',
        lg: 'px-2.5 py-1 text-sm',
    };

    return (
        <span className={`inline-flex items-center gap-1 ${variantClasses[variant]} ${sizeClasses[size]} rounded-full font-medium ${className}`}>
            {dot && <span className={`w-1.5 h-1.5 rounded-full ${dotColorClasses[variant]}`}></span>}
            {children}
        </span>
    );
};

export default Badge;
