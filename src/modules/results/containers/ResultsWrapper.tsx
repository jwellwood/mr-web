import { useQuery } from '@apollo/client/react';
import { DataError } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { useAuth, useCustomParams } from '../../../hooks';
import AddResult from '../../result/containers/AddResult';
import { FETCH_ORG_SEASONS } from '../../seasons/graphql';
import { CompetitionConfig } from '../../seasons/helpers/mapOrgSeasonForm';
import ResultsAccordion from '../components/results-list/ResultsAccordion';
import { FETCH_RESULTS } from '../graphql';
import AddGameweekResults from './AddGameweekResults';

interface Props {
  competitionConfig: CompetitionConfig;
  seasonId?: string;
}

export default function ResultsWrapper({ competitionConfig, seasonId }: Props) {
  const { orgId, orgSeasonId } = useCustomParams();
  const { isOrgAuth } = useAuth('', orgId);
  const variables = {
    orgId: orgId!,
    orgSeasonId: orgSeasonId || 'default',
    competitionId: competitionConfig.competitionId._id,
  };

  const { data, error, loading } = useQuery(FETCH_RESULTS, { variables });
  const { data: seasonsData } = useQuery(FETCH_ORG_SEASONS, { variables: { orgId: orgId! } });

  const isCurrentSeason =
    !orgSeasonId ||
    orgSeasonId === 'default' ||
    !!seasonsData?.orgSeasons.find(s => s._id === orgSeasonId)?.isCurrent;

  return (
    <>
      {isOrgAuth && seasonId && (
        <AdminButtonWrapper>
          <AddResult
            seasonId={seasonId}
            competitionId={variables.competitionId}
            seasonQueryId={variables.orgSeasonId}
          />
          <AddGameweekResults
            seasonId={seasonId}
            competitionId={variables.competitionId}
            seasonQueryId={variables.orgSeasonId}
          />
        </AdminButtonWrapper>
      )}
      <>
        {error && <DataError error={error} />}
        {(data || !error) && (
          <ResultsAccordion
            results={data?.results || []}
            loading={loading}
            isCurrentSeason={isCurrentSeason}
          />
        )}
      </>
    </>
  );
}
