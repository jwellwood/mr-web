import { useQuery } from '@apollo/client/react';
import { DataError } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { Spinner } from '../../../components/loaders';
import { useAuth, useCustomParams } from '../../../hooks';
import { T_FETCH_ORG_SEASON } from '../../seasons/graphql';
import CompetitionDetails from '../components/CompetitionDetails';
import UpdateCompConfig from '../forms/competition-configs/UpdateCompConfig';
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
  const config = season?.competitionConfigs?.find(item => item.competitionId._id === competitionId);

  if (loading && !data?.competition) return <Spinner />;

  return (
    <>
      {error && <DataError error={error} />}
      {isOrgAuth && data?.competition && (
        <AdminButtonWrapper>
          <EditCompetition competitionId={competitionId} seasonId={seasonId} />
          {season && config && (
            <UpdateCompConfig
              seasonId={season._id}
              seasonQueryId={seasonId}
              competitionName={config.competitionId.name}
              competitionId={competitionId}
              existingConfig={config}
              numberOfTeams={season.teamIds.length}
              numberOfCompetitions={season.competitionConfigs?.length || 0}
              seasonTeamIds={season.teamIds}
              seasonCompetitionConfigs={season.competitionConfigs || []}
            />
          )}
        </AdminButtonWrapper>
      )}
      {(data?.competition || !error) && (
        <CompetitionDetails
          competition={data?.competition}
          competitionId={competitionId}
          season={season}
        />
      )}
    </>
  );
}
