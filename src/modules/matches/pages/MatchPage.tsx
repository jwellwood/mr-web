import { useTranslation } from 'react-i18next';
import { PageHeader } from '../../../components';
import AdminButtonWrapper from '../../../components/buttons/admin-buttons/AdminButtonWrapper';
import { useAuth } from '../../../hooks';
import { useCustomParams } from '../../../hooks/useCustomParams';
import { TApolloError } from '../../../types/apollo';
import MatchView from '../components/match/MatchView';
import EditMatch from '../containers/EditMatch';
import { T_FETCH_MATCH } from '../graphql';

interface Props {
  data?: T_FETCH_MATCH;
  loading: boolean;
  error?: TApolloError;
}

export default function MatchPage({ data, loading, error }: Props) {
  const { t } = useTranslation('matches');
  const { teamId } = useCustomParams();
  const { isTeamAuth } = useAuth(teamId);

  return (
    <PageHeader title={t('PAGES.MATCH')}>
      <>
        {isTeamAuth && (
          <AdminButtonWrapper>
            <EditMatch />
          </AdminButtonWrapper>
        )}
        <MatchView data={data} loading={loading} error={error} />
      </>
    </PageHeader>
  );
}
