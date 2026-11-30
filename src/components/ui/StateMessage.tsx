import type { ReactNode } from 'react';
import { Inbox, LoaderCircle } from 'lucide-react';

interface StateMessageProps {
    children: ReactNode;
    pending?: boolean;
    className?: string;
}

export function StateMessage({ children, pending = false, className = '' }: StateMessageProps) {
    const Icon = pending ? LoaderCircle : Inbox;

    return (
        <p
            role={pending ? 'status' : undefined}
            className={`flex items-center gap-3 rounded-lg border border-dashed border-border bg-background p-4 text-sm text-muted ${className}`}
        >
            <Icon className={`size-5 shrink-0 text-primary ${pending ? 'motion-safe:animate-spin' : ''}`} aria-hidden="true" />
            {children}
        </p>
    );
}
