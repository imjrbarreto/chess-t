import type { SubmitEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useCreateWorkspace, getListWorkspacesQueryKey } from '../../api/generated/workspaces/workspaces';
import { FormModal } from '../../components/ui/FormModal';
import { Input } from '../../components/ui/Input';
import { Alert } from '../../components/ui/Alert';

interface CreateWorkspaceFormProps {
    onCancel: () => void;
}

export function CreateWorkspaceForm({
    onCancel,
}: CreateWorkspaceFormProps) {
    const queryClient = useQueryClient();
    const createWorkspace = useCreateWorkspace({
        mutation: {
            onSuccess: async () => {
                await queryClient.invalidateQueries({
                    queryKey: getListWorkspacesQueryKey(),
                });
            },
        },
    });

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);

        createWorkspace.mutate(
            {
                data: {
                    title: String(formData.get('title')),
                },
            },
            {
                onSuccess: onCancel,
            },
        );
    }

    return (
        <FormModal title="Nuevo workspace" pending={createWorkspace.isPending} onSubmit={handleSubmit} onCancel={onCancel}>
            <Input
                id="title"
                name="title"
                data-modal-focus
                label="Nombre del workspace"
                required
                maxLength={255}
                disabled={createWorkspace.isPending}
            />
            {createWorkspace.isError && (
                <Alert variant="destructive">
                    No se pudo crear el workspace.
                </Alert>
            )}
        </FormModal>
    );
}
