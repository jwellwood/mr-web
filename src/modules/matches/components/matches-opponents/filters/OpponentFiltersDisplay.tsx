import { useTranslation } from 'react-i18next';
import { FilterBox, type FilterData } from '../../../../../components/filters';
import { useMatchOpponentFilters } from '../../../context';

export default function OpponentFiltersDisplay({ onReset }: { onReset: () => void }) {
  const { t } = useTranslation('filters');
  const { filters, setFilters } = useMatchOpponentFilters();
  const { showAllTeams, includeForfeits } = filters;

  const filterData: FilterData[] = [
    {
      type: 'toggle',
      name: t('LABELS.INCLUDE_INACTIVE'),
      label: t('LABELS.INCLUDE_INACTIVE'),
      applied: showAllTeams,
      checked: showAllTeams,
      onToggle: () => setFilters(prev => ({ ...prev, showAllTeams: !prev.showAllTeams })),
    },
    {
      type: 'toggle',
      name: t('LABELS.INCLUDE_FORFEITS'),
      label: t('LABELS.INCLUDE_FORFEITS'),
      applied: !includeForfeits,
      checked: includeForfeits,
      onToggle: () => setFilters(prev => ({ ...prev, includeForfeits: !prev.includeForfeits })),
    },
  ];

  return (
    <FilterBox
      filterData={filterData}
      applied={showAllTeams || !includeForfeits}
      onReset={onReset}
    />
  );
}
