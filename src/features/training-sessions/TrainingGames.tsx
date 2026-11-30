import { StateMessage } from '../../components/ui/StateMessage';
import { useId, useMemo, useState } from 'react';
import { ChessKnight, ChevronDown, FileCode, Plus, Trash2 } from 'lucide-react';
import type { ReactNode, SubmitEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import type { TrainingGame, ValidationError } from '../../api/generated/models';
import { useCreateTrainingGame, useDeleteTrainingGame } from '../../api/generated/training-games/training-games';
import { getGetTrainingSessionQueryKey } from '../../api/generated/training-sessions/training-sessions';
import { ChessGameViewer } from '../../components/ChessGameViewer';
import { Alert } from '../../components/ui/Alert';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { ActionMenu } from '../../components/ui/ActionMenu';
import { Modal } from '../../components/ui/Modal';

const maxPgnLength = 50_000;

function playerNames(pgn: string) {
    const names: Partial<Record<'White' | 'Black', string>> = {};
    for (const match of pgn.matchAll(/^\s*\[(White|Black)\s+"((?:[^"\\]|\\.)*)"\s*\]/gm)) {
        const name = match[2].replace(/\\(["\\])/g, '$1').trim();
        if (name && name !== '?' && name !== '-') names[match[1] as 'White' | 'Black'] = name;
    }
    return [names.White, names.Black].filter(Boolean).join(' · ');
}

export function TrainingGames({
    games = [],
    children,
    allowEngine = false,
    onDelete,
    mutationPending,
}: {
    games?: TrainingGame[];
    children?: ReactNode;
    allowEngine?: boolean;
    onDelete?: (game: TrainingGame, number: number) => void;
    mutationPending?: boolean;
}) {
    const listId = useId();
    const [expanded, setExpanded] = useState(false);
    const [selectedId, setSelectedId] = useState<number>();
    const [original, setOriginal] = useState<{ title: string; pgn: string }>();
    const entries = useMemo(() => games.map((game, index) => ({
        game, title: `Partida ${index + 1}`, players: playerNames(game.pgn),
    })), [games]);
    const selected = entries.find(({ game }) => game.id === selectedId) ?? entries[0];

    return (
        <div className="study-layout">
            <Card className="flex min-w-0 flex-col gap-3 p-3! xl:p-4!">
                <div className="flex flex-wrap items-center justify-between gap-2 lg:block">
                    <h2 className="panel-title lg:text-lg xl:text-xl">
                        <ChessKnight size={20} className="shrink-0 text-primary" aria-hidden="true" />
                        Partidas ({entries.length})
                    </h2>
                    {selected && (
                        <Button variant="secondary" className="min-w-0 justify-between text-left lg:hidden" aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded(!expanded)}>
                            <span className="wrap-anywhere">{selected.title}</span>
                            <ChevronDown size={16} className="shrink-0" aria-hidden="true" />
                        </Button>
                    )}
                </div>
                {selected ? (
                    <ul id={listId} role="list" aria-label="Partidas de la sesión" className={`${expanded ? 'block' : 'hidden'} study-game-list min-w-0 space-y-2 overflow-y-auto overscroll-y-contain p-1 lg:block`}>
                        {entries.map(({ game, title, players }, index) => {
                            const active = selected.game.id === game.id;
                            return (
                                <li key={game.id} className={`relative rounded-lg border ${active ? 'border-primary bg-rose-paper' : 'border-border bg-background'}`}>
                                    <button
                                        type="button"
                                        className="flex min-h-12 w-full items-start rounded-lg py-2.5 pr-13 pl-3 text-left hover:text-primary"
                                        aria-label={players ? `${title} ${players}` : title}
                                        aria-current={active ? 'true' : undefined}
                                        onClick={() => setSelectedId(game.id)}
                                    >
                                        <span className="min-w-0 wrap-anywhere">
                                            <span className="block text-sm font-bold">{title}</span>
                                            {players && <span className="block text-xs text-muted">{players}</span>}
                                        </span>
                                    </button>
                                    <ActionMenu inline label={`Acciones de ${title.toLowerCase()}`} actions={[
                                        { label: 'Ver PGN original', Icon: FileCode, run: () => setOriginal({ title, pgn: game.pgn }) },
                                        ...(onDelete ? [{ label: `Eliminar partida ${index + 1}`, Icon: Trash2, destructive: true, disabled: mutationPending, run: () => onDelete(game, index + 1) }] : []),
                                    ]} />
                                </li>
                            );
                        })}
                    </ul>
                ) : <StateMessage>Todavía no hay partidas.</StateMessage>}
                {children}
            </Card>

            {selected && <ChessGameViewer key={selected.game.id} pgn={selected.game.pgn} allowEngine={allowEngine} study />}
            {original && (
                <Modal title={`PGN original · ${original.title}`} onClose={() => setOriginal(undefined)}>
                    <pre tabIndex={0} className="max-h-[55dvh] overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-sm wrap-anywhere whitespace-pre-wrap">{original.pgn}</pre>
                </Modal>
            )}
        </div>
    );
}

export function EditableTrainingGames({ sessionId, games }: { sessionId: number; games?: TrainingGame[] }) {
    const queryClient = useQueryClient();
    const inputId = useId();
    const [addOpen, setAddOpen] = useState(false);
    const [pgn, setPgn] = useState('');
    const [validationError, setValidationError] = useState<string>();
    const [gameToDelete, setGameToDelete] = useState<{ id: number; number: number }>();

    async function invalidateDetails() {
        const ownDetail = getGetTrainingSessionQueryKey(sessionId)[0];
        const linkedDetail = new RegExp(`^/workspaces/\\d+/training-sessions/${sessionId}$`);
        await queryClient.invalidateQueries({
            predicate: ({ queryKey: [url, ...rest] }) =>
                rest.length === 0 && typeof url === 'string' && (url === ownDetail || linkedDetail.test(url)),
        });
    }

    const createGame = useCreateTrainingGame({ mutation: { onSuccess: invalidateDetails } });
    const deleteGame = useDeleteTrainingGame({ mutation: { onSuccess: invalidateDetails } });
    const isPending = createGame.isPending || deleteGame.isPending;
    const response = isAxiosError<ValidationError>(createGame.error) ? createGame.error.response : undefined;
    const pgnError = validationError ?? (response?.status === 422
        ? response.data?.errors?.pgn?.[0] ?? 'Revisa el PGN de la partida.'
        : undefined);

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isPending) return;

        if (!pgn.trim()) {
            setValidationError('Introduce el PGN de la partida.');
            return;
        }

        if (pgn.length > maxPgnLength) {
            setValidationError('El PGN debe tener como máximo 50.000 caracteres.');
            return;
        }

        createGame.mutate({ trainingSession: sessionId, data: { pgn } }, {
            onSuccess: () => {
                setPgn('');
                setAddOpen(false);
            },
        });
    }

    return (
        <>
            <TrainingGames games={games} allowEngine mutationPending={isPending} onDelete={(game, number) => setGameToDelete({ id: game.id, number })}>
                <Button className="mt-auto w-full" onClick={() => setAddOpen(true)} disabled={deleteGame.isPending}>
                    <Plus size={18} aria-hidden="true" /> Añadir partida
                </Button>
            </TrainingGames>
            {addOpen && (
                <Modal title="Añadir partida" pending={createGame.isPending} onClose={() => {
                    setPgn('');
                    setValidationError(undefined);
                    createGame.reset();
                    setAddOpen(false);
                }}>
                    <form className="grid gap-3" onSubmit={handleSubmit}>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor={inputId} className="text-sm font-medium">PGN</label>
                            <textarea
                                data-modal-focus
                                id={inputId}
                                name="pgn"
                                rows={5}
                                value={pgn}
                                disabled={isPending}
                                aria-invalid={Boolean(pgnError)}
                                aria-describedby={pgnError ? `${inputId}-error` : undefined}
                                className="ui-field resize-y"
                                onChange={(event) => {
                                    setPgn(event.target.value);
                                    setValidationError(undefined);
                                    if (createGame.isError) createGame.reset();
                                }}
                            />
                            {pgnError && (
                                <p id={`${inputId}-error`} role="alert" className="text-sm text-destructive">{pgnError}</p>
                            )}
                        </div>

                        {createGame.isError && response?.status !== 422 && (
                            <Alert variant="destructive">
                                {response?.status === 403
                                    ? 'No tienes permiso para añadir partidas a esta sesión.'
                                    : 'No se pudo añadir la partida.'}
                            </Alert>
                        )}

                        <Button type="submit" className="@min-[22rem]:justify-self-end" disabled={isPending}>
                            {createGame.isPending ? 'Añadiendo partida...' : 'Añadir partida'}
                        </Button>
                    </form>
                </Modal>
            )}

            {gameToDelete && (
                <ConfirmDialog
                    title="Eliminar partida"
                    description={`Se eliminará la partida ${gameToDelete.number} de la sesión.`}
                    isPending={deleteGame.isPending}
                    error={deleteGame.isError ? 'No se pudo eliminar la partida.' : undefined}
                    onConfirm={() => {
                        if (isPending) return;
                        deleteGame.mutate({ trainingSession: sessionId, game: gameToDelete.id }, {
                            onSuccess: () => setGameToDelete(undefined),
                        });
                    }}
                    onCancel={() => {
                        deleteGame.reset();
                        setGameToDelete(undefined);
                    }}
                />
            )}
        </>
    );
}
