import { BookOpen, MessagesSquare, UsersRound } from 'lucide-react';
import { Link, Navigate } from 'react-router';
import studyScreenshot from '../../docs/screenshots/study.png';
import { SessionStatus } from '../auth/SessionStatus';
import { useAuth } from '../auth/useAuth';
import { Brand } from '../components/Brand';

const features = [
    {
        title: 'Aulas',
        description: 'Organiza tus grupos de entrenamiento y gestiona sus miembros.',
        Icon: UsersRound,
    },
    {
        title: 'Estudios',
        description: 'Crea y comparte material de entrenamiento con partidas interactivas.',
        Icon: BookOpen,
    },
    {
        title: 'Aprendizaje compartido',
        description: 'Analiza posiciones e intercambia ideas con tus alumnos.',
        Icon: MessagesSquare,
    },
];

export function LandingPage() {
    const { user, isCheckingSession, sessionCheckFailed } = useAuth();

    if (isCheckingSession || sessionCheckFailed) {
        return (
            <main className="mx-auto max-w-md p-6">
                <SessionStatus />
            </main>
        );
    }

    if (user) return <Navigate to="/dashboard" replace />;

    return (
        <div className="mx-auto flex min-h-dvh w-full max-w-[96rem] flex-col px-5 sm:px-8 lg:px-10">
            <header className="border-b border-ink">
                <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3 py-4 sm:px-4 lg:px-6">
                    <Link to="/" className="inline-flex rounded-lg">
                        <Brand />
                    </Link>
                    <nav aria-label="Acceso a EloMetrics" className="flex flex-wrap items-center gap-3 sm:gap-4">
                        <Link to="/login" className="ui-button ui-button--secondary shadow-control hover:bg-paper">
                            Iniciar sesión
                        </Link>
                        <Link to="/register" className="ui-button ui-button--primary">
                            Registrarse
                        </Link>
                    </nav>
                </div>
            </header>

            <main className="flex-1 sm:px-4 lg:px-8">
                <section aria-labelledby="landing-title" className="grid items-center gap-9 py-10 sm:gap-12 sm:py-16 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-8 lg:py-18 xl:gap-12">
                    <div>
                        <h1 id="landing-title" className="text-[clamp(2.25rem,4.45vw,4.25rem)] leading-[1.04] font-bold tracking-tight">
                            <span className="block">Enseña ajedrez.</span>{' '}
                            <span className="block text-primary">Entrena mejor.</span>
                        </h1>
                        <p className="mt-5 max-w-lg text-lg leading-snug text-muted sm:text-xl xl:text-2xl">
                            Organiza tus aulas, crea estudios y comparte tus ideas con tus alumnos.
                        </p>
                        <Link to="/register" className="ui-button ui-button--primary mt-7 min-h-12 px-7 text-base sm:mt-9 sm:min-h-14 sm:px-9 sm:text-lg">
                            Empezar ahora
                        </Link>
                    </div>

                    <div className="relative isolate min-w-0">
                        <div aria-hidden="true" className="paper-grid pointer-events-none absolute -top-6 -right-3 -z-10 h-36 w-2/5 sm:-right-5 lg:-top-10 lg:-right-7 lg:h-52" />
                        <img
                            src={studyScreenshot}
                            alt="Visor de estudios de EloMetrics con tablero, lista de partidas, análisis de Stockfish y notación de jugadas"
                            width={1440}
                            height={950}
                            className="block h-auto w-full rounded-xl border border-ink bg-surface shadow-[5px_5px_0_var(--color-primary)] sm:shadow-[8px_8px_0_var(--color-primary)]"
                        />
                    </div>
                </section>

                <ul aria-label="Funcionalidades" role="list" className="grid gap-6 pt-6 pb-12 md:grid-cols-3 lg:gap-8 lg:px-4 lg:pt-12 lg:pb-18">
                    {features.map(({ title, description, Icon }) => (
                        <li key={title} className="flex items-start gap-4 md:flex-col xl:flex-row xl:gap-5">
                            <span className="grid size-12 shrink-0 place-items-center rounded-xl border border-primary/20 bg-rose-paper text-primary xl:size-15">
                                <Icon className="size-6 xl:size-8" aria-hidden="true" />
                            </span>
                            <div>
                                <h2 className="text-xl leading-tight font-bold tracking-tight xl:text-2xl">{title}</h2>
                                <p className="mt-1.5 leading-relaxed text-muted">{description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </main>
        </div>
    );
}
