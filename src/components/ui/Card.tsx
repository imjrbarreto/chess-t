import type { HTMLAttributes } from 'react';

export function Card({
    children,
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    return (
        <div
            className={`min-w-0 rounded-xl border border-ink bg-surface p-4 shadow-paper sm:p-6 ${className}`}
            {...props}
        >
            {children}
        </div>
    );
}