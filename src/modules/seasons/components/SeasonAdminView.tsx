import { TApolloError } from '../../../types/apollo';
import { T_FETCH_ORG_SEASON } from '../graphql';
import SeasonAdminOverview from './SeasonAdminOverview';

interface Props {
  season?: T_FETCH_ORG_SEASON['orgSeason'];
  loading: boolean;
  error?: TApolloError;
}

export default function SeasonAdminView({ season, loading, error }: Props) {
  return <SeasonAdminOverview season={season} loading={loading} error={error} />;
}
