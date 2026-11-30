import { useId } from 'react';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { trainingCategoryLabels } from './trainingSessionLabels';

interface TrainingSessionFiltersProps {
    search: string;
    category: string;
    onSearchChange: (value: string) => void;
    onCategoryChange: (value: string) => void;
}

export function TrainingSessionFilters({
    search,
    category,
    onSearchChange,
    onCategoryChange,
}: TrainingSessionFiltersProps) {
    const id = useId();

    return (
        <>
            <Input
                id={`${id}-search`}
                label="Buscar estudios"
                type="search"
                placeholder="Título del estudio"
                value={search}
                onChange={event => onSearchChange(event.currentTarget.value)}
            />
            <Select
                id={`${id}-category`}
                label="Categoría"
                value={category}
                onChange={event => onCategoryChange(event.currentTarget.value)}
            >
                <option value="">Todas las categorías</option>
                {Object.entries(trainingCategoryLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                ))}
            </Select>
        </>
    );
}
