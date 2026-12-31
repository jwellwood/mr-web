import { useQuery } from '@apollo/client/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { generatePath } from 'react-router-dom';
import {
  CustomButton,
  CustomTypography,
  DataError,
  NoDataText,
  SectionContainer,
} from '../../../components';
import { CustomAccordion } from '../../../components/accordion';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { CustomStack } from '../../../components/grids';
import { Spinner } from '../../../components/loaders';
import { useAuth, useCustomParams } from '../../../hooks';
import { ORG_PATHS } from '../../organization/router/paths';
import OrgTrophies from '../../trophies/containers/OrgTrophies';
import SeasonAdminView from '../components/SeasonAdminView';
import { FETCH_ORG_SEASON, FETCH_ORG_SEASONS } from '../graphql';
import AddOrgSeason from './AddOrgSeason';
import EditOrgSeason from './EditOrgSeason';

export default function OrgSeasons() {
  const { t } = useTranslation('seasons');
  const { orgId } = useCustomParams();
  const { isOrgAuth } = useAuth('', orgId);
  const { data, error, loading } = useQuery(FETCH_ORG_SEASONS, { variables: { orgId: orgId! } });
  const [openedSeasonIds, setOpenedSeasonIds] = useState<Set<string>>(() => new Set());

  const renderData = data?.orgSeasons.length ? (
    <SectionContainer>
      {data.orgSeasons.map(season => (
        <CustomAccordion
          key={season._id}
          isExpanded={false}
          onToggle={expanded => {
            if (expanded) {
              setOpenedSeasonIds(previous => new Set(previous).add(season._id));
            }
          }}
          title={
            <CustomStack direction="row" justify="flex-start">
              <CustomTypography color="data" bold>
                {season.name}
              </CustomTypography>
              {season.isCurrent && isOrgAuth && (
                <CustomTypography color="primary">{t('LABELS.CURRENT')}</CustomTypography>
              )}
            </CustomStack>
          }
        >
          <>
            <AdminButtonWrapper>
              {!season.isCurrent && (
                <CustomButton
                  size="xs"
                  textColor="primary"
                  link={generatePath(ORG_PATHS.ORG_SEASON, { orgSeasonId: season._id })}
                >
                  {t('LINKS.SEE_MORE').toUpperCase()}
                </CustomButton>
              )}
              {isOrgAuth && openedSeasonIds.has(season._id) && (
                <EditOrgSeason seasonId={season._id} />
              )}
            </AdminButtonWrapper>
            {isOrgAuth && openedSeasonIds.has(season._id) && (
              <InlineSeasonAdmin orgId={orgId!} seasonId={season._id} />
            )}
            {openedSeasonIds.has(season._id) && (
              <OrgTrophies orgSeasonId={season._id} isAdminView={!!isOrgAuth} />
            )}
          </>
        </CustomAccordion>
      ))}
    </SectionContainer>
  ) : (
    <NoDataText>{t('NO_DATA.SEASONS')}</NoDataText>
  );

  const renderContent = () => {
    return loading && !data ? <Spinner /> : renderData;
  };

  return (
    <>
      {isOrgAuth && <AddOrgSeason />}
      {error && <DataError error={error} />}
      {(data || !error) && renderContent()}
    </>
  );
}

function InlineSeasonAdmin({ orgId, seasonId }: { orgId: string; seasonId: string }) {
  const { data, loading, error } = useQuery(FETCH_ORG_SEASON, {
    variables: { orgId, seasonId },
  });

  return <SeasonAdminView season={data?.orgSeason} loading={loading} error={error} />;
}
