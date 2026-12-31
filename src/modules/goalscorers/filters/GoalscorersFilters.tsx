import { useTeamOptions } from '../../../hooks';
import useCompetitionConfig from '../../results/hooks/useCompetitionConfig';
import { TGoalscorersFilters } from '../context';
import { useGoalscorersFilters } from '../hooks';
import GoalscorersFiltersDisplay from './GoalscorersFiltersDisplay';

interface Props {
  competitionId: string;
}

export default function GoalscorersFilters({ competitionId }: Props) {
  const DEFAULT_FILTERS: TGoalscorersFilters = { competitionId, teamId: 'all' };
  const { competitionConfig } = useCompetitionConfig();

  const competitionOptions =
    competitionConfig?.map(config => ({ label: config.name, value: config.id })) || [];
  const { teamOptions } = useTeamOptions();

  const { setFilters } = useGoalscorersFilters();

  const onReset = () => setFilters(DEFAULT_FILTERS);

  return (
    <GoalscorersFiltersDisplay
      onReset={onReset}
      competitionOptions={competitionOptions}
      teamOptions={teamOptions}
    />
  );
}
