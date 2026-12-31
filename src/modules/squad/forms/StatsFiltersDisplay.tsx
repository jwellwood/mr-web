import { useTranslation } from 'react-i18next';
import type { ISelectOptions } from '../../../components';
import { FilterBox, type FilterData } from '../../../components/filters';
import { useSquadStatsFilters } from '../context/useSquadStatsFilters';

interface Props {
  competitionOptions: ISelectOptions[];
  seasonOptions: ISelectOptions[];
  onReset: () => void;
}

export default function StatsFiltersDisplay({ seasonOptions, competitionOptions, onReset }: Props) {
  const { t } = useTranslation('filters');
  const { filters, setFilters } = useSquadStatsFilters();
  const { seasons, competitions, showAverages } = filters;
  const selectedComp = competitionOptions.find(comp => comp.value === competitions);
  const selectedSeason = seasonOptions.find(season => season.value === seasons);

  const filterData: FilterData[] = [
    {
      type: 'select',
      name: t('LABELS.SEASON'),
      label:
        seasons === 'all'
          ? t('LABELS.ALL_SEASONS')
          : selectedSeason?.label?.toString() || t('LABELS.SEASON'),
      applied: seasons !== 'all',
      value: seasons,
      options: seasonOptions,
      onChange: value => setFilters(prev => ({ ...prev, seasons: value })),
    },
    {
      type: 'select',
      name: t('LABELS.COMPETITION'),
      label:
        competitions === 'all'
          ? t('LABELS.ALL_COMPETITIONS')
          : selectedComp?.label?.toString() || t('LABELS.COMPETITION'),
      applied: competitions !== 'all',
      value: competitions,
      options: competitionOptions,
      onChange: value => setFilters(prev => ({ ...prev, competitions: value })),
    },
    {
      type: 'toggle',
      name: t('LABELS.SHOW_AVERAGES'),
      label: t('LABELS.SHOW_AVERAGES'),
      applied: Boolean(showAverages),
      checked: Boolean(showAverages),
      onToggle: () => setFilters(prev => ({ ...prev, showAverages: !prev.showAverages })),
    },
  ];

  return (
    <FilterBox
      filterData={filterData}
      applied={seasons !== 'all' || competitions !== 'all' || Boolean(showAverages)}
      onReset={onReset}
    />
  );
}
