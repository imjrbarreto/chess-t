import type { SelectHTMLAttributes } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    id: string;
    label: string;
}

export function Select({
    id,
    label,
    children,
    className = '',
    ...props
}: SelectProps) {
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-sm font-medium">
                {label}
            </label>

            <select
                id={id}
                className={`ui-field ${className}`}
                {...props}
            >
                {children}
            </select>
        </div>
    );
}