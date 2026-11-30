import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw/http';
import { afterEach, expect, test } from 'vitest';
import App from '../App';
import type { TrainingSession } from '../api/generated/models';
import {
    getGetTrainingSessionQueryKey,
    getListTrainingSessionsQueryKey,
} from '../api/generated/training-sessions/training-sessions';
import { setAccessToken } from '../auth/session';
import { server } from '../test/mocks/server';
import { renderWithProviders } from '../test/renderWithProviders';

const api = import.meta.env.VITE_API_URL;
const sessionsUrl = `${api}/training-sessions`;
const session = {
    id: 7,
    user_id: 1,
    title: 'Finales de torre',
    category: 'endgame',
    description: 'Practicar posiciones de Lucena.',
    resource: 'https://example.com/finales',
} satisfies TrainingSession;

afterEach(() => setAccessToken(null));

function renderPage(path = '/training-sessions') {
    setAccessToken('test-token');
    server.use(
        http.get(`${api}/users/me`, () => HttpResponse.json({
            data: { id: 1, name: 'Ana', email: 'ana@example.com' },
        })),
        http.get(sessionsUrl, () => HttpResponse.json({ data: [session] })),
        http.get(`${sessionsUrl}/7`, () => HttpResponse.json({ data: session })),
    );

    return { user: userEvent.setup(), ...renderWithProviders(<App />, path) };
}

test('opens own sessions from the sidebar and navigates to the detail', async () => {
    const { user } = renderPage('/dashboard');
    const sidebar = await screen.findByRole('navigation', { name: 'Navegación principal' });
    const link = within(sidebar).getByRole('link', { name: 'Estudios' });
    await user.click(link);
    expect(link).toHaveAttribute('aria-current', 'page');
    const cardLink = await screen.findByRole('link', { name: session.title });
    expect(cardLink.closest('h2')?.parentElement).toHaveTextContent('Finales');

    await user.click(cardLink);
    expect(await screen.findByRole('heading', { name: session.title, level: 1 })).toBeInTheDocument();
    expect(screen.getByText(session.description)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir recurso original' })).toHaveAttribute('href', session.resource);
    expect(sidebar).not.toBeInTheDocument();
    expect(within(screen.getByRole('navigation', { name: 'Navegación superior' })).getByRole('link', { name: 'Estudios' })).toHaveAttribute('aria-current', 'page');
});

test('combines title and category filters on the own studies list', async () => {
    const { user } = renderPage();
    const related = { ...session, id: 8, title: 'Ataque con torre', category: 'tactics' };
    const other = { ...session, id: 9, title: 'Finales de peones' };
    server.use(http.get(sessionsUrl, () => HttpResponse.json({ data: [session, related, other] })));

    const search = await screen.findByRole('searchbox', { name: 'Buscar estudios' });
    const category = screen.getByRole('combobox', { name: 'Categoría' });
    const all = within(category).getByRole('option', { name: 'Todas las categorías' });
    expect(category).toHaveValue('');
    expect(screen.getByRole('link', { name: other.title })).toBeInTheDocument();

    await user.type(search, ' TORRE ');
    expect(screen.getByRole('link', { name: session.title })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: related.title })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: other.title })).not.toBeInTheDocument();

    await user.selectOptions(category, 'tactics');
    expect(screen.getByRole('link', { name: related.title })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: session.title })).not.toBeInTheDocument();

    await user.clear(search);
    await user.type(search, 'peones');
    expect(screen.getByText('No hay estudios que coincidan con los filtros.')).toBeInTheDocument();
    await user.selectOptions(category, all);
    expect(screen.getByRole('link', { name: other.title })).toBeInTheDocument();
});

test('shows loading and an empty session list', async () => {
    let finishRequest!: () => void;
    const pending = new Promise<void>((resolve) => { finishRequest = resolve; });
    renderPage();
    server.use(http.get(sessionsUrl, async () => {
        await pending;
        return HttpResponse.json({ data: [] });
    }));

    try {
        expect(await screen.findByText('Cargando estudios...')).toBeInTheDocument();
    } finally {
        finishRequest();
    }

    expect(await screen.findByText('Todavía no tienes estudios.')).toBeInTheDocument();
});

test('shows a session list error and a forbidden detail error', async () => {
    const { user } = renderPage('/training-sessions/7');
    server.use(
        http.get(`${sessionsUrl}/7`, () => new HttpResponse(null, { status: 403 })),
        http.get(sessionsUrl, () => new HttpResponse(null, { status: 500 })),
    );

    expect(await screen.findByRole('alert')).toHaveTextContent('No tienes permiso para ver este estudio.');
    await user.click(screen.getByRole('link', { name: 'Volver a estudios' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudieron cargar los estudios.');
});

test('creates a session using the OpenAPI categories and refreshes the list', async () => {
    const { user } = renderPage();
    const sessions: TrainingSession[] = [session];
    let submitted: unknown;
    server.use(
        http.get(sessionsUrl, () => HttpResponse.json({ data: sessions })),
        http.post(sessionsUrl, async ({ request }) => {
            submitted = await request.json();
            const created = { ...session, ...submitted as Partial<TrainingSession>, id: 8 };
            sessions.push(created);
            return HttpResponse.json({ data: created }, { status: 201 });
        }),
    );

    await user.click(await screen.findByRole('button', { name: 'Crear estudio' }));
    const form = within(screen.getByRole('dialog', { name: 'Nuevo estudio' }));
    const category = form.getByLabelText('Categoría');
    expect(within(category).getAllByRole('option').slice(1).map((option) => option.getAttribute('value')))
        .toEqual(['opening', 'middlegame', 'endgame', 'tactics', 'strategy']);
    await user.type(form.getByLabelText('Título'), 'Apertura italiana');
    await user.selectOptions(category, 'opening');
    await user.type(form.getByLabelText('Descripción'), 'Revisar la línea principal.');
    await user.type(form.getByLabelText('Recurso'), 'https://example.com/italiana');
    await user.click(form.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByRole('link', { name: 'Apertura italiana' })).toBeInTheDocument();
    expect(submitted).toEqual({
        title: 'Apertura italiana',
        category: 'opening',
        description: 'Revisar la línea principal.',
        resource: 'https://example.com/italiana',
    });
});

test('validates required fields and displays server field errors without losing the form', async () => {
    const { user } = renderPage();
    let requests = 0;
    server.use(http.post(sessionsUrl, () => {
        requests++;
        return HttpResponse.json({
            message: 'Validation failed.',
            errors: { resource: ['El recurso no es válido.'] },
        }, { status: 422 });
    }));

    await user.click(await screen.findByRole('button', { name: 'Crear estudio' }));
    const form = within(screen.getByRole('dialog', { name: 'Nuevo estudio' }));
    const title = form.getByLabelText('Título');
    const resource = form.getByLabelText('Recurso');
    const submit = form.getByRole('button', { name: 'Guardar' });
    expect(title).toBeRequired();
    expect(form.getByLabelText('Categoría')).toBeRequired();
    await user.click(submit);
    expect(requests).toBe(0);
    await user.type(title, 'Táctica');
    await user.selectOptions(form.getByLabelText('Categoría'), 'tactics');
    await user.type(resource, 'no-es-url');
    await user.click(submit);
    expect(resource).toBeInvalid();
    expect(requests).toBe(0);
    await user.clear(resource);
    await user.type(resource, 'https://example.com');
    await user.click(submit);

    expect(await screen.findByText('El recurso no es válido.')).toBeInTheDocument();
    expect(resource).toHaveAccessibleDescription('El recurso no es válido.');
    expect(title).toHaveValue('Táctica');
    expect(requests).toBe(1);
});

test('updates the session and clears optional fields in both detail and list cache', async () => {
    const { user, queryClient } = renderPage('/training-sessions/7');
    let stored: TrainingSession = session;
    let submitted: unknown;
    queryClient.setQueryData(getListTrainingSessionsQueryKey(), { data: [session] });
    server.use(
        http.get(`${sessionsUrl}/7`, () => HttpResponse.json({ data: stored })),
        http.get(sessionsUrl, () => HttpResponse.json({ data: [stored] })),
        http.patch(`${sessionsUrl}/7`, async ({ request }) => {
            submitted = await request.json();
            stored = { ...stored, ...submitted as Partial<TrainingSession> };
            return HttpResponse.json({ data: stored });
        }),
    );

    await user.click(await screen.findByRole('button', { name: 'Acciones del estudio' }));
    await user.click(screen.getByRole('button', { name: 'Editar estudio' }));
    const title = screen.getByLabelText('Título');
    expect(title).toHaveValue(session.title);
    await user.clear(title);
    await user.type(title, 'Finales prácticos');
    await user.clear(screen.getByLabelText('Descripción'));
    await user.clear(screen.getByLabelText('Recurso'));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByRole('heading', { name: 'Finales prácticos', level: 1 })).toBeInTheDocument();
    expect(submitted).toEqual({ title: 'Finales prácticos', category: 'endgame', description: null, resource: null });
    expect(screen.queryByText(session.description)).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Abrir recurso original' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: 'Volver a estudios' }));
    expect(await screen.findByRole('link', { name: 'Finales prácticos' })).toBeInTheDocument();
});

test('confirms before deleting and removes the detail from the cache', async () => {
    const { user, queryClient } = renderPage('/training-sessions/7');
    let requests = 0;
    server.use(
        http.get(sessionsUrl, () => HttpResponse.json({ data: requests ? [] : [session] })),
        http.delete(`${sessionsUrl}/7`, () => {
            requests++;
            return new HttpResponse(null, { status: 204 });
        }),
    );

    const trigger = await screen.findByRole('button', { name: 'Acciones del estudio' });
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Eliminar estudio' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Cancelar' }));
    expect(requests).toBe(0);
    await user.click(trigger);
    await user.click(screen.getByRole('button', { name: 'Eliminar estudio' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Confirmar eliminación' }));

    expect(await screen.findByText('Todavía no tienes estudios.')).toBeInTheDocument();
    expect(requests).toBe(1);
    expect(queryClient.getQueryState(getGetTrainingSessionQueryKey(7))).toBeUndefined();
});

test('shows the API deletion conflict and keeps the session available', async () => {
    const { user } = renderPage('/training-sessions/7');
    server.use(http.delete(`${sessionsUrl}/7`, () => new HttpResponse(null, { status: 409 })));
    await user.click(await screen.findByRole('button', { name: 'Acciones del estudio' }));
    await user.click(screen.getByRole('button', { name: 'Eliminar estudio' }));
    const dialog = within(screen.getByRole('dialog'));
    await user.click(dialog.getByRole('button', { name: 'Confirmar eliminación' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent('El estudio está vinculado a un aula o tiene respuestas.');
    expect(screen.getByRole('heading', { name: session.title, level: 1 })).toBeInTheDocument();
});
