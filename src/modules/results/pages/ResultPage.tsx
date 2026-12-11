import { useTranslation } from 'react-i18next';
import { DataError, NoDataText, PageHeader } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { useAuth, useCustomParams } from '../../../hooks';
import { TApolloError } from '../../../types/apollo';
import ResultDetails from '../components/result-view/ResultDetails';
import EditResult from '../containers/EditResult';
import { T_FETCH_RESULT } from '../graphql';

interface Props {
  data?: T_FETCH_RESULT;
  loading: boolean;
  error?: TApolloError;
}

export default function ResultPage({ data, loading, error }: Props) {
  const { t } = useTranslation('results');
  const { orgId } = useCustomParams();
  const { isOrgAuth } = useAuth('', orgId);

  const renderData = data?.result ? (
    <>
      {isOrgAuth && <EditResult result={data.result} />}
      <ResultDetails result={data.result} />
    </>
  ) : (
    <NoDataText>{t('NO_DATA.RESULT')}</NoDataText>
  );

  const renderContent = () => (loading ? <Spinner /> : renderData);

  return (
    <PageHeader title={t('PAGES.RESULT')}>
      {error ? <DataError error={error} /> : renderContent()}
    </PageHeader>
  );
}
