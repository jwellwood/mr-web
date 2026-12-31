import { useTranslation } from 'react-i18next';
import { DataError, MatchList, NoDataText, SectionContainer } from '../../../../components';
import AdminButtonWrapper from '../../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { useAuth, useCustomParams } from '../../../../hooks';
import { TApolloError } from '../../../../types/apollo';
import AddMatch from '../../containers/AddMatch';
import { T_FETCH_MATCHES } from '../../graphql';
import { mapMatchesToMatchesList } from './mappers';

interface Props {
  data?: T_FETCH_MATCHES;
  loading: boolean;
  error?: TApolloError;
  seasonReady: boolean;
}

export default function MatchesView({ data, loading, error, seasonReady }: Props) {
  const { t } = useTranslation('matches');
  const { teamId } = useCustomParams();
  const { isTeamAuth } = useAuth(teamId);
  const renderContent = () => {
    const hasNoMatches =
      (seasonReady && data?.matches && data.matches.length === 0) ||
      (seasonReady && !data?.matches && !loading);

    if (hasNoMatches) {
      return <NoDataText>{t('NO_DATA.MATCHES')}</NoDataText>;
    }

    return <MatchList matches={mapMatchesToMatchesList(data?.matches)} loading={loading} />;
  };

  return (
    <>
      {isTeamAuth ? (
        <AdminButtonWrapper>
          <AddMatch />
        </AdminButtonWrapper>
      ) : null}

      <SectionContainer>{error ? <DataError error={error} /> : renderContent()}</SectionContainer>
    </>
  );
}
