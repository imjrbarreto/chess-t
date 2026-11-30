import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { Button } from './Button';

export function Modal({ title, children, onClose, pending = false }: {
    title: string;
    children: ReactNode;
    onClose: () => void;
    pending?: boolean;
}) {
    const id = useId();
    const titleRef = useRef<HTMLHeadingElement>(null);
    const dialogRef = useRef<HTMLDialogElement>(null);

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;
        const trigger = document.activeElement;
        dialog.showModal();
        (dialog.querySelector<HTMLElement>('[data-modal-focus]') ?? titleRef.current)?.focus();
        return () => {
            dialog.close();
            if (trigger instanceof HTMLElement && trigger.isConnected) trigger.focus();
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={id}
            aria-modal="true"
            className="fixed inset-0 z-30 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl border border-ink bg-surface p-4 text-foreground shadow-paper backdrop:bg-foreground/50 sm:p-6"
            onCancel={event => {
                event.preventDefault();
                if (!pending) onClose();
            }}
            onKeyDown={event => {
                if (event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                if (!pending) onClose();
            }}
        >
            <header className="mb-4 flex items-start justify-between gap-3">
                <h2 id={id} ref={titleRef} tabIndex={-1} className="panel-title wrap-anywhere">{title}</h2>
                <Button variant="secondary" className="shrink-0 px-2.5" aria-label="Cerrar modal" onClick={onClose} disabled={pending}>
                    <X size={18} aria-hidden="true" />
                </Button>
            </header>
            {children}
        </dialog>
    );
}
