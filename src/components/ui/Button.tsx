import type { ComponentPropsWithRef } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'destructive';

interface ButtonProps extends ComponentPropsWithRef<'button'> {
    variant?: ButtonVariant;
}

export function Button({
    variant = 'primary',
    children,
    className = '',
    type = 'button',
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            className={`ui-button ui-button--${variant} ${className}`}
            {...props}
        >
            {children}
        </button>
    );
}
