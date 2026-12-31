import { useMatchOpponentFilters } from '../../../context';
import OpponentFiltersDisplay from './OpponentFiltersDisplay';

export default function MatchOpponentsFilters() {
  const { setFilters } = useMatchOpponentFilters();

  const onReset = () => setFilters({ showAllTeams: false, includeForfeits: true });
  return <OpponentFiltersDisplay onReset={onReset} />;
}
