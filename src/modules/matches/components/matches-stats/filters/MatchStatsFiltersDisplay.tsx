import { useTranslation } from 'react-i18next';
import { ISelectOptions } from '../../../../../components';
import { FilterBox, type FilterData } from '../../../../../components/filters';
import { useMatchStatsFilters } from '../../../context';

interface Props {
  competitionOptions: ISelectOptions[];
  onReset: () => void;
}

export default function MatchStatsFiltersDisplay({ competitionOptions, onReset }: Props) {
  const { t } = useTranslation('filters');
  const { filters, setFilters } = useMatchStatsFilters();
  const { competition, includeForfeits } = filters;

  const selectedComp = competitionOptions.find(comp => comp.value === competition);

  const filterData: FilterData[] = [
    {
      type: 'select',
      name: t('LABELS.COMPETITIONS'),
      label:
        competition === 'all'
          ? t('LABELS.ALL_COMPETITIONS')
          : selectedComp?.label?.toString() || t('LABELS.COMPETITIONS'),
      applied: competition !== 'all',
      value: competition,
      options: competitionOptions,
      onChange: value => setFilters(prev => ({ ...prev, competition: value })),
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
      applied={competition !== 'all' || !includeForfeits}
      onReset={onReset}
    />
  );
}
