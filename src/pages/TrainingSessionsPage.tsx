import { useRef, useState } from 'react';
import { StateMessage } from '../components/ui/StateMessage';
import { Link, useSearchParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Plus } from 'lucide-react';
import {
    getListTrainingSessionsQueryKey,
    useCreateTrainingSession,
    useListTrainingSessions,
} from '../api/generated/training-sessions/training-sessions';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { TrainingSessionFilters } from '../features/training-sessions/TrainingSessionFilters';
import { TrainingSessionForm } from '../features/training-sessions/TrainingSessionForm';
import { trainingCategoryLabels, trainingCategoryVariants } from '../features/training-sessions/trainingSessionLabels';

export function TrainingSessionsPage() {
    const createButtonRef = useRef<HTMLButtonElement>(null);
    const queryClient = useQueryClient();
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [searchParams, setSearchParams] = useSearchParams();
    const showCreateForm = searchParams.get('crear') === '1';

    function setShowCreateForm(open: boolean) {
        setSearchParams(params => {
            const next = new URLSearchParams(params);
            if (open) next.set('crear', '1');
            else next.delete('crear');
            return next;
        }, { replace: true });
    }
    const sessionsQuery = useListTrainingSessions({ query: { retry: false } });
    const createSession = useCreateTrainingSession({
        mutation: {
            onSuccess: () => queryClient.invalidateQueries({ queryKey: getListTrainingSessionsQueryKey() }),
        },
    });
    const sessions = sessionsQuery.data?.data ?? [];
    const normalizedSearch = search.trim().toLocaleLowerCase('es');
    const filteredSessions = sessions.filter(session =>
        (!category || session.category === category) &&
        session.title.toLocaleLowerCase('es').includes(normalizedSearch),
    );

    return (
        <div className="@container mx-auto max-w-6xl space-y-6 sm:space-y-8">
            <header className="grid gap-4 @min-[34rem]:flex @min-[34rem]:items-center @min-[34rem]:justify-between">
                <h1 className="page-title">Estudios</h1>
                {sessionsQuery.isSuccess && (
                    <Button ref={createButtonRef} className="flex shrink-0 items-center justify-center gap-2" onClick={() => setShowCreateForm(true)}>
                        <Plus size={18} aria-hidden="true" />
                        Crear estudio
                    </Button>
                )}
            </header>

            {sessionsQuery.isSuccess && showCreateForm && (
                <TrainingSessionForm
                    restoreFocusRef={createButtonRef}
                    onSave={(data) => createSession.mutate({ data }, {
                        onSuccess: () => setShowCreateForm(false),
                    })}
                    onCancel={() => {
                        createSession.reset();
                        setShowCreateForm(false);
                    }}
                    isPending={createSession.isPending}
                    error={createSession.error}
                />
            )}

            {sessionsQuery.isPending && <StateMessage pending>Cargando estudios...</StateMessage>}
            {sessionsQuery.isError && <Alert variant="destructive">No se pudieron cargar los estudios.</Alert>}
            {sessionsQuery.isSuccess && (
                <div className="grid gap-3 @min-[34rem]:grid-cols-2">
                    <TrainingSessionFilters search={search} category={category} onSearchChange={setSearch} onCategoryChange={setCategory} />
                </div>
            )}

            {sessionsQuery.isSuccess && (
                sessions.length === 0 ? (
                    <StateMessage>Todavía no tienes estudios.</StateMessage>
                ) : filteredSessions.length === 0 ? (
                    <StateMessage>No hay estudios que coincidan con los filtros.</StateMessage>
                ) : (
                    <ul role="list" className="grid gap-4 @min-[34rem]:grid-cols-2 @min-[54rem]:grid-cols-3">
                        {filteredSessions.map((session) => (
                            <li key={session.id} className="min-w-0">
                                <Card className="flex h-full flex-col items-start justify-between gap-4">
                                    <h2 className="text-lg font-semibold wrap-anywhere">
                                        <Link to={`/training-sessions/${session.id}`} className="rounded-sm hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
                                            {session.title}
                                        </Link>
                                    </h2>
                                    <Badge variant={trainingCategoryVariants[session.category]}>
                                        {trainingCategoryLabels[session.category]}
                                    </Badge>
                                </Card>
                            </li>
                        ))}
                    </ul>
                )
            )}
        </div>
    );
}
