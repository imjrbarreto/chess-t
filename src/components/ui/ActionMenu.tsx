import { useId, useState } from 'react';
import { Ellipsis, type LucideIcon } from 'lucide-react';
import { Button } from './Button';
import { Dropdown } from './Dropdown';

interface Action {
    label: string;
    Icon: LucideIcon;
    run: () => void;
    destructive?: boolean;
    disabled?: boolean;
}

export function ActionMenu({ label, actions, inline = false }: { label: string; actions: Action[]; inline?: boolean }) {
    const id = useId();
    const [open, setOpen] = useState(false);

    return (
        <Dropdown id={id} label={label} trigger={<Ellipsis size={19} aria-hidden="true" />} inline={inline} dismissOnAction triggerClassName={inline ? "absolute end-1.5 top-1.5 min-h-9 px-2" : "px-2.5"} open={open} onOpenChange={setOpen}>
            <div className="grid gap-2">
                {actions.map(({ label: actionLabel, Icon, run, destructive, disabled }) => (
                    <Button
                        key={actionLabel}
                        variant={destructive ? 'destructive' : 'secondary'}
                        className="justify-start text-left"
                        disabled={disabled}
                        onClick={run}
                    >
                        <Icon size={16} className="shrink-0" aria-hidden="true" />
                        {actionLabel}
                    </Button>
                ))}
            </div>
        </Dropdown>
    );
}
