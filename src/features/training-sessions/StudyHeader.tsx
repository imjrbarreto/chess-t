import type { ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import type { TrainingSession } from '../../api/generated/models';
import { Badge } from '../../components/ui/Badge';
import { trainingCategoryLabels, trainingCategoryVariants } from './trainingSessionLabels';

export function StudyHeader({ session, actions }: {
    session: Pick<TrainingSession, 'title' | 'category' | 'description' | 'resource'>;
    actions?: ReactNode;
}) {
    const { title, category, description, resource } = session;
    return (
        <div className="grid gap-2 border-b border-border pb-3 @min-[44rem]:grid-cols-[minmax(0,1fr)_minmax(0,auto)] @min-[44rem]:items-start">
            <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                    <h1 className="page-title">{title}</h1>
                    <Badge variant={trainingCategoryVariants[category]}>{trainingCategoryLabels[category]}</Badge>
                </div>
                <p className="mt-1 text-sm text-muted wrap-anywhere whitespace-pre-line">{description || 'Sin descripción'}</p>
            </div>
            <div className="flex flex-wrap items-start gap-x-3 gap-y-2 @min-[44rem]:justify-end">
                {resource && /^https?:\/\//i.test(resource) ? (
                    <a href={resource} className="panel-link">
                        <ExternalLink size={17} aria-hidden="true" /> Abrir recurso original
                    </a>
                ) : <p className="min-w-0 max-w-64 self-center text-sm text-muted wrap-anywhere">{resource || 'Sin recurso'}</p>}
                {actions}
            </div>
        </div>
    );
}
