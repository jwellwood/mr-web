import { useQuery } from '@apollo/client/react';
import { useCustomParams } from '../../../hooks';
import { FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../../seasons/graphql';

export default function useCompetitionConfig(orgSeasonId?: string) {
  const { orgSeasonId: paramsOrgSeasonId, orgId } = useCustomParams();
  const seasonId = orgSeasonId || paramsOrgSeasonId || 'default';
  const isDefault = seasonId === 'default';
  const {
    data: seasonsData,
    loading: seasonsLoading,
    error: seasonsError,
  } = useQuery(FETCH_ORG_SEASONS, {
    variables: { orgId: orgId! },
    skip: !orgId || !isDefault,
  });
  const hasCurrentSeason = seasonsData?.orgSeasons.some(season => season.isCurrent);
  const { data, loading, error } = useQuery(FETCH_ORG_SEASON, {
    variables: { orgId: orgId!, seasonId },
    skip: !orgId || (isDefault && !hasCurrentSeason),
  });

  const competitionConfig = data?.orgSeason?.competitionConfigs
    ?.map(config => ({
      ...config,
      name: config?.competitionId?.name || 'Other',
      id: config?.competitionId?._id || 'other',
    }))
    ?.sort((a, b) => (a?.priority ?? 99) - (b?.priority ?? 99));

  return {
    competitionConfig,
    season: data?.orgSeason,
    loading: seasonsLoading || loading,
    error: seasonsError || error,
  };
}
