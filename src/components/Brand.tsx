import { ChessKnight } from 'lucide-react';

export function Brand() {
    return (
        <span className="inline-flex items-center gap-2.5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-primary bg-rose-paper text-primary">
                <ChessKnight size={23} aria-hidden="true" />
            </span>
            EloMetrics
        </span>
    );
}
