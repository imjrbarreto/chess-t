import { useId, useState } from 'react';
import type { RefObject, SubmitEvent } from 'react';
import { isAxiosError } from 'axios';
import { TrainingCategory } from '../../api/generated/models';
import type { TrainingSession, TrainingSessionInput, ValidationError } from '../../api/generated/models';
import { Alert } from '../../components/ui/Alert';
import { FormModal } from '../../components/ui/FormModal';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { trainingCategoryLabels } from './trainingSessionLabels';

interface TrainingSessionFormProps {
    session?: TrainingSession;
    restoreFocusRef?: RefObject<HTMLElement | null>;
    onSave: (data: TrainingSessionInput) => void;
    onCancel: () => void;
    isPending: boolean;
    error: unknown;
}

const categories = Object.values(TrainingCategory);

export function TrainingSessionForm({ session, onSave, onCancel, isPending, error, restoreFocusRef }: TrainingSessionFormProps) {
    const id = useId();
    const [titleRequired, setTitleRequired] = useState(false);
    const response = isAxiosError<ValidationError>(error) ? error.response : undefined;
    const fields = response?.status === 422 ? response.data?.errors : undefined;
    const titleError = titleRequired ? 'Introduce un título.' : fields?.title?.[0];
    const categoryError = fields?.category?.[0];
    const descriptionError = fields?.description?.[0];

    function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const title = String(data.get('title')).trim();
        const category = data.get('category');
        const selectedCategory = categories.find((value) => value === category);

        setTitleRequired(!title);
        if (!title || !selectedCategory) return;

        onSave({
            title,
            category: selectedCategory,
            description: String(data.get('description')).trim() || null,
            resource: String(data.get('resource')).trim() || null,
        });
    }

    return (
        <FormModal title={session ? 'Editar estudio' : 'Nuevo estudio'} pending={isPending} onSubmit={handleSubmit} onCancel={onCancel} restoreFocusRef={restoreFocusRef}>
            <div className="grid gap-4 @min-[34rem]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                <Input
                    id={`${id}-title`}
                    name="title"
                    data-modal-focus
                    label="Título"
                    defaultValue={session?.title}
                    maxLength={255}
                    required
                    disabled={isPending}
                    error={titleError}
                    onChange={() => setTitleRequired(false)}
                />
                <div>
                    <Select
                        id={`${id}-category`}
                        name="category"
                        label="Categoría"
                        defaultValue={session?.category ?? ''}
                        required
                        disabled={isPending}
                        aria-invalid={Boolean(categoryError)}
                        aria-describedby={categoryError ? `${id}-category-error` : undefined}
                    >
                        <option value="" disabled>Selecciona una categoría</option>
                        {categories.map((value) => (
                            <option key={value} value={value}>{trainingCategoryLabels[value]}</option>
                        ))}
                    </Select>
                    {categoryError && (
                        <p id={`${id}-category-error`} className="mt-1.5 text-sm text-destructive">{categoryError}</p>
                    )}
                </div>
            </div>

            <div className="flex flex-col gap-1.5">
                <label htmlFor={`${id}-description`} className="text-sm font-medium">Descripción</label>
                <textarea
                    id={`${id}-description`}
                    name="description"
                    defaultValue={session?.description ?? ''}
                    maxLength={255}
                    rows={3}
                    disabled={isPending}
                    aria-invalid={Boolean(descriptionError)}
                    aria-describedby={descriptionError ? `${id}-description-error` : undefined}
                    className="w-full resize-y rounded-lg border border-border bg-surface px-3 py-2 outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-destructive"
                />
                {descriptionError && (
                    <p id={`${id}-description-error`} className="text-sm text-destructive">{descriptionError}</p>
                )}
            </div>

            <Input
                id={`${id}-resource`}
                name="resource"
                label="Recurso"
                type="url"
                maxLength={255}
                defaultValue={session?.resource ?? ''}
                disabled={isPending}
                error={fields?.resource?.[0]}
            />

            {Boolean(error) && (
                <Alert variant="destructive">
                    {response?.status === 422
                        ? 'Revisa los campos del estudio.'
                        : response?.status === 403
                            ? 'No tienes permiso para modificar este estudio.'
                            : 'No se pudo guardar el estudio.'}
                </Alert>
            )}
        </FormModal>
    );
}
