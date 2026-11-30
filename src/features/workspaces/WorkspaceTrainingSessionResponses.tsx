import { StateMessage } from '../../components/ui/StateMessage';
import { useId, useRef, useState } from 'react';
import type { RefObject, SubmitEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import type { ValidationError } from '../../api/generated/models';
import {
    getListTrainingSessionResponsesQueryKey,
    useCreateTrainingSessionResponse,
    useListTrainingSessionResponses,
} from '../../api/generated/training-session-responses/training-session-responses';
import { useGetWorkspace } from '../../api/generated/workspaces/workspaces';
import { useAuth } from '../../auth/useAuth';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { FormModal } from '../../components/ui/FormModal';
import { Card } from '../../components/ui/Card';

const maxContentLength = 10_000;

function getSubmissionError(error: unknown) {
    if (isAxiosError<ValidationError>(error)) {
        switch (error.response?.status) {
            case 403: return 'No tienes permiso para enviar una respuesta.';
            case 404: return 'No se encontró la sesión en este workspace.';
            case 422: return error.response.data?.errors?.content?.[0] ?? 'Revisa el contenido de tu respuesta.';
        }
    }
    return 'No se pudo enviar la respuesta.';
}

function Responses({ workspaceId, sessionId, headingRef }: { workspaceId: number; sessionId: number; headingRef: RefObject<HTMLHeadingElement | null> }) {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const id = useId();
    const [open, setOpen] = useState(false);
    const [draft, setDraft] = useState('');
    const workspaceQuery = useGetWorkspace(workspaceId, { query: { retry: false } });
    const responsesQuery = useListTrainingSessionResponses(workspaceId, sessionId, { query: { retry: false } });
    const submitResponse = useCreateTrainingSessionResponse({
        mutation: {
            onSuccess: () => queryClient.invalidateQueries({
                queryKey: getListTrainingSessionResponsesQueryKey(workspaceId, sessionId),
                exact: true,
            }),
        },
    });

    if (responsesQuery.isError) {
        const status = isAxiosError(responsesQuery.error) ? responsesQuery.error.response?.status : undefined;
        return (
            <Alert variant="destructive">
                {status === 403
                    ? 'No tienes permiso para ver las respuestas.'
                    : status === 404
                        ? 'No se encontraron las respuestas de esta sesión.'
                        : 'No se pudieron cargar las respuestas.'}
            </Alert>
        );
    }

    if (workspaceQuery.isError) {
        return <Alert variant="destructive">No se pudieron verificar tus permisos en el workspace.</Alert>;
    }

    if (workspaceQuery.isPending || responsesQuery.isPending) {
        return <StateMessage pending>Cargando respuestas...</StateMessage>;
    }

    const responses = responsesQuery.data.data;
    const isStudent = workspaceQuery.data.data.role === 'student';
    const hasResponded = responses.some((response) => response.user_id === user?.id);
    const canRespond = Boolean(user && isStudent && !hasResponded && !submitResponse.isSuccess);
    const content = draft.trim();
    const validContent = content.length > 0 && content.length <= maxContentLength;

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!canRespond || !validContent || submitResponse.isPending) return;

        submitResponse.mutate({
            workspace: workspaceId,
            trainingSession: sessionId,
            data: { content },
        });
    }

    if (canRespond) {
        const error = submitResponse.isError ? getSubmissionError(submitResponse.error) : undefined;

        return (
            <>
                <Button onClick={() => setOpen(true)}>Redactar respuesta</Button>
                {open && <FormModal
                    title="Tu respuesta"
                    onSubmit={handleSubmit}
                    submitLabel="Enviar respuesta"
                    pendingLabel="Enviando respuesta..."
                    disabled={!validContent}
                    pending={submitResponse.isPending}
                    restoreFocusRef={headingRef}
                    onCancel={() => {
                        setDraft('');
                        submitResponse.reset();
                        setOpen(false);
                    }}
                >
                    <p id={`${id}-help`} className="text-sm text-muted">
                        Podrás consultar las demás respuestas después de enviar la tuya.
                    </p>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={id} className="text-sm font-medium">Tu respuesta</label>
                        <textarea
                            data-modal-focus
                            id={id}
                            value={draft}
                            onChange={(event) => {
                                setDraft(event.currentTarget.value);
                                if (submitResponse.isError) submitResponse.reset();
                            }}
                            rows={4}
                            required
                            maxLength={maxContentLength}
                            disabled={submitResponse.isPending}
                            aria-describedby={`${id}-help${error ? ` ${id}-error` : ''}`}
                            className="ui-field resize-y"
                        />
                    </div>
                    {error && <Alert id={`${id}-error`} variant="destructive">{error}</Alert>}
                </FormModal>}
            </>
        );
    }

    if (isStudent && !hasResponded && submitResponse.isSuccess) {
        return <p role="status" className="text-sm text-muted">Respuesta enviada.</p>;
    }

    if (responses.length === 0) {
        return <StateMessage>Todavía no hay respuestas.</StateMessage>;
    }

    return (
        <ul role="list" className="divide-y divide-border">
            {responses.map((response) => (
                <li key={response.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                    <p className="wrap-anywhere text-sm font-semibold">
                        {response.user?.name ?? `Usuario #${response.user_id}`}
                    </p>
                    <p className="wrap-anywhere whitespace-pre-wrap text-sm text-muted">{response.content}</p>
                </li>
            ))}
        </ul>
    );
}

export function WorkspaceTrainingSessionResponses({ workspaceId, sessionId }: { workspaceId: number; sessionId: number }) {
    const headingRef = useRef<HTMLHeadingElement>(null);

    return (
        <Card className="space-y-4">
            <h2 ref={headingRef} tabIndex={-1} className="text-lg font-semibold">Respuestas</h2>
            <Responses key={`${workspaceId}/${sessionId}`} workspaceId={workspaceId} sessionId={sessionId} headingRef={headingRef} />
        </Card>
    );
}
