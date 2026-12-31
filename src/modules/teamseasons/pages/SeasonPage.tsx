import { useTranslation } from 'react-i18next';
import { DataError, PageHeader } from '../../../components';
import { Spinner } from '../../../components/loaders';
import { TApolloError } from '../../../types/apollo';
import SeasonView from '../components/SeasonView';
import { T_FETCH_SEASON } from '../graphql';

interface Props {
  data?: T_FETCH_SEASON;
  loading: boolean;
  error?: TApolloError;
}

export default function SeasonPage({ data, loading, error }: Props) {
  const { t } = useTranslation('teamseasons');

  const renderContent = () => (loading ? <Spinner /> : <SeasonView season={data?.season} />);

  return (
    <PageHeader title={t('PAGE.SEASON')}>
      {error ? <DataError error={error} /> : renderContent()}
    </PageHeader>
  );
}
