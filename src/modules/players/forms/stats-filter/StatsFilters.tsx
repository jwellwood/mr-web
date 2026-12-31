import { useStatsFilters } from '../../../../hooks';
import { usePlayerStatsFilters } from '../../context';
import StatsFiltersDisplay from './StatsFiltersDisplay';

export default function StatsFilters() {
  const { seasonOptions, competitionOptions } = useStatsFilters();
  const { setFilters } = usePlayerStatsFilters();

  const onReset = () => setFilters({ seasons: 'all', competitions: 'all' });
  return (
    <StatsFiltersDisplay
      onReset={onReset}
      seasonOptions={seasonOptions}
      competitionOptions={competitionOptions}
    />
  );
}
