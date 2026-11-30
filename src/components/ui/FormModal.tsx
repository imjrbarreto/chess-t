import type { ReactNode, RefObject, SubmitEvent } from 'react';
import { Button } from './Button';
import { Modal } from './Modal';

interface FormModalProps {
    title: string;
    children: ReactNode;
    onSubmit: (event: SubmitEvent<HTMLFormElement>) => void;
    onCancel: () => void;
    pending?: boolean;
    restoreFocusRef?: RefObject<HTMLElement | null>;
    disabled?: boolean;
    submitLabel?: string;
    pendingLabel?: string;
}

export function FormModal({
    title,
    children,
    onSubmit,
    onCancel,
    pending = false,
    restoreFocusRef,
    disabled = false,
    submitLabel = 'Guardar',
    pendingLabel = 'Guardando...',
}: FormModalProps) {
    return (
        <Modal title={title} onClose={onCancel} pending={pending} restoreFocusRef={restoreFocusRef}>
            <form
                className="grid gap-4"
                aria-busy={pending}
                onSubmit={event => {
                    event.preventDefault();
                    if (!pending && !disabled) onSubmit(event);
                }}
            >
                {children}
                <div className="grid gap-3 border-t border-border pt-4 sm:flex sm:justify-end">
                    <Button variant="secondary" onClick={onCancel} disabled={pending}>Cancelar</Button>
                    <Button type="submit" disabled={pending || disabled}>
                        {pending ? pendingLabel : submitLabel}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}
