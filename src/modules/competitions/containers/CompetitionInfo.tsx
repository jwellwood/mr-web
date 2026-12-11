import { useQuery } from '@apollo/client/react';
import { DataError } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { useAuth, useCustomParams } from '../../../hooks';
import SeasonConfig from '../../seasons/components/SeasonConfig';
import { T_FETCH_ORG_SEASON } from '../../seasons/graphql';
import CompetitionDetails from '../components/CompetitionDetails';
import { FETCH_COMPETITION } from '../graphql';
import EditCompetition from './EditCompetition';

interface Props {
  competitionId: string;
  seasonId?: string;
  season?: T_FETCH_ORG_SEASON['orgSeason'];
}

export default function CompetitionInfo({ competitionId, seasonId, season }: Props) {
  const { orgId } = useCustomParams();
  const { isOrgAuth } = useAuth('', orgId);
  const { data, loading, error } = useQuery(FETCH_COMPETITION, {
    variables: { compId: competitionId },
  });

  if (loading && !data?.competition) return <Spinner />;

  return (
    <>
      {error && <DataError error={error} />}
      {isOrgAuth && data?.competition && (
        <EditCompetition competitionId={competitionId} seasonId={seasonId} />
      )}
      {(data?.competition || !error) && <CompetitionDetails competition={data?.competition} />}
      {isOrgAuth && season && (
        <SeasonConfig season={season} competitionId={competitionId} seasonQueryId={seasonId} />
      )}
    </>
  );
}
