import type { HTMLAttributes } from 'react';

type AlertVariant = 'info' | 'success' | 'warning' | 'destructive';

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
    variant?: AlertVariant;
}

const variants = {
    info: 'border-info bg-blue-paper text-info',
    success: 'border-success bg-sage-paper text-success',
    warning: 'border-warning bg-honey-paper text-warning',
    destructive: 'border-destructive bg-rose-paper text-destructive',
};

export function Alert({
    variant = 'info',
    children,
    className = '',
    ...props
}: AlertProps) {
    return (
        <div
            role={variant === 'destructive' ? 'alert' : 'status'}
            className={`rounded-lg border p-4 text-sm ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}