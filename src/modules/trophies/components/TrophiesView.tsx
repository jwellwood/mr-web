import { useTranslation } from 'react-i18next';
import { DataError, NoDataText } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { useAuth, useCustomParams } from '../../../hooks';
import { TApolloError } from '../../../types/apollo';
import AddTrophy from '../containers/AddTrophy';
import { T_FETCH_TROPHIES } from '../graphql';
import TrophiesOrderBy from './TrophiesOrderBy';
import TrophiesTotals from './TrophiesTotals';

interface Props {
  data?: T_FETCH_TROPHIES;
  loading: boolean;
  error?: TApolloError;
}

export default function TrophiesView({ data, loading, error }: Props) {
  const { t } = useTranslation('trophies');
  const { teamId } = useCustomParams();
  const { isTeamAuth } = useAuth(teamId);
  const totalsData = {
    total: data?.trophies.length || 0,
    winner: data?.trophies.filter(trophy => trophy.isWinner).length || 0,
    final: data?.trophies.filter(trophy => trophy.isFinal).length || 0,
  };

  const totals = <TrophiesTotals data={totalsData} loading={loading} />;
  const list = <TrophiesOrderBy trophies={data?.trophies} loading={loading} />;

  const renderContent = () => {
    return data?.trophies && data.trophies.length === 0 ? (
      <NoDataText>{t('NO_DATA.TROPHIES')}</NoDataText>
    ) : (
      <>
        {totals}
        {list}
      </>
    );
  };

  return error ? (
    <DataError error={error} />
  ) : (
    <>
      {isTeamAuth ? (
        <AdminButtonWrapper>
          <AddTrophy />
        </AdminButtonWrapper>
      ) : null}

      {renderContent()}
    </>
  );
}
