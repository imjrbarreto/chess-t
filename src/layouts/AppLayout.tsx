import { useRef, useState } from 'react';
import { Link, NavLink, Outlet, useMatch } from 'react-router';
import { BookOpen, CalendarDays, ChevronDown, House, Layers, LogOut, Menu, UserRound } from 'lucide-react';
import { useAuth } from '../auth/useAuth';
import { Brand } from '../components/Brand';
import { Alert } from '../components/ui/Alert';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';

const navigation = [
    { to: '/dashboard', label: 'Inicio', Icon: House },
    { to: '/workspaces', label: 'Espacios', Icon: Layers },
    { to: '/training-sessions', label: 'Sesiones de entrenamiento', shortLabel: 'Sesiones', Icon: CalendarDays },
];

export function AppLayout() {
    const { user, logout, isLoggingOut, logoutFailed } = useAuth();
    const ownStudy = useMatch('/training-sessions/:id');
    const linkedStudy = useMatch('/workspaces/:workspaceId/training-sessions/:sessionId');
    const study = Boolean(ownStudy || linkedStudy);
    const [menuOpen, setMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const menuButton = useRef<HTMLButtonElement>(null);
    const main = useRef<HTMLElement>(null);
    const initials = user?.name.trim().split(/\s+/).slice(0, 2)
        .map(part => Array.from(part)[0]).join('').toLocaleUpperCase();

    function handleNavigate() {
        setMenuOpen(false);
        setUserMenuOpen(false);
        main.current?.focus();
    }

    return (
        <div
            className="flex min-h-dvh flex-col"
            onKeyDown={(event) => {
                if (event.key === 'Escape' && menuOpen) {
                    setMenuOpen(false);
                    menuButton.current?.focus();
                }
            }}
        >
            <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-surface focus:p-3">
                Saltar al contenido
            </a>

            <header className="flex items-center gap-3 border-b border-ink bg-surface px-4 py-3 lg:gap-0 lg:px-0 lg:py-0">
                <Button
                    ref={menuButton}
                    variant="secondary"
                    className="px-2.5 lg:hidden"
                    aria-label="Menú"
                    aria-controls={study ? "study-navigation" : "app-sidebar"}
                    aria-expanded={menuOpen}
                    onClick={() => {
                        setMenuOpen(!menuOpen);
                        setUserMenuOpen(false);
                    }}
                >
                    <Menu size={20} aria-hidden="true" />
                </Button>

                <Link to="/dashboard" className="shrink-0 lg:w-60 lg:border-r lg:border-ink lg:px-5 lg:py-4" onClick={handleNavigate}>
                    <Brand />
                </Link>

                <nav aria-label="Navegación superior" className="hidden items-center gap-2 px-5 lg:flex">
                    {navigation.map(({ to, label, shortLabel, Icon }) => (
                        <NavLink key={to} to={to} className="ui-nav-link" onClick={handleNavigate}>
                            <Icon size={18} aria-hidden="true" />
                            {shortLabel ?? label}
                        </NavLink>
                    ))}
                </nav>

                <div className="ml-auto lg:pr-6">
                    <Dropdown
                        id="user-menu"
                        label="Menú de usuario"
                        trigger={
                            <>
                                <span className="font-mono font-semibold">{initials || <UserRound size={18} aria-hidden="true" />}</span>
                                <ChevronDown size={15} aria-hidden="true" />
                            </>
                        }
                        open={userMenuOpen}
                        onOpenChange={(open) => {
                            setUserMenuOpen(open);
                            if (open) setMenuOpen(false);
                        }}
                    >
                        <p className="mb-3 border-b border-border pb-3 text-sm font-bold wrap-anywhere">{user?.name}</p>
                        <Button variant="secondary" className="w-full" onClick={logout} disabled={isLoggingOut}>
                            <LogOut size={16} aria-hidden="true" />
                            {isLoggingOut ? 'Cerrando sesión…' : 'Cerrar sesión'}
                        </Button>
                    </Dropdown>
                </div>
            </header>

            {study && (
                <nav id="study-navigation" aria-label="Navegación de estudio" hidden={!menuOpen} className="border-b border-ink bg-surface p-3 lg:hidden">
                    {navigation.map(({ to, label, shortLabel, Icon }) => (
                        <NavLink key={to} to={to} className="ui-nav-link" onClick={handleNavigate}>
                            <Icon size={18} aria-hidden="true" />
                            {shortLabel ?? label}
                        </NavLink>
                    ))}
                </nav>
            )}

            <div className="flex flex-1 flex-col lg:flex-row">
                {!study && <aside
                    id="app-sidebar"
                    className={`${menuOpen ? 'block' : 'hidden'} relative border-b border-ink bg-surface/45 p-4 lg:block lg:w-60 lg:shrink-0 lg:border-r lg:border-b-0`}
                >
                    <div aria-hidden="true" className="paper-grid pointer-events-none absolute inset-x-0 bottom-0 hidden h-48 [mask-image:linear-gradient(transparent,black)] lg:block" />
                    <div className="mb-5 flex items-center gap-3 rounded-xl border border-ink bg-surface p-3">
                        <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-rose-paper text-primary">
                            <BookOpen size={21} aria-hidden="true" />
                        </span>
                        <div className="min-w-0">
                            <p className="font-mono text-xs text-muted">Mi cuaderno</p>
                            <p className="font-bold wrap-anywhere">{user?.name}</p>
                        </div>
                    </div>
                    <nav aria-label="Navegación principal" className="relative grid gap-1">
                        {navigation.map(({ to, label, Icon }) => (
                            <NavLink key={to} to={to} className="ui-nav-link" onClick={handleNavigate}>
                                <Icon size={19} className="shrink-0" aria-hidden="true" />
                                {label}
                            </NavLink>
                        ))}
                    </nav>
                </aside>}

                <main id="contenido" ref={main} tabIndex={-1} className={study ? "min-w-0 flex-1 px-3 py-3 sm:px-5" : "min-w-0 flex-1 px-4 py-6 sm:p-7 xl:p-9"}>
                    {logoutFailed && (
                        <Alert className="mb-4" variant="destructive">
                            No se pudo cerrar la sesión. Inténtalo de nuevo.
                        </Alert>
                    )}
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
