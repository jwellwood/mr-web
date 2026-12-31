import { useTranslation } from 'react-i18next';
import type { ISelectOptions } from '../../../../components';
import { FilterBox, type FilterData } from '../../../../components/filters';
import { usePlayerStatsFilters } from '../../context';

interface Props {
  competitionOptions: ISelectOptions[];
  seasonOptions: ISelectOptions[];
  onReset: () => void;
}

export default function StatsFiltersDisplay({ seasonOptions, competitionOptions, onReset }: Props) {
  const { t } = useTranslation('filters');
  const { filters, setFilters } = usePlayerStatsFilters();
  const { seasons, competitions } = filters;
  const selectedComp = competitionOptions.find(comp => comp.value === competitions);
  const selectedSeason = seasonOptions.find(season => season.value === seasons);

  const filterData: FilterData[] = [
    {
      type: 'select',
      name: t('LABELS.ALL_SEASONS'),
      label:
        seasons === 'all'
          ? t('LABELS.ALL_SEASONS')
          : selectedSeason?.label?.toString() || t('LABELS.ALL_SEASONS'),
      applied: seasons !== 'all',
      value: seasons,
      options: seasonOptions,
      onChange: value => setFilters(prev => ({ ...prev, seasons: value })),
    },
    {
      type: 'select',
      name: t('LABELS.ALL_COMPETITIONS'),
      label:
        competitions === 'all'
          ? t('LABELS.ALL_COMPETITIONS')
          : selectedComp?.label?.toString() || t('LABELS.ALL_COMPETITIONS'),
      applied: competitions !== 'all',
      value: competitions,
      options: competitionOptions,
      onChange: value => setFilters(prev => ({ ...prev, competitions: value })),
    },
  ];

  return (
    <FilterBox
      filterData={filterData}
      applied={seasons !== 'all' || competitions !== 'all'}
      onReset={onReset}
    />
  );
}
