import { useStatsFilters } from '../../../../../hooks';
import { useMatchStatsFilters } from '../../../context';
import MatchStatsFiltersDisplay from './MatchStatsFiltersDisplay';

export default function MatchStatsFilters() {
  const { competitionOptions } = useStatsFilters();
  const { setFilters } = useMatchStatsFilters();

  const onReset = () => setFilters({ competition: 'all', includeForfeits: true });

  return <MatchStatsFiltersDisplay onReset={onReset} competitionOptions={competitionOptions} />;
}
