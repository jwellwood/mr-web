import { useQuery } from '@apollo/client/react';
import { lazy } from 'react';
import { useTranslation } from 'react-i18next';
import { DataError, NoDataText, SectionContainer } from '../../../components';
import { CustomSkeleton } from '../../../components/loaders';
import { CustomTabs } from '../../../components/tabs';
import { TAB_TYPES } from '../../../constants';
import { useAuth, useCustomParams } from '../../../hooks';
import AddCompetition from '../../competitions/containers/AddCompetition';
import CompetitionInfo from '../../competitions/containers/CompetitionInfo';
import { FETCH_COMPETITIONS } from '../../competitions/graphql';
import useCompetitionConfig from '../hooks/useCompetitionConfig';

const LeagueTableWrapper = lazy(() => import('../../tables/containers/LeagueTableWrapper'));
const ResultsWrapper = lazy(() => import('./ResultsWrapper'));
const Goalscorers = lazy(() => import('../../goalscorers/containers/Goalscorers'));

export default function Competitions() {
  const { t } = useTranslation(['results', 'organization', 'competitions']);
  const { orgId, orgSeasonId } = useCustomParams();
  const { isOrgAuth } = useAuth('', orgId);
  const { competitionConfig, season, loading, error } = useCompetitionConfig();
  const {
    data: competitionsData,
    loading: competitionsLoading,
    error: competitionsError,
  } = useQuery(FETCH_COMPETITIONS, {
    variables: { orgId: orgId! },
    skip: !isOrgAuth,
  });

  const configured = (competitionConfig || []).map(config => ({
    id: config.competitionId._id,
    name: config.name,
    config,
  }));
  const configuredIds = new Set(configured.map(competition => competition.id));
  const unconfigured = isOrgAuth
    ? (competitionsData?.org.competitions || [])
        .filter(competition => !configuredIds.has(competition._id))
        .map(competition => ({
          id: competition._id,
          name: competition.name,
          config: undefined,
        }))
    : [];
  const competitionTabs = [...configured, ...unconfigured].map(competition => ({
    id: competition.id,
    label: competition.name,
    component: (
      <SectionContainer>
        <CustomTabs
          type={TAB_TYPES.COMPETITION_VIEW}
          level="secondary"
          //appearance="competition-section"
          label={competition.name}
          tabs={[
            ...(competition.config
              ? [
                  {
                    label: t('organization:TABS.MATCHES'),
                    component: (
                      <ResultsWrapper
                        competitionConfig={competition.config}
                        seasonId={season?._id}
                      />
                    ),
                  },
                  {
                    label: t('organization:TABS.TABLES'),
                    component: <LeagueTableWrapper competitionConfig={competition.config} />,
                    hidden: competition.config.type === 'Cup',
                  },
                  {
                    label: t('organization:TABS.GOALSCORERS'),
                    component: <Goalscorers competitionId={competition.id} />,
                  },
                ]
              : []),
            {
              label: t('organization:TABS.DETAILS'),
              component: (
                <CompetitionInfo
                  competitionId={competition.id}
                  seasonId={competition.config ? orgSeasonId || 'default' : undefined}
                  season={competition.config ? season : undefined}
                />
              ),
            },
          ]}
        />
      </SectionContainer>
    ),
  }));

  return (
    <>
      {isOrgAuth && <AddCompetition />}
      <>
        {error && <DataError error={error} />}
        {competitionsError && <DataError error={competitionsError} />}
        {(loading && !competitionConfig) || (competitionsLoading && !competitionsData) ? (
          <CustomSkeleton width="290px" height="36px" />
        ) : competitionTabs.length > 0 ? (
          <CustomTabs
            type={TAB_TYPES.RESULTS_COMPETITIONS}
            tabs={competitionTabs}
            level="buttons"
            selectionById
            appearance="competition"
            label={t('organization:TABS.COMPETITIONS')}
          />
        ) : !error && !competitionsError ? (
          <NoDataText>{t('competitions:NO_DATA.COMPETITIONS')}</NoDataText>
        ) : null}
      </>
    </>
  );
}
