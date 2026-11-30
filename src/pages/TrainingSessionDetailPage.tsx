import { StateMessage } from '../components/ui/StateMessage';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { Pencil, Trash2 } from 'lucide-react';
import {
    getGetTrainingSessionQueryKey,
    getListTrainingSessionsQueryKey,
    useDeleteTrainingSession,
    useGetTrainingSession,
    useUpdateTrainingSession,
} from '../api/generated/training-sessions/training-sessions';
import type { TrainingSessionDetailResource, TrainingSessionList } from '../api/generated/models';
import { Alert } from '../components/ui/Alert';
import { ActionMenu } from '../components/ui/ActionMenu';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EditableTrainingGames } from '../features/training-sessions/TrainingGames';
import { TrainingSessionForm } from '../features/training-sessions/TrainingSessionForm';
import { StudyHeader } from '../features/training-sessions/StudyHeader';

function getStatus(error: unknown) {
    return isAxiosError(error) ? error.response?.status : undefined;
}

function TrainingSessionDetail({ id }: { id: number }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const deleted = useRef(false);
    const [showEditForm, setShowEditForm] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const detailKey = getGetTrainingSessionQueryKey(id);
    const listKey = getListTrainingSessionsQueryKey();
    const sessionQuery = useGetTrainingSession(id, { query: { retry: false } });
    const updateSession = useUpdateTrainingSession({
        mutation: {
            onSuccess: async (updated) => {
                await queryClient.cancelQueries({ queryKey: detailKey, exact: true });
                queryClient.setQueryData<TrainingSessionDetailResource>(detailKey, (detail) => ({
                    data: { ...updated.data, games: detail?.data.games ?? [] },
                }));
                await Promise.all([
                    queryClient.invalidateQueries({ queryKey: detailKey, exact: true }),
                    queryClient.invalidateQueries({ queryKey: listKey }),
                ]);
            },
        },
    });
    const deleteSession = useDeleteTrainingSession({
        mutation: {
            onSuccess: async () => {
                queryClient.removeQueries({ queryKey: detailKey, exact: true, type: 'inactive' });
                queryClient.setQueryData<TrainingSessionList>(listKey, (list) =>
                    list && { data: list.data.filter((session) => session.id !== id) },
                );
                await queryClient.invalidateQueries({ queryKey: listKey });
            },
        },
    });

    useEffect(() => {
        return () => {
            // Clear the detail after the route unmounts so its observer cannot recreate it.
            if (deleted.current) {
                queryClient.removeQueries({ queryKey: getGetTrainingSessionQueryKey(id), exact: true });
            }
        };
    }, [id, queryClient]);

    if (sessionQuery.isPending) {
        return <StateMessage pending>Cargando estudio...</StateMessage>;
    }

    if (sessionQuery.isError) {
        const status = getStatus(sessionQuery.error);
        return (
            <Alert variant="destructive">
                {status === 403
                    ? 'No tienes permiso para ver este estudio.'
                    : status === 404
                        ? 'El estudio no existe.'
                        : 'No se pudo cargar el estudio.'}
            </Alert>
        );
    }

    const { data: session } = sessionQuery.data;
    const deleteStatus = getStatus(deleteSession.error);
    const deleteError = deleteSession.isError
        ? deleteStatus === 409
            ? 'El estudio está vinculado a un aula o tiene respuestas.'
            : deleteStatus === 403
                ? 'No tienes permiso para eliminar este estudio.'
                : 'No se pudo eliminar el estudio.'
        : undefined;

    return (
        <>
            <StudyHeader session={session} actions={
                <ActionMenu label="Acciones del estudio" actions={[
                    { label: 'Editar estudio', Icon: Pencil, run: () => setShowEditForm(true) },
                    { label: 'Eliminar estudio', Icon: Trash2, destructive: true, disabled: updateSession.isPending, run: () => setShowDeleteDialog(true) },
                ]} />
            } />

            {showEditForm && (
                <TrainingSessionForm
                    session={session}
                    onSave={(data) => updateSession.mutate({ trainingSession: id, data }, {
                        onSuccess: () => setShowEditForm(false),
                    })}
                    onCancel={() => {
                        updateSession.reset();
                        setShowEditForm(false);
                    }}
                    isPending={updateSession.isPending}
                    error={updateSession.error}
                />
            )}

            <EditableTrainingGames sessionId={id} games={session.games} />

            {showDeleteDialog && (
                <ConfirmDialog
                    title="Eliminar estudio"
                    description="Esta acción no se puede deshacer."
                    onConfirm={() => deleteSession.mutate({ trainingSession: id }, {
                        onSuccess: () => {
                            deleted.current = true;
                            navigate('/training-sessions', { replace: true });
                        },
                    })}
                    onCancel={() => {
                        deleteSession.reset();
                        setShowDeleteDialog(false);
                    }}
                    isPending={deleteSession.isPending}
                    error={deleteError}
                />
            )}
        </>
    );
}

export function TrainingSessionDetailPage() {
    const { id } = useParams();
    const sessionId = Number(id);
    const validId = Number.isSafeInteger(sessionId) && sessionId > 0;

    return (
        <div className="@container mx-auto max-w-[110rem] space-y-3">
            <Link to="/training-sessions" className="panel-link">
                Volver a estudios
            </Link>
            {validId
                ? <TrainingSessionDetail key={sessionId} id={sessionId} />
                : <Alert variant="destructive">Estudio inválido.</Alert>}
        </div>
    );
}
