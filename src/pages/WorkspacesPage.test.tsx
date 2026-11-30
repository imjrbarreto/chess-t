import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw/http';
import { afterEach, beforeEach, expect, test } from 'vitest';
import App from '../App';
import { setAccessToken } from '../auth/session';
import { server } from '../test/mocks/server';
import { renderWithProviders } from '../test/renderWithProviders';
import userEvent from '@testing-library/user-event';

const apiUrl = import.meta.env.VITE_API_URL;

beforeEach(() => {
    setAccessToken('test-token');

    server.use(
        http.get(`${apiUrl}/users/me`, () =>
            HttpResponse.json({
                data: {
                    id: 1,
                    name: 'Test User',
                    email: 'test@example.com',
                },
            }),
        ),
    );
});

afterEach(() => setAccessToken(null));

test('displays accessible classrooms and filters by each status', async () => {
    const user = userEvent.setup();
    server.use(
        http.get(`${apiUrl}/workspaces`, () =>
            HttpResponse.json({
                data: [
                    {
                        id: 1,
                        title: 'Road to GM',
                        status: 'active',
                        role: 'owner',
                    },
                    {
                        id: 2,
                        title: 'Advanced Group',
                        status: 'paused',
                        role: 'coach',
                    },
                ],
            }),
        ),
    );

    renderWithProviders(<App />, '/workspaces');

    expect(await screen.findByText('Road to GM'))
        .toBeInTheDocument();

    expect(screen.getByText('Advanced Group'))
        .toBeInTheDocument();
    
    expect(screen.getByText('Activa')).toBeInTheDocument();
    expect(screen.getByText('Pausada')).toBeInTheDocument();
    expect(screen.getByText('Propietario')).toBeInTheDocument();
    expect(screen.getByText('Entrenador')).toBeInTheDocument();

    const filter = screen.getByRole('combobox', { name: 'Filtrar aulas por estado' });
    expect(filter).toHaveValue('');
    await user.selectOptions(filter, screen.getByRole('option', { name: 'Activas' }));
    expect(screen.getByText('Road to GM')).toBeInTheDocument();
    expect(screen.queryByText('Advanced Group')).not.toBeInTheDocument();
    await user.selectOptions(filter, screen.getByRole('option', { name: 'Pausadas' }));
    expect(screen.getByText('Advanced Group')).toBeInTheDocument();
    expect(screen.queryByText('Road to GM')).not.toBeInTheDocument();
    await user.selectOptions(filter, screen.getByRole('option', { name: 'Archivadas' }));
    expect(screen.getByText('No hay aulas con el estado seleccionado.')).toBeInTheDocument();
    await user.selectOptions(filter, screen.getByRole('option', { name: 'Todas' }));
    expect(screen.getByText('Road to GM')).toBeInTheDocument();
    expect(screen.getByText('Advanced Group')).toBeInTheDocument();
});

test('displays an empty state when no workspaces exist', async () => {
    renderWithProviders(<App />, '/workspaces');

    expect(
        await screen.findByText('Todavía no tienes aulas.')
    ).toBeInTheDocument();
});

test('displays an error when workspaces cannot be loaded', async () => {
    server.use(
        http.get(`${apiUrl}/workspaces`, () =>
            new HttpResponse(null, { status: 500 }),
        ),
    );

    renderWithProviders(<App />, '/workspaces');

    expect(await screen.findByRole('alert'))
        .toHaveTextContent('No se pudieron cargar las aulas.');
});

test('displays a button to create a workspace', async () => {
    renderWithProviders(<App />, '/workspaces');

    expect(
        await screen.findByRole('button', {
            name: 'Crear aula',
        })
    ).toBeInTheDocument();
});

test('opens the workspace creation form', async () => {
    const user = userEvent.setup();

    renderWithProviders(<App />, '/workspaces');

    await user.click(
        await screen.findByRole('button', {
            name: 'Crear aula',
        })
    );

    expect(screen.getByLabelText('Nombre del aula'))
        .toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Guardar' }))
        .toBeInTheDocument();

    expect(screen.getByRole('button', { name: 'Cancelar' }))
        .toBeInTheDocument();
});

test('closes workspace creation with Cancel, Escape or the close button and restores focus', async () => {
    const user = userEvent.setup();
    renderWithProviders(<App />, '/workspaces');

    const trigger = await screen.findByRole('button', { name: 'Crear aula' });
    const closeActions = [
        () => user.keyboard('{Escape}'),
        () => user.click(screen.getByRole('button', { name: 'Cancelar' })),
        () => user.click(screen.getByRole('button', { name: 'Cerrar modal' })),
    ];

    for (const close of closeActions) {
        await user.click(trigger);
        expect(screen.getByRole('dialog', { name: 'Nueva aula' })).toBeInTheDocument();
        const field = screen.getByLabelText('Nombre del aula');
        expect(field).toHaveFocus();
        expect(field).toHaveValue('');
        await user.type(field, 'Borrador');
        await close();
        expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
        expect(trigger).toHaveFocus();
    }
});

test('creates a workspace and updates the workspace list', async () => {
    const user = userEvent.setup();

    const createdWorkspace = {
        id: 3,
        title: 'Road to GM',
        status: 'active',
        role: 'owner',
    };

    let created = false;

    server.use(
        http.get(`${apiUrl}/workspaces`, () =>
            HttpResponse.json({
                data: created ? [createdWorkspace] : [],
            }),
        ),

        http.post(`${apiUrl}/workspaces`, async ({ request }) => {
            expect(await request.json()).toEqual({
                title: 'Road to GM',
            });

            created = true;

            return HttpResponse.json(
                { data: createdWorkspace },
                { status: 201 },
            );
        }),
    );

    renderWithProviders(<App />, '/workspaces');

    await user.click(
        await screen.findByRole('button', {
            name: 'Crear aula',
        })
    );

    await user.type(
        screen.getByLabelText('Nombre del aula'),
        'Road to GM',
    );

    await user.click(
        screen.getByRole('button', { name: 'Guardar' })
    );

    expect(await screen.findByText('Road to GM'))
        .toBeInTheDocument();

    expect(screen.queryByLabelText('Nombre del aula'))
        .not.toBeInTheDocument();
});

test('displays an error when workspace creation fails', async () => {
    server.use(
        http.post(`${apiUrl}/workspaces`, () =>
            HttpResponse.json(
                { message: 'Validation failed.' },
                { status: 422 },
            ),
        ),
    );

    const user = userEvent.setup();

    renderWithProviders(<App />, '/workspaces');

    await user.click(
        await screen.findByRole('button', {
            name: 'Crear aula',
        })
    );

    await user.type(
        screen.getByLabelText('Nombre del aula'),
        'Road to GM',
    );

    await user.click(
        screen.getByRole('button', { name: 'Guardar' })
    );

    expect(await screen.findByRole('alert'))
        .toHaveTextContent('No se pudo crear el aula.');

    expect(screen.getByLabelText('Nombre del aula'))
        .toHaveValue('Road to GM');
});

test('navigates to the selected workspace details', async () => {
    const user = userEvent.setup();

    const workspace = {
        id: 1,
        title: 'Road to GM',
        status: 'active',
        role: 'owner',
    };

    server.use(
        http.get(`${apiUrl}/workspaces`, () =>
            HttpResponse.json({ data: [workspace] }),
        ),

        http.get(`${apiUrl}/workspaces/1`, () =>
            HttpResponse.json({ data: workspace }),
        ),
    );

    renderWithProviders(<App />, '/workspaces');

    await user.click(
        await screen.findByRole('link', { name: 'Road to GM' })
    );

    expect(await screen.findByRole('heading', {
        name: 'Road to GM',
        level: 1,
    })).toBeInTheDocument();
});

