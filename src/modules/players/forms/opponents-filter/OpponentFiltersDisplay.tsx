import { useTranslation } from 'react-i18next';
import { FilterBox, type FilterData } from '../../../../components/filters';
import { usePlayerOpponentFilters } from '../../context';

export default function OpponentFiltersDisplay({ onReset }: { onReset: () => void }) {
  const { t } = useTranslation('filters');
  const { filters, setFilters } = usePlayerOpponentFilters();
  const { showAllOpponents, showAverages } = filters;

  const filterData: FilterData[] = [
    {
      type: 'toggle',
      name: t('LABELS.INCLUDE_INACTIVE'),
      label: t('LABELS.INCLUDE_INACTIVE'),
      applied: showAllOpponents,
      checked: showAllOpponents,
      onToggle: () => setFilters(prev => ({ ...prev, showAllOpponents: !prev.showAllOpponents })),
    },
    {
      type: 'toggle',
      name: t('LABELS.SHOW_AVERAGES'),
      label: t('LABELS.SHOW_AVERAGES'),
      applied: showAverages,
      checked: showAverages,
      onToggle: () => setFilters(prev => ({ ...prev, showAverages: !prev.showAverages })),
    },
  ];

  return (
    <FilterBox
      filterData={filterData}
      applied={showAllOpponents || showAverages}
      onReset={onReset}
    />
  );
}
