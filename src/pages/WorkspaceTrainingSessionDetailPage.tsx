import { StateMessage } from '../components/ui/StateMessage';
import { isAxiosError } from 'axios';
import { Link, useParams } from 'react-router';
import { useGetWorkspaceTrainingSession } from '../api/generated/workspace-training-sessions/workspace-training-sessions';
import { Alert } from '../components/ui/Alert';
import { TrainingGames } from '../features/training-sessions/TrainingGames';
import { StudyHeader } from '../features/training-sessions/StudyHeader';
import { WorkspaceTrainingSessionExport } from '../features/workspaces/WorkspaceTrainingSessionExport';
import { WorkspaceTrainingSessionResponses } from '../features/workspaces/WorkspaceTrainingSessionResponses';

const backLinkClass = 'panel-link';

function WorkspaceTrainingSession({ workspaceId, sessionId }: { workspaceId: number; sessionId: number }) {
    const sessionQuery = useGetWorkspaceTrainingSession(workspaceId, sessionId, { query: { retry: false } });

    if (sessionQuery.isPending) {
        return <StateMessage pending>Cargando sesión...</StateMessage>;
    }

    if (sessionQuery.isError) {
        const status = isAxiosError(sessionQuery.error) ? sessionQuery.error.response?.status : undefined;

        return (
            <Alert variant="destructive">
                {status === 403
                    ? 'No tienes permiso para ver esta sesión en el workspace.'
                    : status === 404
                        ? 'No se encontró la sesión en este workspace.'
                        : 'No se pudo cargar la sesión.'}
            </Alert>
        );
    }

    const session = sessionQuery.data.data;

    return (
        <>
            <StudyHeader session={session} actions={
                <WorkspaceTrainingSessionExport key={`${workspaceId}/${sessionId}`} workspaceId={workspaceId} sessionId={sessionId} />
            } />
            <TrainingGames games={session.games} allowEngine />
            <WorkspaceTrainingSessionResponses workspaceId={workspaceId} sessionId={sessionId} />
        </>
    );
}

export function WorkspaceTrainingSessionDetailPage() {
    const { workspaceId: workspaceParam, sessionId: sessionParam } = useParams();
    const workspaceId = Number(workspaceParam);
    const sessionId = Number(sessionParam);
    const validWorkspace = Number.isSafeInteger(workspaceId) && workspaceId > 0;
    const validSession = Number.isSafeInteger(sessionId) && sessionId > 0;

    return (
        <div className="@container mx-auto max-w-[110rem] space-y-3">
            <Link to={validWorkspace ? `/workspaces/${workspaceId}?tab=sessions` : '/workspaces'} className={backLinkClass}>
                {validWorkspace ? 'Volver a sesiones del workspace' : 'Volver a workspaces'}
            </Link>
            {validWorkspace && validSession
                ? <WorkspaceTrainingSession key={`${workspaceId}/${sessionId}`} workspaceId={workspaceId} sessionId={sessionId} />
                : <Alert variant="destructive">{validWorkspace ? 'Sesión inválida.' : 'Workspace inválido.'}</Alert>}
        </div>
    );
}
