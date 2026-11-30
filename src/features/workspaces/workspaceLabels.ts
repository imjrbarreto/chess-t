import type { WorkspaceRole, WorkspaceStatus } from '../../api/generated/models';

export const workspaceStatuses = {
    active: { label: 'Activa', filterLabel: 'Activas', variant: 'success' },
    paused: { label: 'Pausada', filterLabel: 'Pausadas', variant: 'warning' },
    archived: { label: 'Archivada', filterLabel: 'Archivadas', variant: 'default' },
} as const satisfies Record<WorkspaceStatus, {
    label: string;
    filterLabel: string;
    variant: string;
}>;

export const workspaceRoles: Record<WorkspaceRole, string> = {
    owner: 'Propietario',
    coach: 'Entrenador',
    student: 'Estudiante',
    viewer: 'Observador',
};

export const workspaceRoleVariants = {
    owner: 'primary',
    coach: 'success',
    student: 'warning',
    viewer: 'default',
} as const satisfies Record<WorkspaceRole, string>;