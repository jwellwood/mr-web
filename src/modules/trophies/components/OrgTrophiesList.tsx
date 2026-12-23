import { useTranslation } from 'react-i18next';
import {
  CustomTable,
  CustomTypography,
  DataError,
  NoDataText,
  SectionContainer,
} from '../../../components';
import { Spinner } from '../../../components/loaders';
import { useCustomParams } from '../../../hooks';
import { TApolloError } from '../../../types/apollo';
import AddOrgTrophy from '../containers/AddOrgTrophy';
import EditOrgTrophy from '../containers/EditOrgTrophy';
import { T_FETCH_ORG_TROPHIES } from '../graphql';
import { columns } from './org-trophies-table/columns';

type Props = {
  orgSeasonId: string;
  orgTrophies: T_FETCH_ORG_TROPHIES['trophies'];
  error?: TApolloError;
  loading: boolean;
  isAdminView: boolean;
};

export default function OrgTrophiesList({
  orgSeasonId,
  orgTrophies,
  error,
  loading,
  isAdminView,
}: Props) {
  const { orgId } = useCustomParams();
  const { t } = useTranslation('trophies');
  if (error) {
    return <DataError error={error} />;
  }

  const rows = orgTrophies.map(trophy => ({
    competition: (
      <CustomTypography color="label" bold>
        {trophy.competitionName}
      </CustomTypography>
    ),
    winner: {
      value: trophy.winningTeamName,
      link: `/org/${orgId}/team/${trophy.winningTeamId}`,
    },
    runnerUp: {
      value: trophy.runnerUpTeamName,
      link: `/org/${orgId}/team/${trophy.runnerUpTeamId}`,
    },
    admin: isAdminView ? <EditOrgTrophy orgSeasonId={orgSeasonId} trophy={trophy} /> : null,
  }));

  return (
    <>
      <SectionContainer
        title={t('HEADERS.TROPHIES')}
        secondaryAction={isAdminView ? <AddOrgTrophy orgSeasonId={orgSeasonId} /> : null}
      >
        {loading ? (
          <Spinner />
        ) : orgTrophies.length === 0 ? (
          <NoDataText>{t('NO_DATA.TROPHIES')}</NoDataText>
        ) : (
          <CustomTable columns={columns(t)} rows={rows} isSortable={false} loadingRowCount={0} />
        )}
      </SectionContainer>
    </>
  );
}
