import { useTranslation } from 'react-i18next';
import { ISelectOptions } from '../../../components';
import { FilterBox, type FilterData } from '../../../components/filters';
import { useGoalscorersFilters } from '../hooks';

interface Props {
  competitionOptions: ISelectOptions[];
  teamOptions: ISelectOptions[];
  onReset: () => void;
}

export default function GoalscorersFiltersDisplay({
  competitionOptions,
  teamOptions,
  onReset,
}: Props) {
  const { t } = useTranslation('filters');
  const { filters, setFilters } = useGoalscorersFilters();
  const { competitionId, teamId } = filters;

  const selectedComp = competitionOptions.find(comp => comp.value === competitionId);
  const selectedTeam = teamOptions.find(team => team.value === teamId);

  const filterData: FilterData[] = [
    {
      type: 'select',
      name: t('LABELS.ALL_COMPETITIONS'),
      label:
        competitionId === 'all'
          ? t('LABELS.ALL_COMPETITIONS')
          : selectedComp?.label?.toString() || t('LABELS.ALL_COMPETITIONS'),
      applied: competitionId !== 'all',
      value: competitionId,
      options: competitionOptions,
      onChange: value => setFilters(prev => ({ ...prev, competitionId: value })),
    },
    {
      type: 'select',
      name: t('LABELS.ALL_TEAMS'),
      label:
        teamId === 'all'
          ? t('LABELS.ALL_TEAMS')
          : selectedTeam?.label?.toString() || t('LABELS.ALL_TEAMS'),
      applied: teamId !== 'all',
      value: teamId,
      options: teamOptions,
      onChange: value => setFilters(prev => ({ ...prev, teamId: value })),
    },
  ];

  return (
    <FilterBox
      filterData={filterData}
      applied={competitionId !== 'all' || teamId !== 'all'}
      onReset={onReset}
    />
  );
}
