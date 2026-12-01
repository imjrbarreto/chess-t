import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, expect, test } from 'vitest';
import App from '../App';
import { setAccessToken } from '../auth/session';
import { server } from '../test/mocks/server';
import { renderWithProviders } from '../test/renderWithProviders';

const sessionUrl = `${import.meta.env.VITE_API_URL}/users/me`;
const landingTitle = 'Enseña ajedrez. Entrena mejor.';

afterEach(() => {
    setAccessToken(null);
});

test('shows the public landing page to a visitor without a session', () => {
    renderWithProviders(<App />);

    expect(screen.getByRole('heading', { level: 1, name: landingTitle })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /Visor de estudios de EloMetrics/ })).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 }).map(heading => heading.textContent))
        .toEqual(['Aulas', 'Estudios', 'Aprendizaje compartido']);
});

test.each([
    ['Iniciar sesión', '/login', 'Iniciar sesión'],
    ['Registrarse', '/register', 'Crear cuenta'],
    ['Empezar ahora', '/register', 'Crear cuenta'],
])('navigates from %s to %s', async (label, path, title) => {
    const visitor = userEvent.setup();
    renderWithProviders(<App />);

    const link = screen.getByRole('link', { name: label });
    expect(link).toHaveAttribute('href', path);
    await visitor.click(link);

    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument();
});

test('checks an existing session before redirecting to the dashboard', async () => {
    setAccessToken('test-token');
    server.use(http.get(sessionUrl, () => HttpResponse.json({
        data: { id: 1, name: 'Ana', email: 'ana@example.com' },
    })));

    renderWithProviders(<App />);

    expect(screen.getByText('Comprobando la sesión…')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: landingTitle })).not.toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: 'Hola, Ana' })).toBeInTheDocument();
});

test('shows the landing page when the API rejects an expired session', async () => {
    setAccessToken('expired-token');
    server.use(http.get(sessionUrl, () => new HttpResponse(null, { status: 401 })));

    renderWithProviders(<App />);

    expect(await screen.findByRole('heading', { name: landingTitle })).toBeInTheDocument();
});
