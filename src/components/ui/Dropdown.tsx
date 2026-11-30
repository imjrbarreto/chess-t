import { useRef, type ReactNode } from 'react';
import { Button } from './Button';

interface DropdownProps {
    id: string;
    label: string;
    trigger: ReactNode;
    triggerClassName?: string;
    inline?: boolean;
    dismissOnAction?: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    children: ReactNode;
}

export function Dropdown({ id, label, trigger, triggerClassName = '', inline = false, dismissOnAction = false, open, onOpenChange, children }: DropdownProps) {
    const button = useRef<HTMLButtonElement>(null);

    function dismiss() {
        button.current?.focus();
        onOpenChange(false);
    }

    return (
        <div
            className={inline ? undefined : "relative"}
            onBlur={(event) => {
                if (open && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
                    onOpenChange(false);
                }
            }}
            onKeyDown={(event) => {
                if (!open || event.key !== 'Escape') return;
                event.preventDefault();
                event.stopPropagation();
                dismiss();
            }}
        >
            <Button
                ref={button}
                variant="secondary"
                className={`shadow-control ${triggerClassName}`}
                aria-label={label}
                aria-controls={open ? id : undefined}
                aria-expanded={open}
                onClick={() => onOpenChange(!open)}
            >
                {trigger}
            </Button>
            {open && (
                <div id={id} onClick={event => {
                    if (dismissOnAction && event.target instanceof Element && event.target.closest('button:enabled')) {
                        dismiss();
                    }
                }} className={inline
                    ? "p-2 pt-0"
                    : "absolute end-0 top-full z-20 mt-2 w-60 max-w-[calc(100vw-2rem)] rounded-xl border border-ink bg-surface p-3 shadow-paper"}>
                    {children}
                </div>
            )}
        </div>
    );
}
