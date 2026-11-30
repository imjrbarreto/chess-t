import type { Workspace } from '../../api/generated/models';
import { FormModal } from '../../components/ui/FormModal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { workspaceStatuses } from './workspaceLabels';
import type { SubmitEvent } from 'react';
import type { WorkspaceStatus } from '../../api/generated/models';
import { useQueryClient } from '@tanstack/react-query';
import {useUpdateWorkspace, getGetWorkspaceQueryKey, getListWorkspacesQueryKey } from '../../api/generated/workspaces/workspaces';
import { Alert } from '../../components/ui/Alert';

interface EditWorkspaceFormProps {
    workspace: Workspace;
    onCancel: () => void;
}

export function EditWorkspaceForm({
    workspace,
    onCancel,
}: EditWorkspaceFormProps) {
    const queryClient = useQueryClient();
    const updateWorkspace = useUpdateWorkspace({
        mutation: {
            onSuccess: async () => {
                await Promise.all([
                    queryClient.invalidateQueries({
                        queryKey: getGetWorkspaceQueryKey(workspace.id),
                    }),
                    queryClient.invalidateQueries({
                        queryKey: getListWorkspacesQueryKey(),
                    }),
                ]);
            },
        },
    });

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        updateWorkspace.mutate(
            {
                workspace: workspace.id,
                data: {
                    title: String(formData.get('title')),
                    status: formData.get('status') as WorkspaceStatus,
                },
            },
            {
                onSuccess: onCancel,
            },
        );
    }
    return (
        <FormModal title="Editar workspace" pending={updateWorkspace.isPending} onSubmit={handleSubmit} onCancel={onCancel}>
            <div className="grid gap-4 @min-[34rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Input
                    id="title"
                    name="title"
                    data-modal-focus
                    label="Nombre del workspace"
                    defaultValue={workspace.title}
                    required
                    maxLength={255}
                    disabled={updateWorkspace.isPending}
                />

                <Select
                    id="status"
                    name="status"
                    label="Estado"
                    defaultValue={workspace.status}
                    disabled={updateWorkspace.isPending}
                    required
                >
                    {Object.entries(workspaceStatuses).map(([value, status]) => (
                        <option key={value} value={value}>
                            {status.label}
                        </option>
                    ))}
                </Select>
            </div>

            {updateWorkspace.isError && (
                <Alert variant="destructive">
                    No se pudo actualizar el workspace.
                </Alert>
            )}
        </FormModal>
    );
}
