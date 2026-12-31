import { usePlayerOpponentFilters } from '../../context';
import OpponentFiltersDisplay from './OpponentFiltersDisplay';

export default function OpponentsFilters() {
  const { setFilters } = usePlayerOpponentFilters();

  const onReset = () => setFilters({ showAllOpponents: false, showAverages: false });
  return <OpponentFiltersDisplay onReset={onReset} />;
}
