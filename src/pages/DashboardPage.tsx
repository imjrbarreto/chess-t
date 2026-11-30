import { Activity, ArrowRight, CalendarDays, Layers, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { StateMessage } from '../components/ui/StateMessage';
import { useAuth } from '../auth/useAuth';
import { useListWorkspaces } from '../api/generated/workspaces/workspaces';
import { useListTrainingSessions } from '../api/generated/training-sessions/training-sessions';
import { trainingCategoryLabels, trainingCategoryVariants } from '../features/training-sessions/trainingSessionLabels';
import { workspaceStatuses, workspaceRoles } from '../features/workspaces/workspaceLabels';

export function DashboardPage() {
    const { user } = useAuth();
    const workspacesQuery = useListWorkspaces();
    const sessionsQuery = useListTrainingSessions();

    const workspaces = workspacesQuery.data?.data ?? [];
    const sessions = sessionsQuery.data?.data ?? [];

    const statistics = [
        { label: 'Espacios', value: workspaces.length, Icon: Layers, tone: 'bg-sage-paper text-success' },
        { label: 'Espacios activos', value: workspaces.filter(workspace => workspace.status === 'active').length, Icon: Activity, tone: 'bg-honey-paper text-warning' },
        { label: 'Sesiones propias', value: sessions.length, Icon: CalendarDays, tone: 'bg-lilac-paper text-purple' },
    ];

    return (
        <div className="@container mx-auto max-w-7xl space-y-5 sm:space-y-6">
            <div className="relative isolate flex flex-wrap items-center justify-between gap-x-6 gap-y-4 py-3 sm:py-5">
                <div aria-hidden="true" className="paper-grid pointer-events-none absolute inset-y-0 right-0 -z-10 w-3/5 max-w-md rounded-lg [mask-image:linear-gradient(to_right,transparent,black)]" />
                <div className="min-w-0">
                    <p className="mb-1 font-mono text-xs font-semibold tracking-wider text-primary uppercase sm:text-sm">Cuaderno de entrenamiento</p>
                    <h1 className="text-4xl leading-tight font-bold tracking-tight wrap-anywhere sm:text-5xl">
                        {user?.name ? `Hola, ${user.name}` : 'Inicio'}
                    </h1>
                </div>
                {sessionsQuery.isSuccess && (
                    <Link to="/training-sessions?crear=1" className="ui-button ui-button--primary">
                        <Plus size={19} aria-hidden="true" />
                        Nueva sesión
                    </Link>
                )}
            </div>

            {(workspacesQuery.isError || sessionsQuery.isError) && (
                <Alert variant="destructive">No se pudo cargar el dashboard.</Alert>
            )}

            {(workspacesQuery.isPending || sessionsQuery.isPending) && (
                <StateMessage pending>Cargando dashboard...</StateMessage>
            )}

            {workspacesQuery.isSuccess && sessionsQuery.isSuccess && (
                <>
                    <dl className="grid gap-3 @min-[33rem]:grid-cols-3 sm:gap-4">
                        {statistics.map(({ label, value, Icon, tone }) => (
                            <Card key={label} className="relative grid grid-cols-[minmax(0,1fr)] gap-1 py-4 pr-3 pl-[4.5rem] sm:pl-20">
                                <dt className="row-start-2 text-sm font-semibold text-muted">
                                    <span aria-hidden="true" className={`absolute top-1/2 left-3 grid size-11 -translate-y-1/2 place-items-center rounded-lg sm:left-4 sm:size-12 ${tone}`}>
                                        <Icon size={23} />
                                    </span>
                                    {label}
                                </dt>
                                <dd className="row-start-1 font-mono text-3xl leading-none font-semibold tabular-nums">{value}</dd>
                            </Card>
                        ))}
                    </dl>

                    <div className="grid items-start gap-5 @min-[52rem]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
                        <section aria-labelledby="dashboard-sessions">
                            <Card>
                                <h2 id="dashboard-sessions" className="panel-title border-b border-border pb-3">
                                    <CalendarDays className="size-6 shrink-0 text-primary" aria-hidden="true" />
                                    Mis sesiones
                                </h2>

                                {sessions.length === 0 ? (
                                    <StateMessage className="mt-4">Todavía no tienes sesiones de entrenamiento.</StateMessage>
                                ) : (
                                    <ul role="list" className="divide-y divide-border">
                                        {sessions.slice(0, 5).map(session => (
                                            <li key={session.id} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                                                <Link to={`/training-sessions/${session.id}`} className="min-w-0 font-bold wrap-anywhere hover:text-primary hover:underline">
                                                    {session.title}
                                                </Link>
                                                <Badge variant={trainingCategoryVariants[session.category]}>{trainingCategoryLabels[session.category]}</Badge>
                                            </li>
                                        ))}
                                    </ul>
                                )}

                                <Link className="panel-link mt-2" to="/training-sessions">
                                    Ver sesiones <ArrowRight size={16} aria-hidden="true" />
                                </Link>
                            </Card>
                        </section>
                        <section aria-labelledby="dashboard-workspaces">
                            <Card>
                                <h2 id="dashboard-workspaces" className="panel-title border-b border-border pb-3">
                                    <Layers className="size-6 shrink-0 text-primary" aria-hidden="true" />
                                    Espacios accesibles
                                </h2>

                                {workspaces.length === 0 ? (
                                    <StateMessage className="mt-4">Todavía no tienes acceso a ningún espacio.</StateMessage>
                                ) : (
                                    <ul role="list" className="divide-y divide-border">
                                        {workspaces.slice(0, 5).map(workspace => {
                                            const status = workspaceStatuses[workspace.status];

                                            return (
                                                <li key={workspace.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 py-3">
                                                    <span className="grid size-9 place-items-center rounded-lg bg-paper text-primary">
                                                        <Layers size={17} aria-hidden="true" />
                                                    </span>
                                                    <div className="min-w-0">
                                                        <Link to={`/workspaces/${workspace.id}`} className="font-bold wrap-anywhere hover:text-primary hover:underline">
                                                            {workspace.title}
                                                        </Link>
                                                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                                                            <Badge variant={status.variant}>{status.label}</Badge>
                                                            <Badge>{workspaceRoles[workspace.role]}</Badge>
                                                        </div>
                                                    </div>
                                                </li>
                                            );
                                        })}
                                    </ul>
                                )}

                                <Link className="panel-link mt-2" to="/workspaces">
                                    Ver espacios <ArrowRight size={16} aria-hidden="true" />
                                </Link>
                            </Card>
                        </section>
                    </div>
                </>
            )}
        </div>
    );
}
