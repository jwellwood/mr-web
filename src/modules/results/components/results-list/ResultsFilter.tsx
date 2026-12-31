import { Control, useController } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { FilterBox } from '../../../../components/filters';
import { T_FETCH_RESULTS } from '../../graphql';

export interface FilterForm {
  selectedTeam: string;
}

interface Props {
  results: T_FETCH_RESULTS['results'];
  control: Control<FilterForm>;
}

export default function ResultsFilter({ results, control }: Props) {
  const { t } = useTranslation('filters');
  const { field } = useController({ name: 'selectedTeam', control });

  const teamsInResults = results.flatMap(result => {
    const teams = [result.homeTeam];
    if (!result.isBye) teams.push(result.awayTeam);
    return teams
      .filter((team): team is NonNullable<typeof team> => Boolean(team?._id))
      .map(team => ({ id: team._id, name: team.teamName }));
  });

  const teamsSet = new Set<string>();
  teamsInResults.forEach(team => teamsSet.add(team.id));
  const uniqueTeams = Array.from(teamsSet).map(id => teamsInResults.find(t => t.id === id)!);

  const teamOptions = [
    { value: 'all', label: t('LABELS.ALL_TEAMS') },
    ...uniqueTeams
      .map(team => ({ value: team.id, label: team.name }))
      .sort((a, b) => (a.label ?? '').localeCompare(b.label ?? '')),
  ];

  return (
    <FilterBox
      applied={field.value !== 'all'}
      filterData={[
        {
          type: 'select',
          name: t('LABELS.TEAMS'),
          label: teamOptions.find(team => team.value === field.value)?.label || t('LABELS.TEAMS'),
          applied: field.value !== 'all',
          value: field.value,
          options: teamOptions,
          onChange: field.onChange,
        },
      ]}
    />
  );
}
