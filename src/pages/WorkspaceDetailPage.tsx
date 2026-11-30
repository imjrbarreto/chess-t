import { StateMessage } from '../components/ui/StateMessage';
import { Link, useParams, useNavigate, useSearchParams } from 'react-router';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { workspaceStatuses, workspaceRoles } from '../features/workspaces/workspaceLabels';
import { ActionMenu } from '../components/ui/ActionMenu';
import { Button } from '../components/ui/Button';
import { CalendarDays, ChessRook, Pencil, Trash2, Users } from 'lucide-react';
import { useId, useState } from 'react';
import { WorkspaceMembers } from '../features/workspaces/WorkspaceMembers';
import { WorkspaceTrainingSessions } from '../features/workspaces/WorkspaceTrainingSessions';
import { getListWorkspaceTrainingSessionsQueryKey } from '../api/generated/workspace-training-sessions/workspace-training-sessions';
import { getListWorkspaceMembersQueryKey } from '../api/generated/workspace-members/workspace-members';
import { EditWorkspaceForm } from '../features/workspaces/EditWorkspaceForm';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useQueryClient } from '@tanstack/react-query';
import {
    useGetWorkspace,
    useDeleteWorkspace,
    getListWorkspacesQueryKey,
    getGetWorkspaceQueryKey,
} from '../api/generated/workspaces/workspaces';

const tabs = ['Sesiones', 'Miembros'] as const;
const tabParams = ['sessions', 'members'] as const;

export function WorkspaceDetailPage() {
    const tabsId = useId();
    const [searchParams, setSearchParams] = useSearchParams();
    const selectedTab = tabs[tabParams.findIndex((tab) => tab === searchParams.get('tab'))] ?? 'Sesiones';
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const deleteWorkspace = useDeleteWorkspace();
    const [showEditForm, setShowEditForm] = useState(false);
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);

    const { id } = useParams();
    const workspaceId = Number(id);
    const validId = Number.isSafeInteger(workspaceId) && workspaceId > 0;

    const workspaceQuery = useGetWorkspace(workspaceId, {
        query: {
            enabled: validId,
        },
    });

    if (!validId) {
        return <Alert variant="destructive">Workspace inválido.</Alert>;
    }

    if (workspaceQuery.isPending) {
        return <StateMessage pending>Cargando workspace...</StateMessage>;
    }

    if (workspaceQuery.isError || !workspaceQuery.data) {
        return (
            <Alert variant="destructive">
                No se pudo cargar el workspace.
            </Alert>
        );
    }

    const workspace = workspaceQuery.data.data;
    const status = workspaceStatuses[workspace.status];
    const description = 'description' in workspace && typeof workspace.description === 'string'
        ? workspace.description.trim()
        : undefined;

    function handleDelete() {
        deleteWorkspace.mutate(
            {
                workspace: workspace.id,
            },
            {
                onSuccess: async () => {
                    await queryClient.invalidateQueries({
                        queryKey: getListWorkspacesQueryKey(),
                    });

                    navigate('/workspaces', { replace: true });

                    queryClient.removeQueries({
                        queryKey: getGetWorkspaceQueryKey(workspace.id),
                        exact: true,
                    });
                    queryClient.removeQueries({
                        queryKey: getListWorkspaceMembersQueryKey(workspace.id),
                        exact: true,
                    });
                    queryClient.removeQueries({
                        queryKey: getListWorkspaceTrainingSessionsQueryKey(workspace.id),
                        exact: true,
                    });
                },
            },
        );
    }

    return (
        <div className="@container mx-auto max-w-[100rem] space-y-4 sm:space-y-5">
            <Link to="/workspaces" className="panel-link">Volver a workspaces</Link>

            <Card className="flex items-center gap-3 sm:gap-5 sm:py-4">
                <span className="hidden size-14 shrink-0 place-items-center rounded-xl bg-rose-paper text-primary sm:grid">
                    <ChessRook size={30} aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <h1 className="page-title">{workspace.title}</h1>
                        <div className="flex flex-wrap gap-2">
                            <Badge variant={status.variant}>{status.label}</Badge>
                            <Badge>{workspaceRoles[workspace.role]}</Badge>
                        </div>
                    </div>
                    {description && <p className="mt-2 text-sm text-muted wrap-anywhere whitespace-pre-line">{description}</p>}
                </div>
                {workspace.role === 'owner' && (
                    <ActionMenu label="Acciones del workspace" actions={[
                        { label: 'Editar workspace', Icon: Pencil, run: () => setShowEditForm(true) },
                        { label: 'Eliminar workspace', Icon: Trash2, destructive: true, run: () => setShowDeleteDialog(true) },
                    ]} />
                )}
            </Card>

            {showEditForm && workspace.role === 'owner' && (
                <EditWorkspaceForm workspace={workspace} onCancel={() => setShowEditForm(false)} />
            )}

            <div
                role="tablist"
                aria-label="Workspace"
                className="flex flex-wrap gap-2 border-b border-ink pb-2"
            >
                {tabs.map((tab, index) => (
                    <Button
                        key={tab}
                        variant="secondary"
                        role="tab"
                        id={`${tabsId}-tab-${tab}`}
                        aria-controls={`${tabsId}-panel-${tab}`}
                        aria-selected={selectedTab === tab}
                        tabIndex={selectedTab === tab ? 0 : -1}
                        className="aria-selected:border-primary aria-selected:bg-primary aria-selected:text-white aria-selected:hover:bg-primary-hover"
                        onClick={() => setSearchParams((params) => {
                            const next = new URLSearchParams(params);
                            if (index === 0) next.delete('tab');
                            else next.set('tab', tabParams[index]);
                            return next;
                        }, { replace: true })}
                        onKeyDown={(event) => {
                            const last = tabs.length - 1;
                            const destinations: Record<string, number> = {
                                Home: 0,
                                End: last,
                                ArrowLeft: index === 0 ? last : index - 1,
                                ArrowRight: index === last ? 0 : index + 1,
                            };
                            if (!Object.hasOwn(destinations, event.key)) return;

                            event.preventDefault();
                            const nextTab = tabs[destinations[event.key]];
                            document.getElementById(`${tabsId}-tab-${nextTab}`)?.focus();
                        }}
                    >
                        {tab === 'Sesiones' ? <CalendarDays size={18} aria-hidden="true" /> : <Users size={18} aria-hidden="true" />}
                        {tab}
                    </Button>
                ))}
            </div>

            <div
                role="tabpanel"
                id={`${tabsId}-panel-Miembros`}
                aria-labelledby={`${tabsId}-tab-Miembros`}
                hidden={selectedTab !== 'Miembros'}
                tabIndex={0}
            >
                <WorkspaceMembers key={workspace.id} workspace={workspace} active={selectedTab === 'Miembros'} />
            </div>

            <div
                role="tabpanel"
                id={`${tabsId}-panel-Sesiones`}
                aria-labelledby={`${tabsId}-tab-Sesiones`}
                hidden={selectedTab !== 'Sesiones'}
                tabIndex={0}
            >
                {selectedTab === 'Sesiones' && <WorkspaceTrainingSessions key={workspace.id} workspace={workspace} />}
            </div>

            {showDeleteDialog && workspace.role === 'owner' && (
                <ConfirmDialog
                    title="Eliminar workspace"
                    description="Esta acción no se puede deshacer."
                    onConfirm={handleDelete}
                    onCancel={() => {
                        deleteWorkspace.reset();
                        setShowDeleteDialog(false);
                    }}
                    isPending={deleteWorkspace.isPending}
                    error={
                        deleteWorkspace.isError
                            ? 'No se pudo eliminar el workspace.'
                            : undefined
                    }
                />
            )}
        </div>
    );
}
