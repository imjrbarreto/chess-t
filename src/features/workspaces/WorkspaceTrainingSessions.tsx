import { StateMessage } from '../../components/ui/StateMessage';
import { useId, useState } from 'react';
import type { SubmitEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { ChessKnight, Link2, Unlink } from 'lucide-react';
import { Link } from 'react-router';
import type { TrainingSession, Workspace } from '../../api/generated/models';
import { useListTrainingSessions } from '../../api/generated/training-sessions/training-sessions';
import {
    getListWorkspaceTrainingSessionsQueryKey,
    useLinkTrainingSession,
    useListWorkspaceTrainingSessions,
    useUnlinkTrainingSession,
} from '../../api/generated/workspace-training-sessions/workspace-training-sessions';
import { useAuth } from '../../auth/useAuth';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { ActionMenu } from '../../components/ui/ActionMenu';
import { FormModal } from '../../components/ui/FormModal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { Select } from '../../components/ui/Select';
import { TrainingSessionFilters } from '../training-sessions/TrainingSessionFilters';
import { trainingCategoryLabels, trainingCategoryVariants } from '../training-sessions/trainingSessionLabels';

function getStatus(error: unknown) {
    return isAxiosError(error) ? error.response?.status : undefined;
}

export function WorkspaceTrainingSessions({ workspace }: { workspace: Workspace }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const pickerId = useId();
    const [linkOpen, setLinkOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('');
    const [selectedId, setSelectedId] = useState('');
    const [target, setTarget] = useState<TrainingSession | null>(null);
    const isOwner = workspace.role === 'owner';
    const isCoach = workspace.role === 'coach';
    const canLink = Boolean(user && (isOwner || isCoach));

    const linkedKey = getListWorkspaceTrainingSessionsQueryKey(workspace.id);
    const linkedQuery = useListWorkspaceTrainingSessions(workspace.id, { query: { retry: false } });
    const ownQuery = useListTrainingSessions({ query: { enabled: canLink, retry: false } });
    const linkSession = useLinkTrainingSession({
        mutation: {
            onSuccess: () => queryClient.invalidateQueries({ queryKey: linkedKey, exact: true }),
        },
    });
    const unlinkSession = useUnlinkTrainingSession({
        mutation: {
            onSuccess: () => queryClient.invalidateQueries({ queryKey: linkedKey, exact: true }),
        },
    });

    if (linkedQuery.isPending) {
        return <StateMessage pending>Cargando estudios vinculados...</StateMessage>;
    }
    if (linkedQuery.isError) {
        return (
            <Alert variant="destructive">
                {getStatus(linkedQuery.error) === 403
                    ? 'No tienes permiso para ver los estudios vinculados.'
                    : 'No se pudieron cargar los estudios vinculados.'}
            </Alert>
        );
    }

    const linked = linkedQuery.data.data;
    const normalizedSearch = search.trim().toLocaleLowerCase('es');
    const filtered = linked.filter(session =>
        (!category || session.category === category) &&
        session.title.toLocaleLowerCase('es').includes(normalizedSearch),
    );
    const linkedIds = new Set(linked.map(({ id }) => id));
    const available = (ownQuery.data?.data ?? []).filter(
        (session) => session.user_id === user?.id && !linkedIds.has(session.id),
    );
    const selected = available.find((session) => String(session.id) === selectedId);
    const linkStatus = getStatus(linkSession.error);

    function handleLink(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canLink || !selected || linkSession.isPending) return;

        linkSession.mutate({
            workspace: workspace.id,
            data: { training_session_id: selected.id },
        }, {
            onSuccess: () => {
                setSelectedId('');
                setLinkOpen(false);
            },
        });
    }

    return (
        <div className="space-y-4">
            <h2 className="sr-only">Estudios vinculados</h2>
            <div className="grid gap-3 @min-[34rem]:grid-cols-2 @min-[48rem]:grid-cols-[minmax(0,1fr)_minmax(0,0.65fr)_auto] @min-[48rem]:items-end">
                <TrainingSessionFilters search={search} category={category} onSearchChange={setSearch} onCategoryChange={setCategory} />
                {canLink && (
                    <Button onClick={() => setLinkOpen(true)} className="justify-self-start">
                        <Link2 size={18} aria-hidden="true" /> Vincular estudio
                    </Button>
                )}
            </div>

            {canLink && linkOpen && (
                <FormModal title="Vincular un estudio propio" pending={linkSession.isPending} disabled={!selected || !ownQuery.isSuccess} onSubmit={handleLink} submitLabel="Vincular estudio" pendingLabel="Vinculando..." onCancel={() => {
                    linkSession.reset();
                    setSelectedId('');
                    setLinkOpen(false);
                }}>
                    {ownQuery.isPending ? (
                        <StateMessage pending className="mt-3">Cargando tus estudios propios...</StateMessage>
                    ) : ownQuery.isError ? (
                        <Alert variant="destructive" className="mt-3">No se pudieron cargar tus estudios propios.</Alert>
                    ) : available.length === 0 ? (
                        <p className="mt-3 text-sm text-muted">No tienes estudios propios disponibles para vincular.</p>
                    ) : (
                        <Select
                            id={pickerId}
                            label="Estudio propio"
                            value={selected ? String(selected.id) : ''}
                            onChange={(event) => setSelectedId(event.currentTarget.value)}
                            required
                            disabled={linkSession.isPending}
                        >
                            <option value="" disabled>Selecciona un estudio</option>
                            {available.map((session) => (
                                <option key={session.id} value={session.id}>{session.title}</option>
                            ))}
                        </Select>
                    )}
                    {linkSession.isError && (
                        <Alert variant="destructive" className="mt-3">
                            {linkStatus === 403
                                ? 'No tienes permiso para vincular este estudio.'
                                : linkStatus === 422
                                    ? 'El estudio seleccionado no se puede vincular.'
                                    : 'No se pudo vincular el estudio.'}
                        </Alert>
                    )}
                </FormModal>
            )}

            {linked.length === 0 ? (
                <StateMessage>No hay estudios vinculados a esta aula.</StateMessage>
            ) : filtered.length === 0 ? (
                <StateMessage>No hay estudios que coincidan con los filtros.</StateMessage>
            ) : (
                <table aria-label="Estudios vinculados" className="ui-table w-full table-fixed overflow-visible border-separate border-spacing-0 shadow-paper">
                    <thead className="bg-rose-paper text-left font-mono text-xs uppercase">
                        <tr>
                            <th scope="col" className="rounded-tl-lg px-3 py-3 sm:px-4">Estudio</th>
                            <th scope="col" className="w-[34%] px-1 py-3 @min-[34rem]:w-48 @min-[34rem]:px-4">Categoría</th>
                            <th scope="col" className="w-14 rounded-tr-lg @min-[34rem]:w-20"><span className="sr-only">Acciones</span></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(session => (
                            <tr key={session.id} className="hover:bg-background">
                                <td className="border-t border-border px-3 py-2.5 sm:px-4">
                                    <Link to={`/workspaces/${workspace.id}/training-sessions/${session.id}`} className="flex items-center gap-2 font-bold wrap-anywhere text-primary hover:underline">
                                        <ChessKnight size={17} className="hidden shrink-0 @min-[34rem]:block" aria-hidden="true" />
                                        {session.title}
                                    </Link>
                                </td>
                                <td className="border-t border-border px-1 py-2.5 @min-[34rem]:px-4">
                                    <Badge className="max-w-full wrap-anywhere" variant={trainingCategoryVariants[session.category]}>
                                        {trainingCategoryLabels[session.category]}
                                    </Badge>
                                </td>
                                <td className="border-t border-border px-1.5 py-2 text-center @min-[34rem]:px-3">
                                    {(isOwner || (isCoach && session.user_id === user?.id)) && (
                                        <ActionMenu label={`Acciones de ${session.title}`} actions={[
                                            { label: `Desvincular ${session.title}`, Icon: Unlink, run: () => setTarget(session), disabled: linkSession.isPending },
                                        ]} />
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}

            {target && (
                <ConfirmDialog
                    title={`Desvincular ${target.title}`}
                    description="El estudio dejará de aparecer en esta aula. El estudio original se conservará."
                    confirmLabel="Confirmar desvinculación"
                    pendingLabel="Desvinculando..."
                    onConfirm={() => unlinkSession.mutate({ workspace: workspace.id, trainingSession: target.id }, {
                        onSuccess: () => setTarget(null),
                    })}
                    onCancel={() => {
                        unlinkSession.reset();
                        setTarget(null);
                    }}
                    isPending={unlinkSession.isPending}
                    error={unlinkSession.isError
                        ? getStatus(unlinkSession.error) === 403
                            ? 'No tienes permiso para desvincular este estudio.'
                            : 'No se pudo desvincular el estudio.'
                        : undefined}
                />
            )}
        </div>
    );
}
