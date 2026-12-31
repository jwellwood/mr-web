import { useStatsFilters } from '../../../hooks';
import { useSquadStatsFilters } from '../context/useSquadStatsFilters';
import StatsFiltersDisplay from './StatsFiltersDisplay';

export default function StatsFilters() {
  const { seasonOptions, competitionOptions } = useStatsFilters();
  const { setFilters } = useSquadStatsFilters();

  const onReset = () => setFilters({ seasons: 'all', competitions: 'all', showAverages: false });
  return (
    <StatsFiltersDisplay
      onReset={onReset}
      seasonOptions={seasonOptions}
      competitionOptions={competitionOptions}
    />
  );
}
