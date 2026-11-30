import { StateMessage } from '../components/ui/StateMessage';
import { useListWorkspaces } from '../api/generated/workspaces/workspaces';
import { Card } from '../components/ui/Card';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { Button } from '../components/ui/Button';
import { Plus } from 'lucide-react';
import { workspaceRoles, workspaceStatuses } from '../features/workspaces/workspaceLabels';
import { useId, useState } from 'react';
import { CreateWorkspaceForm } from '../features/workspaces/CreateWorkspaceForm';
import { Link } from 'react-router';

export function WorkspacesPage() {
    const workspacesQuery = useListWorkspaces();
    const workspaces = workspacesQuery.data?.data ?? [];
    const statusId = useId();
    const [statusFilter, setStatusFilter] = useState('');
    const visibleWorkspaces = statusFilter
        ? workspaces.filter(workspace => workspace.status === statusFilter)
        : workspaces;
    const [showCreateForm, setShowCreateForm] = useState(false);

    if (workspacesQuery.isPending) {
        return <StateMessage pending>Cargando aulas...</StateMessage>;
    }

    if (workspacesQuery.isError) {
        return (
            <Alert variant="destructive">
                No se pudieron cargar las aulas.
            </Alert>
        );
    }

    return (
        <div className="@container mx-auto max-w-6xl space-y-6 sm:space-y-8">
            <header className="grid gap-4 sm:flex sm:items-center sm:justify-between">
                <h1 className="page-title">
                    Aulas
                </h1>

                <Button
                    className="flex items-center justify-center gap-2"
                    onClick={() => setShowCreateForm(true)}
                >
                    <Plus size={18} aria-hidden="true" />
                    Crear aula
                </Button>
            </header>
            {showCreateForm && (
                <CreateWorkspaceForm
                    onCancel={() => setShowCreateForm(false)}
                />
            )}

            <div className="sm:max-w-xs">
                <Select id={statusId} label="Filtrar aulas por estado" value={statusFilter} onChange={event => setStatusFilter(event.currentTarget.value)}>
                    <option value="">Todas</option>
                    {Object.entries(workspaceStatuses).map(([status, { filterLabel }]) => (
                        <option key={status} value={status}>{filterLabel}</option>
                    ))}
                </Select>
            </div>

            {visibleWorkspaces.length === 0 ? (
                <StateMessage>{workspaces.length
                    ? 'No hay aulas con el estado seleccionado.'
                    : 'Todavía no tienes aulas.'}</StateMessage>
            ) : (
                <div className="grid gap-4 @min-[34rem]:grid-cols-2 @min-[54rem]:grid-cols-3">
                    {visibleWorkspaces.map((workspace) => (
                        <Card key={workspace.id} className="flex min-w-0 flex-col justify-between gap-4">
                            <h2 className="text-lg font-semibold wrap-anywhere">
                                <Link
                                    to={`/workspaces/${workspace.id}`}
                                    className="rounded-sm hover:text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
                                >
                                    {workspace.title}
                                </Link>
                            </h2>

                            <div className="flex flex-wrap gap-2">
                                <Badge variant={workspaceStatuses[workspace.status].variant}>
                                    {workspaceStatuses[workspace.status].label}
                                </Badge>

                                <Badge>
                                    {workspaceRoles[workspace.role]}
                                </Badge>
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
