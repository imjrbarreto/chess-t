import type { HTMLAttributes } from 'react';

type BadgeVariant =
    | 'default'
    | 'primary'
    | 'success'
    | 'warning'
    | 'destructive'
    | 'info'
    | 'purple';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
    variant?: BadgeVariant;
}

const variants = {
    default: 'bg-paper text-muted',
    primary: 'bg-rose-paper text-primary',
    success: 'bg-sage-paper text-success',
    warning: 'bg-honey-paper text-warning',
    destructive: 'bg-rose-paper text-destructive',
    info: 'bg-blue-paper text-info',
    purple: 'bg-lilac-paper text-purple',
};

export function Badge({
    variant = 'default',
    children,
    className = '',
    ...props
}: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-md px-2.5 py-1 font-mono text-xs font-semibold ${variants[variant]} ${className}`}
            {...props}
        >
            {children}
        </span>
    );
}